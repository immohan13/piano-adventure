import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COURSES } from '../data/courses';
import { useProgress } from '../context/ProgressContext';

export default function CoursesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { getCourseProgress } = useProgress();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📚 Courses</Text>
        <Text style={styles.headerSub}>Choose a course to start learning!</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 90 }}
      >
        {COURSES.map((course) => {
          const progress = getCourseProgress(course.id, course.lessons.length);
          const progressPercent = Math.round(progress * 100);

          return (
            <TouchableOpacity
              key={course.id}
              style={styles.courseCard}
              onPress={() =>
                navigation.navigate('Lesson', { courseId: course.id })
              }
            >
              <View
                style={[styles.courseHeader, { backgroundColor: course.color }]}
              >
                <Text style={styles.courseEmoji}>{course.emoji}</Text>
                <View style={styles.diffBadge}>
                  <Text style={styles.diffText}>{course.difficulty}</Text>
                </View>
              </View>
              <View style={styles.courseBody}>
                <Text style={styles.courseTitle}>{course.title}</Text>
                <Text style={styles.courseDesc}>{course.description}</Text>
                <View style={styles.progressRow}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progressPercent}%`,
                          backgroundColor: course.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {progressPercent}%
                  </Text>
                </View>
                <Text style={styles.lessonCount}>
                  {course.lessons.length} lessons
                </Text>
              </View>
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
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#333',
  },
  headerSub: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  courseCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  courseHeader: {
    padding: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  courseEmoji: {
    fontSize: 48,
  },
  diffBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  diffText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  courseBody: {
    padding: 16,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
  },
  courseDesc: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    lineHeight: 18,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#666',
    width: 35,
    textAlign: 'right',
  },
  lessonCount: {
    fontSize: 12,
    color: '#AAA',
    marginTop: 8,
    fontWeight: '600',
  },
});
