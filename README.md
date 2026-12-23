# 🎹 Piano Adventure

A fun, interactive piano learning app built for kids! Inspired by Simply Piano, this app teaches your child to play piano through guided lessons, famous songs, and free play.

## Features

- **Interactive Piano Keyboard** — Color-coded keys with solfège labels (Do, Re, Mi...)
- **5 Courses** with 18+ progressive lessons:
  - 🌟 **Piano Basics** — Learn the white keys, play scales
  - 🎤 **My First Songs** — Twinkle Twinkle, Mary Had a Little Lamb, Hot Cross Buns
  - 🥁 **Rhythm & Timing** — Steady beats and patterns
  - 🎸 **Popular Songs** — Jingle Bells, Ode to Joy, Happy Birthday, London Bridge
  - 🎹 **First Chords** — C Major chord and chord patterns
- **Free Play Mode** — Explore the keyboard freely
- **Progress Tracking** — Stars, streaks, and achievements
- **Sound Engine** — Real-time piano-like tones generated with harmonics
- **Child-Friendly UI** — Colorful, emoji-rich, large touch targets

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (18+ recommended)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) or use npx
- Android phone with **Expo Go** app (from Google Play Store) for testing

### Install & Run

```bash
# Navigate to the project folder
cd PianoApp

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Run on Your Android Phone

1. Install **Expo Go** from the Google Play Store on your daughter's phone
2. Run `npx expo start` on your computer
3. Scan the QR code shown in the terminal with Expo Go
4. The app will load on the phone!

### Build an APK (standalone app)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android
eas build --platform android --profile preview
```

## How Lessons Work

1. **Learn Keys** — The app highlights a key and tells your daughter which note to play. She taps the correct key to advance.
2. **Play Sequence** — Notes appear one by one. She plays each note in order. The upcoming notes are shown so she can prepare.
3. **Play Song** — Same as sequence but with a complete melody. After finishing, she gets 1-3 stars based on mistakes.

## Scoring

- **3 Stars** ⭐⭐⭐ — No mistakes! Perfect!
- **2 Stars** ⭐⭐ — 1-3 mistakes
- **1 Star** ⭐ — More than 3 mistakes (but still completed!)

## Adding More Songs

Edit `src/data/courses.js` to add new songs. Each song is an array of note names:

```javascript
{
  id: 'song-my-new-song',
  title: 'My New Song',
  description: 'A song I added!',
  type: 'play-song',
  emoji: '🎵',
  sequence: ['C4', 'D4', 'E4', 'F4', 'G4'],  // note names with octave
  tempo: 90,
}
```

Notes use scientific notation: `C4` is middle C, `D4` is the D above it, etc. Sharps use `#`: `F#4`, `C#4`.

## Project Structure

```
PianoApp/
├── App.js                          # Main app with navigation
├── src/
│   ├── components/
│   │   └── PianoKeyboard.js        # Interactive piano keyboard
│   ├── context/
│   │   ├── ProgressContext.js      # Stars, streaks, lesson tracking
│   │   └── SoundContext.js         # Audio engine (WAV generation)
│   ├── data/
│   │   └── courses.js              # All courses, lessons, and songs
│   ├── screens/
│   │   ├── HomeScreen.js           # Dashboard with stats and quick start
│   │   ├── CoursesScreen.js        # Course catalog
│   │   ├── LessonScreen.js         # Lesson list within a course
│   │   ├── LessonPlayerScreen.js   # Interactive lesson gameplay
│   │   ├── FreePlayScreen.js       # Free play sandbox
│   │   ├── ProfileScreen.js        # Progress, achievements, stats
│   │   └── SongListScreen.js       # All songs in one place
│   └── utils/
│       └── noteHelpers.js          # Note frequencies, colors, helpers
├── package.json
├── app.json                        # Expo configuration
└── babel.config.js
```

Built with ❤️ for young pianists!

## License

Original project code is licensed under the [MIT License](LICENSE). Third-party code, songs, arrangements, recordings, and artwork retain their respective rights and licenses; this license does not grant rights to third-party material.
