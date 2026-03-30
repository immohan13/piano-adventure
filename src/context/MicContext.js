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

  // --- Native implementation (react-native-live-audio-stream) ---
  // Streams raw PCM data from AudioRecord (Android) / AVAudioEngine (iOS)
  const startListeningNative = useCallback(async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        setMicAvailable(false);
        setError('Microphone permission denied. Please allow microphone access in Settings.');
        return false;
      }

      // Dynamically import to avoid issues on web
      const LiveAudioStream = require('react-native-live-audio-stream').default;

      const SAMPLE_RATE = 22050;
      const CHANNEL = 1;
      const BITS_PER_SAMPLE = 16;
      // Buffer size: ~370ms of audio at 22050Hz mono 16-bit = 16384 bytes
      const BUFFER_SIZE = 16384;

      LiveAudioStream.init({
        sampleRate: SAMPLE_RATE,
        channels: CHANNEL,
        bitsPerSample: BITS_PER_SAMPLE,
        audioSource: 6, // VOICE_RECOGNITION (less processing, better for pitch)
        bufferSize: BUFFER_SIZE,
      });

      // Listen for audio data chunks (base64 encoded PCM)
      const subscription = LiveAudioStream.on('data', (base64Data) => {
        try {
          // Decode base64 to raw bytes
          const binaryString = atob(base64Data);
          const len = binaryString.length;
          const samples = new Float32Array(Math.floor(len / 2));

          // Convert 16-bit PCM to Float32 (-1.0 to 1.0)
          for (let i = 0; i < samples.length; i++) {
            const low = binaryString.charCodeAt(i * 2);
            const high = binaryString.charCodeAt(i * 2 + 1);
            let sample = (high << 8) | low;
            if (sample >= 0x8000) sample -= 0x10000; // signed
            samples[i] = sample / 32768;
          }

          // Run pitch detection
          const result = detectPitch(samples, SAMPLE_RATE);
          if (result && result.confidence > 0.3) {
            const noteInfo = frequencyToNote(result.frequency);
            if (noteInfo) {
              setDetectedNote(noteInfo);
              if (callbackRef.current) callbackRef.current(noteInfo);
            }
          }
        } catch (e) {
          // Skip bad chunk
        }
      });

      recordingRef.current = { subscription, LiveAudioStream };
      LiveAudioStream.start();

      setIsListening(true);
      setError(null);
      return true;
    } catch (err) {
      setMicAvailable(false);
      setError('Could not access microphone: ' + err.message);
      return false;
    }
  }, []);

  const stopListeningNative = useCallback(async () => {
    if (recordingRef.current) {
      try {
        const { LiveAudioStream } = recordingRef.current;
        LiveAudioStream.stop();
      } catch (e) {}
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

export function useMic() {
  return useContext(MicContext);
}
