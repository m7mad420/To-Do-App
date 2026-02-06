import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../constants/theme';

/**
 * Auth Layout
 * Layout for authentication screens (login, register)
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
