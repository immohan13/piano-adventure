import { NOTES } from './noteHelpers';

/**
 * Pitch detection using autocorrelation (YIN-inspired).
 * Works on raw audio sample buffers to detect the fundamental frequency
 * of a monophonic instrument like a piano.
 */

// Autocorrelation-based pitch detection
export function detectPitch(buffer, sampleRate) {
  const SIZE = buffer.length;
  const MAX_SAMPLES = Math.floor(SIZE / 2);

  // Check if there's enough signal (not silence)
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    const val = buffer[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);

  // If the signal is too quiet, return null (silence threshold)
  if (rms < 0.01) return null;

  // Autocorrelation
  const correlations = new Float32Array(MAX_SAMPLES);
  for (let lag = 0; lag < MAX_SAMPLES; lag++) {
    let sum = 0;
    for (let i = 0; i < MAX_SAMPLES; i++) {
      sum += buffer[i] * buffer[i + lag];
    }
    correlations[lag] = sum;
  }

  // Find the first significant dip then rise (fundamental period)
  let d = 0;
  // Skip initial positive region
  while (d < MAX_SAMPLES && correlations[d] > 0) d++;
  if (d >= MAX_SAMPLES) return null;

  // Find the peak after the dip
  let maxVal = -1;
  let maxPos = -1;

  // Search range: full 89-key piano — A0 (27.5Hz) to C8 (4186Hz)
  const minLag = Math.floor(sampleRate / 4200);
  const maxLag = Math.min(Math.floor(sampleRate / 25), MAX_SAMPLES - 1);

  for (let i = Math.max(d, minLag); i < Math.min(MAX_SAMPLES, maxLag); i++) {
    if (correlations[i] > maxVal) {
      maxVal = correlations[i];
      maxPos = i;
    }
  }

  if (maxPos === -1) return null;

  // Parabolic interpolation for sub-sample accuracy
  const y1 = maxPos > 0 ? correlations[maxPos - 1] : correlations[maxPos];
  const y2 = correlations[maxPos];
  const y3 = maxPos < MAX_SAMPLES - 1 ? correlations[maxPos + 1] : correlations[maxPos];

  const shift = (y3 - y1) / (2 * (2 * y2 - y1 - y3));
  const refinedPos = maxPos + (isFinite(shift) ? shift : 0);

  const frequency = sampleRate / refinedPos;

  // Sanity check: piano range is roughly 27.5Hz (A0) to 4186Hz (C8)
  if (frequency < 25 || frequency > 4500) return null;

  // Check confidence: correlation peak should be strong relative to zero-lag
  const confidence = maxVal / correlations[0];
  if (confidence < 0.3) return null;

  return { frequency, confidence };
}

// Map a frequency to the nearest musical note
export function frequencyToNote(frequency) {
  if (!frequency || frequency < 20) return null;

  // A4 = 440Hz, MIDI note 69
  const midiNumber = 12 * Math.log2(frequency / 440) + 69;
  const roundedMidi = Math.round(midiNumber);

  // How far off from the nearest note (in cents)
  const cents = Math.round((midiNumber - roundedMidi) * 100);

  const octave = Math.floor((roundedMidi - 12) / 12);
  const noteIndex = ((roundedMidi % 12) + 12) % 12;
  const noteName = NOTES[noteIndex];

  return {
    note: `${noteName}${octave}`,
    noteName,
    octave,
    frequency,
    cents, // how many cents sharp (+) or flat (-) from perfect pitch
    midiNumber: roundedMidi,
  };
}

// Use AnalyserNode frequency data as a fallback approach
export function detectPitchFromFrequencyData(frequencyData, sampleRate, fftSize) {
  const binSize = sampleRate / fftSize;

  // Find the bin with the highest magnitude
  let maxMagnitude = -Infinity;
  let maxBin = 0;

  // Only look at bins in piano range (27.5Hz to 4186Hz)
  const minBin = Math.floor(27.5 / binSize);
  const maxBinLimit = Math.min(Math.floor(4186 / binSize), frequencyData.length - 1);

  for (let i = minBin; i <= maxBinLimit; i++) {
    if (frequencyData[i] > maxMagnitude) {
      maxMagnitude = frequencyData[i];
      maxBin = i;
    }
  }

  // Threshold: ignore if too quiet
  if (maxMagnitude < -60) return null;

  // Parabolic interpolation around the peak
  const y1 = maxBin > 0 ? frequencyData[maxBin - 1] : frequencyData[maxBin];
  const y2 = frequencyData[maxBin];
  const y3 = maxBin < frequencyData.length - 1 ? frequencyData[maxBin + 1] : frequencyData[maxBin];

  const shift = (y3 - y1) / (2 * (2 * y2 - y1 - y3));
  const refinedBin = maxBin + (isFinite(shift) ? shift : 0);

  const frequency = refinedBin * binSize;

  return { frequency, confidence: (maxMagnitude + 100) / 100 };
}
