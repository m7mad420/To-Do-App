import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';

/**
 * Loading Spinner Component
 * @param {string} size - 'small' | 'large'
 * @param {string} color - Spinner color
 * @param {string} message - Optional loading message
 * @param {boolean} fullScreen - Cover full screen
 */
export default function LoadingSpinner({
  size = 'large',
  color = COLORS.primary,
  message,
  fullScreen = false,
}) {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        <ActivityIndicator size={size} color={color} />
        {message && <Text style={styles.message}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SIZES.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  message: {
    marginTop: SIZES.spacing.md,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
});
