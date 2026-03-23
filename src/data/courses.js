// All courses, lessons, and song data for the app
export const COURSES = [
  {
    id: 'basics',
    title: 'Piano Basics',
    description: 'Learn the piano keys and how to play your first notes!',
    emoji: '🌟',
    color: '#FF6B6B',
    difficulty: 'Beginner',
    lessons: [
      {
        id: 'basics-1',
        title: 'Meet the White Keys',
        description: 'Learn the names of the white keys: C, D, E, F, G, A, B',
        type: 'learn-keys',
        emoji: '🎵',
        steps: [
          {
            instruction: 'This is the note C (Do). Tap the highlighted key!',
            targetNote: 'C4',
            hint: 'C is the white key just before the group of 2 black keys',
          },
          {
            instruction: 'Great! Now play D (Re)!',
            targetNote: 'D4',
            hint: 'D is between the 2 black keys',
          },
          {
            instruction: 'Wonderful! Now play E (Mi)!',
            targetNote: 'E4',
            hint: 'E is right after the group of 2 black keys',
          },
          {
            instruction: 'Awesome! Now play F (Fa)!',
            targetNote: 'F4',
            hint: 'F is just before the group of 3 black keys',
          },
          {
            instruction: 'You\'re doing great! Play G (Sol)!',
            targetNote: 'G4',
            hint: 'G is between the first two of 3 black keys',
          },
          {
            instruction: 'Almost there! Play A (La)!',
            targetNote: 'A4',
            hint: 'A is between the last two of 3 black keys',
          },
          {
            instruction: 'Last one! Play B (Si)!',
            targetNote: 'B4',
            hint: 'B is right after the group of 3 black keys',
          },
        ],
      },
      {
        id: 'basics-2',
        title: 'Play Up the Scale',
        description: 'Play all the white keys from C to B in order',
        type: 'play-sequence',
        emoji: '🎶',
        sequence: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
        tempo: 80,
      },
      {
        id: 'basics-3',
        title: 'Play Down the Scale',
        description: 'Play all the white keys from C down to C',
        type: 'play-sequence',
        emoji: '🎵',
        sequence: ['C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4'],
        tempo: 80,
      },
      {
        id: 'basics-4',
        title: 'Skip Notes',
        description: 'Practice playing every other key',
        type: 'play-sequence',
        emoji: '🦘',
        sequence: ['C4', 'E4', 'G4', 'B4', 'A4', 'F4', 'D4', 'C4'],
        tempo: 70,
      },
    ],
  },
  {
    id: 'first-songs',
    title: 'My First Songs',
    description: 'Play your very first melodies!',
    emoji: '🎤',
    color: '#6BCB77',
    difficulty: 'Beginner',
    lessons: [
      {
        id: 'song-twinkle',
        title: 'Twinkle Twinkle Little Star',
        description: 'The classic nursery rhyme everyone loves!',
        type: 'play-song',
        emoji: '⭐',
        sequence: [
          'C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4',
          'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4',
          'G4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4',
          'G4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4',
          'C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4',
          'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4',
        ],
        tempo: 90,
      },
      {
        id: 'song-mary',
        title: 'Mary Had a Little Lamb',
        description: 'A fun and easy melody to play!',
        type: 'play-song',
        emoji: '🐑',
        sequence: [
          'E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4',
          'D4', 'D4', 'D4',
          'E4', 'G4', 'G4',
          'E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4',
          'E4', 'D4', 'D4', 'E4', 'D4', 'C4',
        ],
        tempo: 100,
      },
      {
        id: 'song-hotcross',
        title: 'Hot Cross Buns',
        description: 'Only 3 notes needed!',
        type: 'play-song',
        emoji: '🍞',
        sequence: [
          'E4', 'D4', 'C4',
          'E4', 'D4', 'C4',
          'C4', 'C4', 'D4', 'D4',
          'E4', 'D4', 'C4',
        ],
        tempo: 90,
      },
    ],
  },
  {
    id: 'rhythm',
    title: 'Rhythm & Timing',
    description: 'Learn to keep a steady beat while playing',
    emoji: '🥁',
    color: '#4D96FF',
    difficulty: 'Beginner',
    lessons: [
      {
        id: 'rhythm-1',
        title: 'Steady Beat',
        description: 'Play C in a steady rhythm',
        type: 'play-sequence',
        emoji: '💓',
        sequence: ['C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4'],
        tempo: 80,
      },
      {
        id: 'rhythm-2',
        title: 'Two Note Rhythm',
        description: 'Alternate between C and G',
        type: 'play-sequence',
        emoji: '🎭',
        sequence: ['C4', 'G4', 'C4', 'G4', 'C4', 'G4', 'C4', 'G4'],
        tempo: 80,
      },
      {
        id: 'rhythm-3',
        title: 'Three Note Pattern',
        description: 'Play a repeating pattern of C, E, G',
        type: 'play-sequence',
        emoji: '🔄',
        sequence: [
          'C4', 'E4', 'G4', 'C4', 'E4', 'G4',
          'C4', 'E4', 'G4', 'C4', 'E4', 'G4',
        ],
        tempo: 90,
      },
    ],
  },
  {
    id: 'popular-songs',
    title: 'Popular Songs',
    description: 'Play melodies from songs you know and love!',
    emoji: '🎸',
    color: '#9B59B6',
    difficulty: 'Intermediate',
    lessons: [
      {
        id: 'song-jingle',
        title: 'Jingle Bells',
        description: 'The holiday classic everyone sings!',
        type: 'play-song',
        emoji: '🔔',
        sequence: [
          'E4', 'E4', 'E4', 'E4', 'E4', 'E4',
          'E4', 'G4', 'C4', 'D4', 'E4',
          'F4', 'F4', 'F4', 'F4', 'F4', 'E4', 'E4', 'E4',
          'E4', 'D4', 'D4', 'E4', 'D4', 'G4',
        ],
        tempo: 110,
      },
      {
        id: 'song-ode',
        title: 'Ode to Joy',
        description: 'Beethoven\'s beautiful melody',
        type: 'play-song',
        emoji: '🎻',
        sequence: [
          'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
          'C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4',
          'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
          'C4', 'C4', 'D4', 'E4', 'D4', 'C4', 'C4',
        ],
        tempo: 100,
      },
      {
        id: 'song-happybirthday',
        title: 'Happy Birthday',
        description: 'Play it for your friends and family!',
        type: 'play-song',
        emoji: '🎂',
        sequence: [
          'C4', 'C4', 'D4', 'C4', 'F4', 'E4',
          'C4', 'C4', 'D4', 'C4', 'G4', 'F4',
          'C4', 'C4', 'C5', 'A4', 'F4', 'E4', 'D4',
          'B4', 'B4', 'A4', 'F4', 'G4', 'F4',
        ],
        tempo: 90,
      },
      {
        id: 'song-london',
        title: 'London Bridge',
        description: 'London Bridge is falling down...',
        type: 'play-song',
        emoji: '🌉',
        sequence: [
          'G4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4',
          'D4', 'E4', 'F4',
          'E4', 'F4', 'G4',
          'G4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4',
          'D4', 'G4', 'E4', 'C4',
        ],
        tempo: 100,
      },
    ],
  },
  {
    id: 'chords',
    title: 'First Chords',
    description: 'Learn to play two or three notes together!',
    emoji: '🎹',
    color: '#FFD93D',
    difficulty: 'Intermediate',
    lessons: [
      {
        id: 'chord-c',
        title: 'C Major Chord',
        description: 'Play C, E, and G together',
        type: 'learn-keys',
        emoji: '🌈',
        steps: [
          {
            instruction: 'First, play C (Do)',
            targetNote: 'C4',
            hint: 'The first white key',
          },
          {
            instruction: 'Now play E (Mi)',
            targetNote: 'E4',
            hint: 'Skip one white key from D',
          },
          {
            instruction: 'Now play G (Sol)',
            targetNote: 'G4',
            hint: 'Skip one white key from F',
          },
          {
            instruction: 'Great! Now try C-E-G quickly one after another!',
            targetNote: 'C4',
            hint: 'Start from C again',
          },
        ],
      },
      {
        id: 'chord-pattern',
        title: 'Chord Patterns',
        description: 'Practice C and G chord patterns',
        type: 'play-sequence',
        emoji: '🔀',
        sequence: [
          'C4', 'E4', 'G4',
          'C4', 'E4', 'G4',
          'G4', 'B4', 'D4',
          'G4', 'B4', 'D4',
          'C4', 'E4', 'G4',
        ],
        tempo: 70,
      },
    ],
  },
];

export function getCourseById(courseId) {
  return COURSES.find((c) => c.id === courseId);
}

export function getLessonById(courseId, lessonId) {
  const course = getCourseById(courseId);
  if (!course) return null;
  return course.lessons.find((l) => l.id === lessonId);
}

export function getAllSongs() {
  const songs = [];
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      if (lesson.type === 'play-song') {
        songs.push({ ...lesson, courseId: course.id, courseTitle: course.title });
      }
    }
  }
  return songs;
}
