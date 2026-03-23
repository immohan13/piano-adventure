import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PianoKeyboard from '../components/PianoKeyboard';
import { getLessonById } from '../data/courses';
import { generateNotes, getNoteColor } from '../utils/noteHelpers';
import { useProgress } from '../context/ProgressContext';
import { useSound } from '../context/SoundContext';
import { useMic } from '../context/MicContext';

const PIANO_NOTES = generateNotes(4, 5);

export default function LessonPlayerScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { courseId, lessonId } = route.params;
  const lesson = getLessonById(courseId, lessonId);
  const { completeLesson } = useProgress();
  const { playNote } = useSound();
  const { isListening, detectedNote, startListening, stopListening, error: micError } = useMic();

  const [currentStep, setCurrentStep] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackAnim] = useState(new Animated.Value(0));
  const [showHint, setShowHint] = useState(false);
  const [listenMode, setListenMode] = useState(false);
  const [lastDetectedNote, setLastDetectedNote] = useState(null);

  // Refs to track latest values inside callbacks
  const currentStepRef = useRef(0);
  const isCompleteRef = useRef(false);
  const mistakesRef = useRef(0);
  const lastMicNoteTimeRef = useRef(0);

  useEffect(() => { currentStepRef.current = currentStep; }, [currentStep]);
  useEffect(() => { isCompleteRef.current = isComplete; }, [isComplete]);
  useEffect(() => { mistakesRef.current = mistakes; }, [mistakes]);

  // Cleanup mic on unmount
  useEffect(() => {
    return () => {
      if (isListening) stopListening();
    };
  }, []);

  if (!lesson) {
    return (
      <View style={styles.container}>
        <Text style={{ color: '#FFF', textAlign: 'center', marginTop: 100 }}>Lesson not found</Text>
      </View>
    );
  }

  const isSequenceType = lesson.type === 'play-sequence' || lesson.type === 'play-song';
  const steps = isSequenceType
    ? lesson.sequence.map((note) => ({ targetNote: note }))
    : lesson.steps || [];

  const totalSteps = steps.length;
  const currentTarget = steps[currentStep]?.targetNote;
  const currentInstruction = isSequenceType
    ? (listenMode
        ? `Play on your piano: ${currentTarget?.replace(/[0-9]/g, '')} (${currentStep + 1}/${totalSteps})`
        : `Play: ${currentTarget?.replace(/[0-9]/g, '')} ${currentStep + 1}/${totalSteps}`)
    : steps[currentStep]?.instruction || '';

  const showFeedbackAnimation = useCallback(
    (text) => {
      setFeedback(text);
      feedbackAnim.setValue(1);
      Animated.timing(feedbackAnim, {
        toValue: 0,
        duration: 1200,
        useNativeDriver: true,
      }).start();
    },
    [feedbackAnim]
  );

  // Handle note input (from either screen tap or mic detection)
  const handleNoteInput = useCallback(
    (note) => {
      if (isCompleteRef.current) return;

      const step = currentStepRef.current;
      const target = steps[step]?.targetNote;

      // Compare note names ignoring octave for mic flexibility
      const noteBase = note.replace(/[0-9]/g, '');
      const targetBase = target?.replace(/[0-9]/g, '');

      if (noteBase === targetBase) {
        const encouragements = [
          '🎉 Perfect!', '⭐ Great!', '🌟 Awesome!',
          '💫 Wonderful!', '🎵 Beautiful!', '👏 Amazing!', '🎶 Bravo!',
        ];
        showFeedbackAnimation(
          encouragements[Math.floor(Math.random() * encouragements.length)]
        );
        setShowHint(false);

        if (step + 1 >= totalSteps) {
          setIsComplete(true);
          const m = mistakesRef.current;
          const earnedStars = m === 0 ? 3 : m <= 3 ? 2 : 1;
          completeLesson(courseId, lessonId, earnedStars);
          stopListening();
        } else {
          setCurrentStep((s) => s + 1);
        }
      } else {
        setMistakes((m) => m + 1);
        showFeedbackAnimation('❌ Try again!');
      }
    },
    [steps, totalSteps, courseId, lessonId, completeLesson, showFeedbackAnimation, stopListening]
  );

  // Screen tap handler
  const handleKeyPress = useCallback(
    (note) => {
      if (listenMode) return;
      playNote(note);
      handleNoteInput(note);
    },
    [listenMode, playNote, handleNoteInput]
  );

  // Mic detection handler (debounced)
  useEffect(() => {
    if (!listenMode || !isListening || !detectedNote) return;

    const now = Date.now();
    if (now - lastMicNoteTimeRef.current < 300) return;

    setLastDetectedNote(detectedNote.note);
    lastMicNoteTimeRef.current = now;
    handleNoteInput(detectedNote.note);
  }, [detectedNote, listenMode, isListening, handleNoteInput]);

  // Toggle listen mode
  const toggleListenMode = async () => {
    if (listenMode) {
      stopListening();
      setListenMode(false);
      setLastDetectedNote(null);
    } else {
      const success = await startListening();
      if (success) setListenMode(true);
    }
  };

  const progressPercent = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  // --- COMPLETE SCREEN ---
  if (isComplete) {
    const earnedStars = mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
    return (
      <View style={[styles.completeContainer, { paddingTop: insets.top }]}>
        <Text style={styles.completeCelebration}>🎉</Text>
        <Text style={styles.completeTitle}>Lesson Complete!</Text>
        <Text style={styles.completeSong}>{lesson.title}</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3].map((s) => (
            <Text key={s} style={[styles.completeStar, s <= earnedStars ? styles.starActive : styles.starInactive]}>⭐</Text>
          ))}
        </View>
        <Text style={styles.mistakesText}>
          {mistakes === 0 ? 'Perfect! No mistakes!' : `${mistakes} mistake${mistakes !== 1 ? 's' : ''}`}
        </Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => { setCurrentStep(0); setMistakes(0); setIsComplete(false); setFeedback(''); setLastDetectedNote(null); }}>
          <Text style={styles.retryBtnText}>🔄 Play Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.doneBtnText}>✅ Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- LESSON SCREEN ---
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => { if (isListening) stopListening(); navigation.goBack(); }}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
        </View>
        <Text style={styles.stepCounter}>{currentStep + 1}/{totalSteps}</Text>
      </View>

      {/* Mode toggle: Screen vs Real Piano */}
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

      {/* Mic error */}
      {micError && listenMode && (
        <View style={styles.micError}>
          <Text style={styles.micErrorText}>⚠️ {micError}</Text>
        </View>
      )}

      {/* Listening indicator */}
      {listenMode && isListening && (
        <View style={styles.listeningIndicator}>
          <Text style={styles.listeningDot}>🔴</Text>
          <Text style={styles.listeningText}>Listening to your piano...</Text>
          {lastDetectedNote && (
            <Text style={styles.detectedText}>Heard: {lastDetectedNote.replace(/[0-9]/g, '')}</Text>
          )}
        </View>
      )}

      {/* Lesson info */}
      <View style={styles.lessonInfo}>
        <Text style={styles.lessonTitle}>{lesson.emoji} {lesson.title}</Text>
        <Text style={styles.instruction}>{currentInstruction}</Text>
        {!isSequenceType && steps[currentStep]?.hint && (
          <TouchableOpacity onPress={() => setShowHint(!showHint)}>
            <Text style={styles.hintToggle}>
              {showHint ? '💡 ' + steps[currentStep].hint : '💡 Need a hint?'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Note to play + detected note */}
      <View style={styles.noteDisplay}>
        <View style={[styles.noteBubble, { backgroundColor: getNoteColor(currentTarget || 'C4') }]}>
          <Text style={styles.noteBubbleLabel}>Play</Text>
          <Text style={styles.noteText}>{currentTarget?.replace(/[0-9]/g, '')}</Text>
        </View>
        {listenMode && lastDetectedNote && (
          <View style={[styles.detectedBubble, {
            backgroundColor: lastDetectedNote.replace(/[0-9]/g, '') === currentTarget?.replace(/[0-9]/g, '') ? '#6BCB77' : '#FF6B6B',
          }]}>
            <Text style={styles.detectedBubbleLabel}>You played</Text>
            <Text style={styles.detectedBubbleNote}>{lastDetectedNote.replace(/[0-9]/g, '')}</Text>
          </View>
        )}
      </View>

      {/* Feedback */}
      <Animated.View style={[styles.feedbackContainer, { opacity: feedbackAnim }]}>
        <Text style={styles.feedbackText}>{feedback}</Text>
      </Animated.View>

      {/* Upcoming notes */}
      {isSequenceType && (
        <View style={styles.upcomingNotes}>
          {steps.slice(currentStep, currentStep + 8).map((step, i) => (
            <View key={`${currentStep}-${i}`} style={[styles.upcomingNote, {
              backgroundColor: i === 0 ? getNoteColor(step.targetNote) : '#E0E0E0',
              opacity: 1 - i * 0.1,
              transform: [{ scale: i === 0 ? 1.15 : 0.9 }],
            }]}>
              <Text style={[styles.upcomingNoteText, { color: i === 0 ? '#FFF' : '#666' }]}>
                {step.targetNote.replace(/[0-9]/g, '')}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Piano — visual guide in listen mode, interactive in screen mode */}
      <View style={styles.pianoContainer}>
        {listenMode && (
          <Text style={styles.pianoLabel}>👆 Play this key on your Donner piano</Text>
        )}
        <PianoKeyboard
          notes={PIANO_NOTES}
          onKeyPress={listenMode ? undefined : handleKeyPress}
          highlightedNotes={[
            ...(currentTarget ? [currentTarget] : []),
            ...(listenMode && lastDetectedNote ? [lastDetectedNote] : []),
          ]}
          showLabels={true}
          keyHeight={listenMode ? 140 : 180}
          disabled={listenMode}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  closeBtn: { fontSize: 22, color: '#FFF', fontWeight: '600' },
  progressBarContainer: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#6BCB77', borderRadius: 4 },
  stepCounter: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600' },

  modeToggleRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 3 },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#6C63FF' },
  modeBtnActiveMic: { backgroundColor: '#E74C3C' },
  modeBtnText: { color: 'rgba(255,255,255,0.5)', fontWeight: '700', fontSize: 14 },
  modeBtnTextActive: { color: '#FFF' },

  micError: { marginHorizontal: 16, backgroundColor: 'rgba(231,76,60,0.2)', borderRadius: 8, padding: 10, marginBottom: 4 },
  micErrorText: { color: '#FF6B6B', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  listeningIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 2 },
  listeningDot: { fontSize: 10 },
  listeningText: { color: '#FF6B6B', fontSize: 13, fontWeight: '600' },
  detectedText: { color: '#6BCB77', fontSize: 13, fontWeight: '700' },

  lessonInfo: { paddingHorizontal: 20, paddingTop: 4 },
  lessonTitle: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  instruction: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 4, lineHeight: 20 },
  hintToggle: { fontSize: 13, color: '#FFD93D', marginTop: 6, fontWeight: '600' },

  noteDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10, gap: 20 },
  noteBubble: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8 },
  noteBubbleLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  noteText: { fontSize: 24, fontWeight: '800', color: '#FFF' },
  detectedBubble: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  detectedBubbleLabel: { fontSize: 8, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  detectedBubbleNote: { fontSize: 18, fontWeight: '800', color: '#FFF' },

  feedbackContainer: { alignItems: 'center', marginTop: 4, height: 28 },
  feedbackText: { fontSize: 22, fontWeight: '800', color: '#FFF' },

  upcomingNotes: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4, gap: 6, paddingHorizontal: 20 },
  upcomingNote: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  upcomingNoteText: { fontSize: 12, fontWeight: '700' },

  pianoContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 20, backgroundColor: '#16213E', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 8 },
  pianoLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 6 },

  completeContainer: { flex: 1, backgroundColor: '#6C63FF', justifyContent: 'center', alignItems: 'center', padding: 30 },
  completeCelebration: { fontSize: 72, marginBottom: 16 },
  completeTitle: { fontSize: 32, fontWeight: '800', color: '#FFF' },
  completeSong: { fontSize: 18, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  starsContainer: { flexDirection: 'row', marginTop: 24, gap: 8 },
  completeStar: { fontSize: 40 },
  starActive: { opacity: 1 },
  starInactive: { opacity: 0.3 },
  mistakesText: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 16, fontWeight: '600' },
  retryBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 30, paddingVertical: 14, borderRadius: 25, marginTop: 30 },
  retryBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  doneBtn: { backgroundColor: '#FFF', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 25, marginTop: 12 },
  doneBtnText: { color: '#6C63FF', fontSize: 17, fontWeight: '700' },
});
