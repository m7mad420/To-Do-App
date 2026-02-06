import React from 'react';
import { Stack } from 'expo-router';
import { TasksProvider } from '../../context/TasksContext';
import { COLORS } from '../../constants/theme';

/**
 * Main App Layout
 * Layout for authenticated screens (tasks)
 */
export default function MainLayout() {
  return (
    <TasksProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen 
          name="add-task" 
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen 
          name="edit-task/[id]" 
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </TasksProvider>
  );
}
