import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProgress } from '../context/ProgressContext';
import { COURSES } from '../data/courses';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const {
    stars,
    streak,
    getTotalCompleted,
    getCourseProgress,
    resetProgress,
  } = useProgress();

  const totalLessons = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
  const completed = getTotalCompleted();

  const handleReset = () => {
    Alert.alert(
      'Reset Progress?',
      'This will erase all your stars and completed lessons. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetProgress,
        },
      ]
    );
  };

  // Achievement badges
  const achievements = [
    {
      emoji: '🌟',
      title: 'First Note',
      description: 'Complete your first lesson',
      unlocked: completed >= 1,
    },
    {
      emoji: '🎵',
      title: 'Music Lover',
      description: 'Complete 5 lessons',
      unlocked: completed >= 5,
    },
    {
      emoji: '🏆',
      title: 'Star Collector',
      description: 'Earn 10 stars',
      unlocked: stars >= 10,
    },
    {
      emoji: '🔥',
      title: 'On Fire',
      description: '3 day streak',
      unlocked: streak >= 3,
    },
    {
      emoji: '🎹',
      title: 'Piano Pro',
      description: 'Complete 10 lessons',
      unlocked: completed >= 10,
    },
    {
      emoji: '👑',
      title: 'Grand Master',
      description: 'Complete all lessons',
      unlocked: completed >= totalLessons,
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 90 }}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>🎹</Text>
          </View>
          <Text style={styles.name}>Young Pianist</Text>
          <Text style={styles.level}>
            {completed < 3
              ? '🌱 Beginner'
              : completed < 8
              ? '🌿 Growing'
              : completed < 15
              ? '🌳 Intermediate'
              : '🌟 Advanced'}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>⭐ {stars}</Text>
            <Text style={styles.statLabel}>Total Stars</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>✅ {completed}</Text>
            <Text style={styles.statLabel}>Lessons Done</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>🔥 {streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              📊 {totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0}%
            </Text>
            <Text style={styles.statLabel}>Overall</Text>
          </View>
        </View>

        {/* Course Progress */}
        <Text style={styles.sectionTitle}>Course Progress</Text>
        {COURSES.map((course) => {
          const progress = getCourseProgress(course.id, course.lessons.length);
          return (
            <View key={course.id} style={styles.courseProgress}>
              <View style={styles.courseProgressInfo}>
                <Text style={styles.courseProgressEmoji}>{course.emoji}</Text>
                <Text style={styles.courseProgressTitle}>{course.title}</Text>
              </View>
              <View style={styles.courseProgressBar}>
                <View
                  style={[
                    styles.courseProgressFill,
                    {
                      width: `${Math.round(progress * 100)}%`,
                      backgroundColor: course.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.courseProgressPercent}>
                {Math.round(progress * 100)}%
              </Text>
            </View>
          );
        })}

        {/* Achievements */}
        <Text style={styles.sectionTitle}>🏅 Achievements</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map((a, i) => (
            <View
              key={i}
              style={[
                styles.achievementCard,
                !a.unlocked && styles.achievementLocked,
              ]}
            >
              <Text style={styles.achievementEmoji}>
                {a.unlocked ? a.emoji : '🔒'}
              </Text>
              <Text style={styles.achievementTitle}>{a.title}</Text>
              <Text style={styles.achievementDesc}>{a.description}</Text>
            </View>
          ))}
        </View>

        {/* Reset */}
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetBtnText}>🔄 Reset Progress</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F7FF',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#6C63FF',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 40,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
    marginTop: 10,
  },
  level: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginTop: 20,
    gap: 8,
  },
  statItem: {
    width: '47%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    marginLeft: 20,
    marginTop: 28,
    marginBottom: 12,
  },
  courseProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
  },
  courseProgressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 120,
  },
  courseProgressEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  courseProgressTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  courseProgressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  courseProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  courseProgressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
    width: 35,
    textAlign: 'right',
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
  },
  achievementCard: {
    width: '47%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginTop: 6,
  },
  achievementDesc: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    marginTop: 3,
  },
  resetBtn: {
    alignSelf: 'center',
    marginTop: 30,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#FFE0E0',
    marginBottom: 20,
  },
  resetBtnText: {
    color: '#FF4444',
    fontWeight: '700',
    fontSize: 14,
  },
});
