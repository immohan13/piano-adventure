import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getAllSongs } from '../data/courses';
import { useProgress } from '../context/ProgressContext';
import { getNoteColor } from '../utils/noteHelpers';

export default function SongListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const songs = getAllSongs();
  const { isLessonCompleted, getLessonStars } = useProgress();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎵 All Songs</Text>
        <Text style={styles.subtitle}>
          {songs.length} songs to learn and play!
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {songs.map((song) => {
          const completed = isLessonCompleted(song.courseId, song.id);
          const starsEarned = getLessonStars(song.courseId, song.id);

          return (
            <TouchableOpacity
              key={song.id}
              style={[styles.songCard, completed && styles.songCompleted]}
              onPress={() =>
                navigation.navigate('LessonPlayer', {
                  courseId: song.courseId,
                  lessonId: song.id,
                })
              }
            >
              <View style={styles.songEmoji}>
                <Text style={styles.songEmojiText}>{song.emoji}</Text>
              </View>
              <View style={styles.songInfo}>
                <Text style={styles.songTitle}>{song.title}</Text>
                <Text style={styles.songDesc}>{song.description}</Text>
                <View style={styles.songMeta}>
                  <Text style={styles.songFrom}>{song.courseTitle}</Text>
                  <Text style={styles.songNotes}>
                    {song.sequence.length} notes
                  </Text>
                </View>
                {completed && (
                  <View style={styles.starsRow}>
                    {[1, 2, 3].map((s) => (
                      <Text
                        key={s}
                        style={{
                          fontSize: 14,
                          opacity: s <= starsEarned ? 1 : 0.3,
                        }}
                      >
                        ⭐
                      </Text>
                    ))}
                  </View>
                )}
              </View>
              <Text style={styles.playBtn}>▶️</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F7FF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FF6B6B',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  songCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  songCompleted: {
    borderColor: '#6BCB77',
    borderWidth: 1.5,
  },
  songEmoji: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0EFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  songEmojiText: {
    fontSize: 24,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  songDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  songMeta: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  songFrom: {
    fontSize: 11,
    color: '#6C63FF',
    fontWeight: '600',
  },
  songNotes: {
    fontSize: 11,
    color: '#AAA',
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 3,
    gap: 2,
  },
  playBtn: {
    fontSize: 20,
    marginLeft: 8,
  },
});
