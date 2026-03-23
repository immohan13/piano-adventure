import React, { useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { isBlackKey, getNoteColor, getNoteName } from '../utils/noteHelpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PianoKeyboard({
  notes = [],
  onKeyPress,
  highlightedNotes = [],
  showLabels = true,
  keyHeight = 200,
  disabled = false,
}) {
  const whiteNotes = notes.filter((n) => !isBlackKey(n));
  const blackNotes = notes.filter((n) => isBlackKey(n));
  const whiteKeyWidth = Math.min(
    (SCREEN_WIDTH - 16) / whiteNotes.length,
    56
  );
  const blackKeyWidth = whiteKeyWidth * 0.6;

  const isHighlighted = useCallback(
    (note) => highlightedNotes.includes(note),
    [highlightedNotes]
  );

  // Calculate black key positions relative to white keys
  const getBlackKeyPosition = (blackNote) => {
    const blackIdx = notes.indexOf(blackNote);
    // Find the white key just before this black key
    let whiteCount = 0;
    for (let i = 0; i < blackIdx; i++) {
      if (!isBlackKey(notes[i])) whiteCount++;
    }
    return whiteCount * whiteKeyWidth - blackKeyWidth / 2 + 8;
  };

  return (
    <View style={[styles.container, { height: keyHeight }]}>
      {/* White keys */}
      <View style={styles.whiteKeysRow}>
        {whiteNotes.map((note) => {
          const highlighted = isHighlighted(note);
          return (
            <TouchableOpacity
              key={note}
              activeOpacity={0.7}
              disabled={disabled}
              onPress={() => onKeyPress && onKeyPress(note)}
              style={[
                styles.whiteKey,
                {
                  width: whiteKeyWidth - 3,
                  height: keyHeight,
                },
                highlighted && {
                  backgroundColor: getNoteColor(note),
                  borderColor: getNoteColor(note),
                },
              ]}
            >
              {showLabels && (
                <View style={styles.labelContainer}>
                  <Text
                    style={[
                      styles.whiteKeyLabel,
                      highlighted && styles.highlightedLabel,
                    ]}
                  >
                    {note.replace(/[0-9]/g, '')}
                  </Text>
                  <Text
                    style={[
                      styles.whiteKeySolfege,
                      highlighted && styles.highlightedLabel,
                    ]}
                  >
                    {getNoteName(note)}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Black keys */}
      {blackNotes.map((note) => {
        const highlighted = isHighlighted(note);
        const left = getBlackKeyPosition(note);
        return (
          <TouchableOpacity
            key={note}
            activeOpacity={0.7}
            disabled={disabled}
            onPress={() => onKeyPress && onKeyPress(note)}
            style={[
              styles.blackKey,
              {
                left,
                width: blackKeyWidth,
                height: keyHeight * 0.6,
              },
              highlighted && {
                backgroundColor: getNoteColor(note),
              },
            ]}
          >
            {showLabels && highlighted && (
              <Text style={styles.blackKeyLabel}>
                {note.replace(/[0-9]/g, '')}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    paddingHorizontal: 8,
  },
  whiteKeysRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  whiteKey: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    marginHorizontal: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  blackKey: {
    position: 'absolute',
    backgroundColor: '#2C2C2C',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 8,
    elevation: 5,
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  labelContainer: {
    alignItems: 'center',
  },
  whiteKeyLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#999',
  },
  whiteKeySolfege: {
    fontSize: 10,
    color: '#BBB',
    marginTop: 1,
  },
  blackKeyLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },
  highlightedLabel: {
    color: '#FFF',
  },
});
