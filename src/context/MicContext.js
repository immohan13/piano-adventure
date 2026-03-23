import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from 'react';
import { Platform } from 'react-native';
import { Audio } from 'expo-av';
import { detectPitch, frequencyToNote } from '../utils/pitchDetection';

const MicContext = createContext();

export function MicProvider({ children }) {
  const [isListening, setIsListening] = useState(false);
  const [detectedNote, setDetectedNote] = useState(null);
  const [micAvailable, setMicAvailable] = useState(true);
  const [error, setError] = useState(null);

  // Web refs
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  // Native refs
  const recordingRef = useRef(null);
  const pollingRef = useRef(null);

  const callbackRef = useRef(null);

  const onNoteDetected = useCallback((cb) => {
    callbackRef.current = cb;
  }, []);

  // --- Web implementation (browser) ---
  const startListeningWeb = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      setMicAvailable(false);
      setError('Microphone not available on this platform');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 8192;
      analyser.smoothingTimeConstant = 0.1;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;
      streamRef.current = stream;

      setIsListening(true);
      setError(null);

      const buffer = new Float32Array(analyser.fftSize);
      const detect = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(buffer);
        const result = detectPitch(buffer, audioContext.sampleRate);
        if (result && result.confidence > 0.4) {
          const noteInfo = frequencyToNote(result.frequency);
          if (noteInfo) {
            setDetectedNote(noteInfo);
            if (callbackRef.current) callbackRef.current(noteInfo);
          }
        }
        rafRef.current = requestAnimationFrame(detect);
      };
      detect();
      return true;
    } catch (err) {
      setMicAvailable(false);
      setError(
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access.'
          : 'Could not access microphone: ' + err.message
      );
      return false;
    }
  }, []);

  const stopListeningWeb = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    if (sourceRef.current) { sourceRef.current.disconnect(); sourceRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    if (audioContextRef.current) { audioContextRef.current.close().catch(() => {}); audioContextRef.current = null; }
    analyserRef.current = null;
    setIsListening(false);
    setDetectedNote(null);
  }, []);

  // --- Native implementation (expo-av) ---
  // Records short audio chunks as WAV, reads PCM data, runs pitch detection
  const startListeningNative = useCallback(async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        setMicAvailable(false);
        setError('Microphone permission denied. Please allow microphone access in Settings.');
        return false;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      setIsListening(true);
      setError(null);

      const SAMPLE_RATE = 22050;
      const CHUNK_DURATION_MS = 400;
      let active = true;

      const recordingPreset = {
        isMeteringEnabled: true,
        android: {
          extension: '.wav',
          outputFormat: 6, // WAVE format (MediaRecorder.OutputFormat.WAVE = 6 on API 29+)
          audioEncoder: 3, // LPCM = 3
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: SAMPLE_RATE * 16,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.MAX,
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: SAMPLE_RATE * 16,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {},
      };

      const recordChunk = async () => {
        if (!active) return;

        let rec = null;
        try {
          rec = new Audio.Recording();
          await rec.prepareToRecordAsync(recordingPreset);
          recordingRef.current = rec;
          await rec.startAsync();

          // Wait for the chunk duration
          await new Promise((r) => setTimeout(r, CHUNK_DURATION_MS));
          if (!active) { try { await rec.stopAndUnloadAsync(); } catch (e) {} return; }

          await rec.stopAndUnloadAsync();
          const uri = rec.getURI();
          recordingRef.current = null;

          if (uri) {
            const response = await fetch(uri);
            const arrayBuffer = await response.arrayBuffer();
            const pcmData = extractPCMFromWav(arrayBuffer);

            if (pcmData && pcmData.length > 100) {
              const result = detectPitch(pcmData, SAMPLE_RATE);
              if (result && result.confidence > 0.3) {
                const noteInfo = frequencyToNote(result.frequency);
                if (noteInfo) {
                  setDetectedNote(noteInfo);
                  if (callbackRef.current) callbackRef.current(noteInfo);
                }
              }
            }
          }
        } catch (e) {
          // Recording error — try again
          if (rec) { try { await rec.stopAndUnloadAsync(); } catch (e2) {} }
          recordingRef.current = null;
        }

        if (active) {
          pollingRef.current = setTimeout(recordChunk, 30);
        }
      };

      // Store active flag so stopListening can set it false
      recordingRef.current = { _active: true };
      const origActive = recordingRef.current;

      const wrappedRecordChunk = async () => {
        if (!origActive._active) return;
        active = origActive._active;
        await recordChunk();
      };

      pollingRef.current = setTimeout(wrappedRecordChunk, 100);
      return true;
    } catch (err) {
      setMicAvailable(false);
      setError('Could not access microphone: ' + err.message);
      return false;

      recordAndAnalyze();
      return true;
    } catch (err) {
      setMicAvailable(false);
      setError('Could not access microphone: ' + err.message);
      return false;
    }
  }, []);

  const stopListeningNative = useCallback(async () => {
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
      pollingRef.current = null;
    }

    if (recordingRef.current) {
      // Set active flag to false to stop the loop
      if (recordingRef.current._active !== undefined) {
        recordingRef.current._active = false;
      }
      try {
        if (recordingRef.current.stopAndUnloadAsync) {
          const status = await recordingRef.current.getStatusAsync();
          if (status.isRecording) {
            await recordingRef.current.stopAndUnloadAsync();
          }
        }
      } catch (e) {
        // Already stopped
      }
      recordingRef.current = null;
    }

    setIsListening(false);
    setDetectedNote(null);
  }, []);

  // Choose implementation based on platform
  const startListening = useCallback(async () => {
    if (Platform.OS === 'web') {
      return startListeningWeb();
    }
    return startListeningNative();
  }, [startListeningWeb, startListeningNative]);

  const stopListening = useCallback(() => {
    if (Platform.OS === 'web') {
      stopListeningWeb();
    } else {
      stopListeningNative();
    }
  }, [stopListeningWeb, stopListeningNative]);

  return (
    <MicContext.Provider
      value={{
        isListening,
        detectedNote,
        micAvailable,
        error,
        startListening,
        stopListening,
        onNoteDetected,
      }}
    >
      {children}
    </MicContext.Provider>
  );
}

// Extract raw PCM float samples from a WAV ArrayBuffer
function extractPCMFromWav(arrayBuffer) {
  try {
    const view = new DataView(arrayBuffer);
    // Find 'data' chunk
    let offset = 12;
    while (offset < view.byteLength - 8) {
      const id = String.fromCharCode(
        view.getUint8(offset), view.getUint8(offset + 1),
        view.getUint8(offset + 2), view.getUint8(offset + 3)
      );
      const size = view.getUint32(offset + 4, true);
      if (id === 'data') {
        const bitsPerSample = view.getUint16(34, true);
        const samples = new Float32Array(Math.floor(size / (bitsPerSample / 8)));
        const dataOffset = offset + 8;
        if (bitsPerSample === 16) {
          for (let i = 0; i < samples.length; i++) {
            samples[i] = view.getInt16(dataOffset + i * 2, true) / 32768;
          }
        } else if (bitsPerSample === 32) {
          for (let i = 0; i < samples.length; i++) {
            samples[i] = view.getFloat32(dataOffset + i * 4, true);
          }
        }
        return samples;
      }
      offset += 8 + size;
    }
  } catch (e) {
    // Invalid WAV
  }
  return null;
}

export function useMic() {
  return useContext(MicContext);
}
