import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PianoKeyboard from '../components/PianoKeyboard';
import { generateNotes, getNoteColor, getNoteName } from '../utils/noteHelpers';
import { useSound } from '../context/SoundContext';
import { useMic } from '../context/MicContext';

// Full 89-key Donner piano range: A0 to C8
const OCTAVE_RANGES = [
  { label: 'A0-B0', start: 0, startNote: 'A', startOct: 0, endOct: 0 },
  { label: 'C1-B1', start: 1, startNote: 'C', startOct: 1, endOct: 1 },
  { label: 'C2-B2', start: 2, startNote: 'C', startOct: 2, endOct: 2 },
  { label: 'C3-B3', start: 3, startNote: 'C', startOct: 3, endOct: 3 },
  { label: 'C4-B5', start: 4, startNote: 'C', startOct: 4, endOct: 5 },
  { label: 'C6-B6', start: 5, startNote: 'C', startOct: 6, endOct: 6 },
  { label: 'C7-C8', start: 6, startNote: 'C', startOct: 7, endOct: 8 },
];

function getNotesForRange(rangeIdx) {
  const range = OCTAVE_RANGES[rangeIdx];
  if (!range) return generateNotes(4, 5);
  if (rangeIdx === 0) {
    // A0, A#0, B0
    return ['A0', 'A#0', 'B0'];
  }
  return generateNotes(range.startOct, range.endOct);
}

export default function FreePlayScreen() {
  const insets = useSafeAreaInsets();
  const { playNote } = useSound();
  const { isListening, detectedNote, startListening, stopListening, error: micError } = useMic();
  const [lastPlayed, setLastPlayed] = useState(null);
  const [showLabels, setShowLabels] = useState(true);
  const [listenMode, setListenMode] = useState(false);
  const [octaveRange, setOctaveRange] = useState(4); // Default to C4-B5

  // Update display when mic detects a note
  useEffect(() => {
    if (listenMode && isListening && detectedNote) {
      setLastPlayed(detectedNote.note);
    }
  }, [detectedNote, listenMode, isListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { if (isListening) stopListening(); };
  }, []);

  const toggleListenMode = async () => {
    if (listenMode) {
      stopListening();
      setListenMode(false);
    } else {
      const success = await startListening();
      if (success) setListenMode(true);
    }
  };

  const handleKeyPress = (note) => {
    if (listenMode) return;
    playNote(note);
    setLastPlayed(note);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>🎹 Free Play</Text>
        <Text style={styles.subtitle}>Play anything you want!</Text>
      </View>

      {/* Last played note display */}
      <View style={styles.noteDisplay}>
        {lastPlayed ? (
          <View
            style={[
              styles.noteBubble,
              { backgroundColor: getNoteColor(lastPlayed) },
            ]}
          >
            <Text style={styles.noteText}>
              {lastPlayed.replace(/[0-9]/g, '')}
            </Text>
            <Text style={styles.noteSolfege}>{getNoteName(lastPlayed)}</Text>
          </View>
        ) : (
          <View style={[styles.noteBubble, { backgroundColor: '#DDD' }]}>
            <Text style={styles.noteTextPlaceholder}>?</Text>
            <Text style={styles.notePlaceholderSub}>Tap a key!</Text>
          </View>
        )}
      </View>

      {/* Mode toggle */}
      <View style={styles.modeToggleRow}>
        <TouchableOpacity
          style={[styles.modeBtn, !listenMode && styles.modeBtnActive]}
          onPress={() => { if (listenMode) toggleListenMode(); }}
        >
          <Text style={[styles.modeBtnText, !listenMode && styles.modeBtnTextActive]}>📱 Screen</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, listenMode && styles.modeBtnActiveMic]}
          onPress={() => { if (!listenMode) toggleListenMode(); }}
        >
          <Text style={[styles.modeBtnText, listenMode && styles.modeBtnTextActive]}>🎤 Real Piano</Text>
        </TouchableOpacity>
      </View>

      {/* Listening indicator */}
      {listenMode && isListening && (
        <View style={styles.listeningBanner}>
          <Text style={styles.listeningBannerText}>🔴 Listening — play any key on your piano!</Text>
        </View>
      )}

      {micError && listenMode && (
        <View style={styles.micError}>
          <Text style={styles.micErrorText}>⚠️ {micError}</Text>
        </View>
      )}

      {/* Octave navigation */}
      <View style={styles.octaveNav}>
        <TouchableOpacity
          style={[styles.octaveBtn, octaveRange === 0 && styles.octaveBtnDisabled]}
          onPress={() => setOctaveRange(Math.max(0, octaveRange - 1))}
          disabled={octaveRange === 0}
        >
          <Text style={styles.octaveBtnText}>◀</Text>
        </TouchableOpacity>
        <Text style={styles.octaveLabel}>{OCTAVE_RANGES[octaveRange]?.label || 'C4-B5'}</Text>
        <TouchableOpacity
          style={[styles.octaveBtn, octaveRange >= OCTAVE_RANGES.length - 1 && styles.octaveBtnDisabled]}
          onPress={() => setOctaveRange(Math.min(OCTAVE_RANGES.length - 1, octaveRange + 1))}
          disabled={octaveRange >= OCTAVE_RANGES.length - 1}
        >
          <Text style={styles.octaveBtnText}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Toggle labels */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            showLabels && styles.toggleActive,
          ]}
          onPress={() => setShowLabels(!showLabels)}
        >
          <Text
            style={[
              styles.toggleText,
              showLabels && styles.toggleTextActive,
            ]}
          >
            {showLabels ? '🏷️ Labels On' : '🏷️ Labels Off'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Piano keyboard */}
      <View style={styles.pianoContainer}>
        {listenMode && (
          <Text style={styles.pianoLabel}>🎵 Play your Donner and see the notes here!</Text>
        )}
        <PianoKeyboard
          notes={getNotesForRange(octaveRange)}
          onKeyPress={listenMode ? undefined : handleKeyPress}
          highlightedNotes={lastPlayed ? [lastPlayed] : []}
          showLabels={showLabels}
          keyHeight={220}
          disabled={listenMode}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  noteDisplay: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  noteBubble: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  noteText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFF',
  },
  noteSolfege: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginTop: 2,
  },
  noteTextPlaceholder: {
    fontSize: 32,
    fontWeight: '800',
    color: '#999',
  },
  notePlaceholderSub: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 10,
  },
  toggleBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  toggleActive: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  toggleText: {
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    fontSize: 14,
  },
  toggleTextActive: {
    color: '#FFF',
  },
  modeToggleRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 3,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: '#6C63FF',
  },
  modeBtnActiveMic: {
    backgroundColor: '#E74C3C',
  },
  modeBtnText: {
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '700',
    fontSize: 14,
  },
  modeBtnTextActive: {
    color: '#FFF',
  },
  listeningBanner: {
    alignItems: 'center',
    marginVertical: 4,
  },
  listeningBannerText: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
  },
  micError: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(231,76,60,0.2)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 4,
  },
  micErrorText: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  octaveNav: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    gap: 16,
  },
  octaveBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  octaveBtnDisabled: {
    opacity: 0.3,
  },
  octaveBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  octaveLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    minWidth: 70,
    textAlign: 'center',
  },
  pianoLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  pianoContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 90,
    backgroundColor: '#16213E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
  },
});
