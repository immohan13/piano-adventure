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

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        isMeteringEnabled: true,
        android: {
          extension: '.wav',
          outputFormat: Audio.AndroidOutputFormat.DEFAULT,
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.MAX,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {},
      });

      await recording.startAsync();
      recordingRef.current = recording;
      setIsListening(true);
      setError(null);

      // Poll the recording metering to detect sound activity,
      // and periodically stop/restart to analyze audio chunks
      const CHUNK_MS = 400; // analyze every 400ms
      const analyzeChunk = async () => {
        if (!recordingRef.current) return;

        try {
          const status = await recordingRef.current.getStatusAsync();
          if (!status.isRecording) return;

          // Use metering to detect if there's sound
          const metering = status.metering || -160;

          // If sound is loud enough (piano key press), analyze it
          if (metering > -40) {
            // Stop current recording to get the file
            await recordingRef.current.stopAndUnloadAsync();
            const uri = recordingRef.current.getURI();

            if (uri) {
              // Read the WAV file and run pitch detection
              try {
                const response = await fetch(uri);
                const arrayBuffer = await response.arrayBuffer();
                const pcmData = extractPCMFromWav(arrayBuffer);
                if (pcmData) {
                  const result = detectPitch(pcmData, 44100);
                  if (result && result.confidence > 0.35) {
                    const noteInfo = frequencyToNote(result.frequency);
                    if (noteInfo) {
                      setDetectedNote(noteInfo);
                      if (callbackRef.current) callbackRef.current(noteInfo);
                    }
                  }
                }
              } catch (e) {
                // Ignore file read errors
              }
            }

            // Start a new recording for the next chunk
            if (recordingRef.current) {
              const newRecording = new Audio.Recording();
              await newRecording.prepareToRecordAsync({
                isMeteringEnabled: true,
                android: {
                  extension: '.wav',
                  outputFormat: Audio.AndroidOutputFormat.DEFAULT,
                  audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
                  sampleRate: 44100,
                  numberOfChannels: 1,
                  bitRate: 128000,
                },
                ios: {
                  extension: '.wav',
                  outputFormat: Audio.IOSOutputFormat.LINEARPCM,
                  audioQuality: Audio.IOSAudioQuality.MAX,
                  sampleRate: 44100,
                  numberOfChannels: 1,
                  bitRate: 128000,
                  linearPCMBitDepth: 16,
                  linearPCMIsBigEndian: false,
                  linearPCMIsFloat: false,
                },
                web: {},
              });
              await newRecording.startAsync();
              recordingRef.current = newRecording;
            }
          }
        } catch (e) {
          // Recording may have been stopped externally
        }

        pollingRef.current = setTimeout(analyzeChunk, CHUNK_MS);
      };

      pollingRef.current = setTimeout(analyzeChunk, CHUNK_MS);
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
      try {
        const status = await recordingRef.current.getStatusAsync();
        if (status.isRecording) {
          await recordingRef.current.stopAndUnloadAsync();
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
