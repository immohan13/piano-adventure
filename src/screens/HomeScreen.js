import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COURSES } from '../data/courses';
import { useProgress } from '../context/ProgressContext';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { stars, streak, getTotalCompleted } = useProgress();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, Musician! 🎵</Text>
          <Text style={styles.subtitle}>Ready to play today?</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakText}>{streak}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 90 }}
      >
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statValue}>{stars}</Text>
            <Text style={styles.statLabel}>Stars</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
            <Text style={styles.statEmoji}>✅</Text>
            <Text style={styles.statValue}>{getTotalCompleted()}</Text>
            <Text style={styles.statLabel}>Lessons</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Start</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: '#6C63FF' }]}
            onPress={() => navigation.navigate('Free Play')}
          >
            <Text style={styles.quickEmoji}>🎹</Text>
            <Text style={styles.quickText}>Free Play</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: '#FF6B6B' }]}
            onPress={() => navigation.navigate('SongList')}
          >
            <Text style={styles.quickEmoji}>🎵</Text>
            <Text style={styles.quickText}>Songs</Text>
          </TouchableOpacity>
        </View>

        {/* Courses Preview */}
        <Text style={styles.sectionTitle}>Your Courses</Text>
        {COURSES.map((course) => {
          const progress = getTotalCompleted();
          return (
            <TouchableOpacity
              key={course.id}
              style={[styles.courseCard, { borderLeftColor: course.color }]}
              onPress={() =>
                navigation.navigate('Courses', {
                  screen: 'Courses',
                  params: { courseId: course.id },
                })
              }
            >
              <View style={styles.courseInfo}>
                <Text style={styles.courseEmoji}>{course.emoji}</Text>
                <View style={styles.courseText}>
                  <Text style={styles.courseTitle}>{course.title}</Text>
                  <Text style={styles.courseDesc}>{course.description}</Text>
                  <View style={styles.courseMeta}>
                    <Text style={styles.difficulty}>{course.difficulty}</Text>
                    <Text style={styles.lessonCount}>
                      {course.lessons.length} lessons
                    </Text>
                  </View>
                </View>
              </View>
              <Text style={styles.courseArrow}>→</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#6C63FF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  streakBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakEmoji: {
    fontSize: 18,
  },
  streakText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 18,
    marginLeft: 4,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 22,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    marginLeft: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  quickAction: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  quickEmoji: {
    fontSize: 32,
  },
  quickText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 15,
    marginTop: 6,
  },
  courseCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  courseEmoji: {
    fontSize: 36,
    marginRight: 12,
  },
  courseText: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  courseDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  courseMeta: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 10,
  },
  difficulty: {
    fontSize: 11,
    color: '#6C63FF',
    fontWeight: '600',
    backgroundColor: '#F0EFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  lessonCount: {
    fontSize: 11,
    color: '#888',
    fontWeight: '500',
  },
  courseArrow: {
    fontSize: 20,
    color: '#CCC',
    fontWeight: '600',
  },
});
