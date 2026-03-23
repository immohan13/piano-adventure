import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import CoursesScreen from './src/screens/CoursesScreen';
import FreePlayScreen from './src/screens/FreePlayScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LessonScreen from './src/screens/LessonScreen';
import LessonPlayerScreen from './src/screens/LessonPlayerScreen';
import SongListScreen from './src/screens/SongListScreen';
import { ProgressProvider } from './src/context/ProgressContext';
import { SoundProvider } from './src/context/SoundContext';
import { MicProvider } from './src/context/MicContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ label, focused }) {
  const icons = {
    Home: '🏠',
    Courses: '📚',
    'Free Play': '🎹',
    Profile: '⭐',
  };
  return (
    <View style={{ alignItems: 'center', paddingTop: 4 }}>
      <Text style={{ fontSize: 22 }}>{icons[label]}</Text>
      <Text
        style={{
          fontSize: 11,
          fontWeight: focused ? '700' : '500',
          color: focused ? '#6C63FF' : '#999',
          marginTop: 2,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 70,
          backgroundColor: '#fff',
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#6C63FF',
          shadowOpacity: 0.1,
          shadowRadius: 10,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          position: 'absolute',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Free Play" component={FreePlayScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <SoundProvider>
        <MicProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
              name="Lesson"
              component={LessonScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="LessonPlayer"
              component={LessonPlayerScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="SongList"
              component={SongListScreen}
              options={{ animation: 'slide_from_right' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
        </MicProvider>
      </SoundProvider>
    </ProgressProvider>
  );
}
