import React from 'react';
import { FlatList, StyleSheet, RefreshControl, View } from 'react-native';
import TaskItem from './TaskItem';
import EmptyState from './EmptyState';
import { COLORS, SIZES } from '../../constants/theme';

/**
 * Task List Component
 * @param {Array} tasks - Array of task objects
 * @param {function} onToggleTask - Toggle completion handler
 * @param {function} onPressTask - Press task handler
 * @param {function} onDeleteTask - Delete task handler
 * @param {boolean} isLoading - Loading state
 * @param {function} onRefresh - Pull to refresh handler
 */
export default function TaskList({
  tasks,
  onToggleTask,
  onPressTask,
  onDeleteTask,
  isLoading,
  onRefresh,
}) {
  const renderItem = ({ item }) => (
    <TaskItem
      task={item}
      onToggle={() => onToggleTask(item.id)}
      onPress={() => onPressTask(item)}
      onDelete={() => onDeleteTask(item.id)}
    />
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    return <EmptyState />;
  };

  return (
    <FlatList
      data={tasks}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.container,
        tasks.length === 0 && styles.emptyContainer,
      ]}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={onRefresh}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.spacing.md,
    paddingVertical: SIZES.spacing.sm,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: 4,
  },
});
