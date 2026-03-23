import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProgressContext = createContext();

const STORAGE_KEY = '@piano_adventure_progress';

export function ProgressProvider({ children }) {
  const [completedLessons, setCompletedLessons] = useState({});
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastPlayDate, setLastPlayDate] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  useEffect(() => {
    if (loaded) saveProgress();
  }, [completedLessons, stars, streak, lastPlayDate]);

  async function loadProgress() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        setCompletedLessons(parsed.completedLessons || {});
        setStars(parsed.stars || 0);
        setStreak(parsed.streak || 0);
        setLastPlayDate(parsed.lastPlayDate || null);
      }
    } catch (e) {
      // Silently handle storage errors
    }
    setLoaded(true);
  }

  async function saveProgress() {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ completedLessons, stars, streak, lastPlayDate })
      );
    } catch (e) {
      // Silently handle storage errors
    }
  }

  function completeLesson(courseId, lessonId, earnedStars) {
    const key = `${courseId}::${lessonId}`;
    const prev = completedLessons[key] || 0;
    const best = Math.max(prev, earnedStars);

    setCompletedLessons((old) => ({ ...old, [key]: best }));
    if (best > prev) {
      setStars((s) => s + (best - prev));
    }

    // Update streak
    const today = new Date().toDateString();
    if (lastPlayDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastPlayDate === yesterday) {
        setStreak((s) => s + 1);
      } else if (lastPlayDate !== today) {
        setStreak(1);
      }
      setLastPlayDate(today);
    }
  }

  function isLessonCompleted(courseId, lessonId) {
    return (completedLessons[`${courseId}::${lessonId}`] || 0) > 0;
  }

  function getLessonStars(courseId, lessonId) {
    return completedLessons[`${courseId}::${lessonId}`] || 0;
  }

  function getCourseProgress(courseId, totalLessons) {
    let completed = 0;
    for (const key of Object.keys(completedLessons)) {
      if (key.startsWith(`${courseId}::`)) completed++;
    }
    return totalLessons > 0 ? completed / totalLessons : 0;
  }

  function getTotalCompleted() {
    return Object.keys(completedLessons).length;
  }

  function resetProgress() {
    setCompletedLessons({});
    setStars(0);
    setStreak(0);
    setLastPlayDate(null);
  }

  return (
    <ProgressContext.Provider
      value={{
        completedLessons,
        stars,
        streak,
        completeLesson,
        isLessonCompleted,
        getLessonStars,
        getCourseProgress,
        getTotalCompleted,
        resetProgress,
        loaded,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}
