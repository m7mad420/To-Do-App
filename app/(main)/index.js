import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTasks, useTasksDispatch } from '../../context/TasksContext';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { TaskList } from '../../components/tasks';
import { LoadingSpinner } from '../../components/common';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

/**
 * Home Screen - Task List
 */
export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { tasks, isLoading, completedCount, pendingCount, totalCount } = useTasks();
  const { toggleTask, deleteTask, refreshTasks } = useTasksDispatch();
  const { isConnected } = useNetworkStatus();

  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'completed'

  // Filter tasks based on selected filter
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const handleToggleTask = useCallback(async (taskId) => {
    await toggleTask(taskId);
  }, [toggleTask]);

  const handleDeleteTask = useCallback(async (taskId) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTask(taskId);
          },
        },
      ]
    );
  }, [deleteTask]);

  const handlePressTask = useCallback((task) => {
    router.push(`/(main)/edit-task/${task.id}`);
  }, []);

  const handleAddTask = useCallback(() => {
    router.push('/(main)/add-task');
  }, []);

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  }, [logout]);

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.userName}>{displayName} 👋</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.gray600} />
          </TouchableOpacity>
        </View>

        {/* Network Status */}
        {!isConnected && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color={COLORS.warning} />
            <Text style={styles.offlineText}>You're offline. Changes will sync when connected.</Text>
          </View>
        )}

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: COLORS.primary }]}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: COLORS.success }]}>{completedCount}</Text>
            <Text style={styles.statLabel}>Done</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {['all', 'pending', 'completed'].map((filterOption) => (
            <TouchableOpacity
              key={filterOption}
              onPress={() => setFilter(filterOption)}
              style={[
                styles.filterTab,
                filter === filterOption && styles.filterTabActive,
              ]}
            >
              <Text
                style={[
                  styles.filterTabText,
                  filter === filterOption && styles.filterTabTextActive,
                ]}
              >
                {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Task List */}
      <View style={styles.listContainer}>
        {isLoading && tasks.length === 0 ? (
          <LoadingSpinner message="Loading your tasks..." />
        ) : (
          <TaskList
            tasks={filteredTasks}
            onToggleTask={handleToggleTask}
            onPressTask={handlePressTask}
            onDeleteTask={handleDeleteTask}
            isLoading={isLoading}
            onRefresh={refreshTasks}
          />
        )}
      </View>

      {/* FAB - Add Task */}
      <TouchableOpacity
        onPress={handleAddTask}
        style={styles.fab}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.spacing.lg,
    paddingTop: SIZES.spacing.md,
    paddingBottom: SIZES.spacing.lg,
    borderBottomLeftRadius: SIZES.radius.xl,
    borderBottomRightRadius: SIZES.radius.xl,
    ...SHADOWS.small,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.spacing.md,
  },
  greeting: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  logoutButton: {
    padding: SIZES.spacing.sm,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '20',
    paddingHorizontal: SIZES.spacing.md,
    paddingVertical: SIZES.spacing.sm,
    borderRadius: SIZES.radius.md,
    marginBottom: SIZES.spacing.md,
  },
  offlineText: {
    fontSize: SIZES.xs,
    color: COLORS.warning,
    marginLeft: SIZES.spacing.xs,
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.gray50,
    borderRadius: SIZES.radius.lg,
    paddingVertical: SIZES.spacing.md,
    marginBottom: SIZES.spacing.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.gray200,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray100,
    borderRadius: SIZES.radius.md,
    padding: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SIZES.spacing.sm,
    alignItems: 'center',
    borderRadius: SIZES.radius.sm,
  },
  filterTabActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.small,
  },
  filterTabText: {
    fontSize: SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  filterTabTextActive: {
    color: COLORS.primary,
  },
  listContainer: {
    flex: 1,
    marginTop: SIZES.spacing.sm,
  },
  fab: {
    position: 'absolute',
    bottom: SIZES.spacing.xl,
    right: SIZES.spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.large,
  },
});
