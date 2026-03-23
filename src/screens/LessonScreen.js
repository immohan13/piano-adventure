import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCourseById } from '../data/courses';
import { useProgress } from '../context/ProgressContext';

export default function LessonScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { courseId } = route.params;
  const course = getCourseById(courseId);
  const { isLessonCompleted, getLessonStars } = useProgress();

  if (!course) {
    return (
      <View style={styles.container}>
        <Text>Course not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: course.color }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>{course.emoji}</Text>
        <Text style={styles.headerTitle}>{course.title}</Text>
        <Text style={styles.headerSub}>{course.description}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Lessons */}
        <View style={styles.lessonsContainer}>
          {course.lessons.map((lesson, index) => {
            const completed = isLessonCompleted(courseId, lesson.id);
            const starsEarned = getLessonStars(courseId, lesson.id);

            return (
              <TouchableOpacity
                key={lesson.id}
                style={[
                  styles.lessonCard,
                  completed && styles.lessonCompleted,
                ]}
                onPress={() =>
                  navigation.navigate('LessonPlayer', {
                    courseId,
                    lessonId: lesson.id,
                  })
                }
              >
                <View style={styles.lessonNumber}>
                  <Text style={styles.lessonNumberText}>
                    {completed ? '✅' : index + 1}
                  </Text>
                </View>
                <View style={styles.lessonInfo}>
                  <Text style={styles.lessonTitle}>
                    {lesson.emoji} {lesson.title}
                  </Text>
                  <Text style={styles.lessonDesc}>{lesson.description}</Text>
                  {completed && (
                    <View style={styles.starsRow}>
                      {[1, 2, 3].map((s) => (
                        <Text
                          key={s}
                          style={[
                            styles.star,
                            s <= starsEarned
                              ? styles.starEarned
                              : styles.starEmpty,
                          ]}
                        >
                          ⭐
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
                <Text style={styles.playIcon}>▶️</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Road connector */}
        <View style={styles.roadEnd}>
          <Text style={styles.roadEndEmoji}>🏆</Text>
          <Text style={styles.roadEndText}>Complete all lessons!</Text>
        </View>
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
    padding: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backBtn: {
    marginBottom: 10,
  },
  backText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  headerEmoji: {
    fontSize: 44,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
  },
  headerSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  lessonsContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  lessonCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  lessonCompleted: {
    borderColor: '#6BCB77',
    borderWidth: 1.5,
    backgroundColor: '#F8FFF8',
  },
  lessonNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0EFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  lessonNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6C63FF',
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  lessonDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 3,
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 2,
  },
  star: {
    fontSize: 14,
  },
  starEarned: {
    opacity: 1,
  },
  starEmpty: {
    opacity: 0.3,
  },
  playIcon: {
    fontSize: 20,
    marginLeft: 8,
  },
  roadEnd: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  roadEndEmoji: {
    fontSize: 36,
  },
  roadEndText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
    marginTop: 6,
  },
});
