import React, { createContext, useContext, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import { getFrequency } from '../utils/noteHelpers';

const SoundContext = createContext();

export function SoundProvider({ children }) {
  const soundsRef = useRef({});

  const playNote = useCallback(async (note) => {
    try {
      // Stop previous sound for this note if still playing
      if (soundsRef.current[note]) {
        try {
          await soundsRef.current[note].unloadAsync();
        } catch (e) {
          // ignore
        }
      }

      // Generate a simple sine wave tone using expo-av
      // We create a short WAV buffer for the note
      const frequency = getFrequency(note);
      const sampleRate = 44100;
      const duration = 0.5; // seconds
      const numSamples = Math.floor(sampleRate * duration);
      const amplitude = 0.4;

      // Build WAV file in memory
      const wavBuffer = generateWavBuffer(frequency, sampleRate, numSamples, amplitude);
      const base64 = arrayBufferToBase64(wavBuffer);

      const { sound } = await Audio.Sound.createAsync(
        { uri: `data:audio/wav;base64,${base64}` },
        { shouldPlay: true, volume: 0.8 }
      );

      soundsRef.current[note] = sound;

      // Auto cleanup after playing
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync().catch(() => {});
          if (soundsRef.current[note] === sound) {
            delete soundsRef.current[note];
          }
        }
      });
    } catch (error) {
      // Silently handle audio errors
      console.log('Audio error:', error.message);
    }
  }, []);

  return (
    <SoundContext.Provider value={{ playNote }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}

// Generate a WAV buffer for a sine wave at the given frequency
function generateWavBuffer(frequency, sampleRate, numSamples, amplitude) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = numSamples * blockAlign;
  const bufferSize = 44 + dataSize;

  const buffer = new ArrayBuffer(bufferSize);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, bufferSize - 8, true);
  writeString(view, 8, 'WAVE');

  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Generate sine wave with fade out for natural piano-like decay
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeOut = Math.max(0, 1 - (i / numSamples) * 1.5);
    // Add harmonics for a richer piano-like tone
    const sample =
      amplitude * fadeOut * (
        0.6 * Math.sin(2 * Math.PI * frequency * t) +
        0.25 * Math.sin(2 * Math.PI * frequency * 2 * t) +
        0.1 * Math.sin(2 * Math.PI * frequency * 3 * t) +
        0.05 * Math.sin(2 * Math.PI * frequency * 4 * t)
      );
    const int16 = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    view.setInt16(44 + i * 2, int16, true);
  }

  return buffer;
}

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode.apply(null, chunk);
  }
  // Use btoa if available, otherwise manual encoding
  if (typeof btoa !== 'undefined') {
    return btoa(binary);
  }
  // Manual base64 encoding fallback
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  while (i < binary.length) {
    const a = binary.charCodeAt(i++);
    const b = i < binary.length ? binary.charCodeAt(i++) : 0;
    const c = i < binary.length ? binary.charCodeAt(i++) : 0;
    const triplet = (a << 16) | (b << 8) | c;
    result += chars[(triplet >> 18) & 0x3f];
    result += chars[(triplet >> 12) & 0x3f];
    result += i > binary.length + 1 ? '=' : chars[(triplet >> 6) & 0x3f];
    result += i > binary.length ? '=' : chars[triplet & 0x3f];
  }
  return result;
}
