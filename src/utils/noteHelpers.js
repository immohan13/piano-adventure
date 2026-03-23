// Note definitions and helpers for the piano keyboard
export const NOTES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
];

export const NOTE_COLORS = {
  C: '#FF6B6B',
  D: '#FFA06B',
  E: '#FFD93D',
  F: '#6BCB77',
  G: '#4D96FF',
  A: '#9B59B6',
  B: '#FF6EB4',
};

export function getNoteColor(note) {
  const base = note.replace(/[0-9#]/g, '').charAt(0);
  return NOTE_COLORS[base] || '#6C63FF';
}

export function isBlackKey(note) {
  return note.includes('#');
}

// Generate notes for a given octave range
export function generateNotes(startOctave = 4, endOctave = 5) {
  const notes = [];
  for (let octave = startOctave; octave <= endOctave; octave++) {
    for (const note of NOTES) {
      notes.push(`${note}${octave}`);
      if (note === 'B' && octave === endOctave) break;
      if (octave === endOctave && NOTES.indexOf(note) >= NOTES.indexOf('B')) break;
    }
  }
  // Add C of the octave after endOctave for completeness
  return notes;
}

// Get frequency for a note (A4 = 440Hz)
export function getFrequency(note) {
  const noteStr = note.replace(/[0-9]/g, '');
  const octave = parseInt(note.replace(/[^0-9]/g, ''));
  const semitone = NOTES.indexOf(noteStr);
  if (semitone === -1) return 440;
  const midiNumber = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midiNumber - 69) / 12);
}

// Friendly note display name
export function getNoteName(note) {
  const base = note.replace(/[0-9]/g, '');
  const octave = note.replace(/[^0-9]/g, '');
  const names = {
    'C': 'Do', 'D': 'Re', 'E': 'Mi', 'F': 'Fa',
    'G': 'Sol', 'A': 'La', 'B': 'Si',
    'C#': 'Do#', 'D#': 'Re#', 'F#': 'Fa#', 'G#': 'Sol#', 'A#': 'La#',
  };
  return names[base] || base;
}
