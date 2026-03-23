import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from 'react';
import { Platform } from 'react-native';
import { detectPitch, frequencyToNote } from '../utils/pitchDetection';

const MicContext = createContext();

export function MicProvider({ children }) {
  const [isListening, setIsListening] = useState(false);
  const [detectedNote, setDetectedNote] = useState(null);
  const [micAvailable, setMicAvailable] = useState(true);
  const [error, setError] = useState(null);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const callbackRef = useRef(null);

  // Register a callback that fires when a note is detected
  const onNoteDetected = useCallback((cb) => {
    callbackRef.current = cb;
  }, []);

  const startListening = useCallback(async () => {
    // Web Audio API approach (works on web + modern mobile browsers)
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      setMicAvailable(false);
      setError('Microphone not available on this platform');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 8192; // Large buffer for detecting low piano notes (A0 = 27.5Hz)
      analyser.smoothingTimeConstant = 0.1;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;
      streamRef.current = stream;

      setIsListening(true);
      setError(null);

      // Start the detection loop
      const buffer = new Float32Array(analyser.fftSize);

      const detect = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getFloatTimeDomainData(buffer);

        const result = detectPitch(buffer, audioContext.sampleRate);
        if (result && result.confidence > 0.4) {
          const noteInfo = frequencyToNote(result.frequency);
          if (noteInfo) {
            setDetectedNote(noteInfo);
            if (callbackRef.current) {
              callbackRef.current(noteInfo);
            }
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

  const stopListening = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setIsListening(false);
    setDetectedNote(null);
  }, []);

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
