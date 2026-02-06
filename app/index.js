import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { View, StyleSheet, Image, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common';
import { COLORS, SIZES } from '../constants/theme';

/**
 * Index Screen
 * Handles initial routing based on auth state
 */
export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading screen while checking auth
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>TaskFlow</Text>
          <Text style={styles.tagline}>Stay organized, stay productive</Text>
        </View>
        <LoadingSpinner message="Loading..." />
      </View>
    );
  }

  // Redirect based on auth state
  if (isAuthenticated) {
    return <Redirect href="/(main)" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SIZES.spacing.xl,
  },
  logoText: {
    fontSize: SIZES.xxxl,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SIZES.spacing.sm,
  },
  tagline: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
  },
});
