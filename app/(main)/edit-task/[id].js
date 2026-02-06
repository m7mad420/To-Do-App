import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks, useTasksDispatch } from '../../../context/TasksContext';
import { Button, Input, LoadingSpinner } from '../../../components/common';
import { COLORS, SIZES } from '../../../constants/theme';
import { formatDate } from '../../../utils/helpers';

/**
 * Edit Task Screen
 */
export default function EditTaskScreen() {
  const { id } = useLocalSearchParams();
  const { tasks } = useTasks();
  const { updateTask, deleteTask } = useTasksDispatch();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Find the task
  const task = tasks.find((t) => t.id === id);

  // Initialize form with task data
  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
    }
  }, [task]);

  // If task not found, show error
  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.gray300} />
          <Text style={styles.notFoundText}>Task not found</Text>
          <Button
            title="Go Back"
            onPress={() => router.back()}
            variant="outline"
            style={styles.notFoundButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  const validate = () => {
    const newErrors = {};
    
    if (!title.trim()) {
      newErrors.title = 'Task title is required';
    } else if (title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }
    
    if (description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasChanges = title !== task.title || description !== (task.description || '');

  const handleSubmit = async () => {
    if (!validate()) return;
    
    if (!hasChanges) {
      router.back();
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await updateTask(id, {
        title: title.trim(),
        description: description.trim(),
      });
      
      if (result.success) {
        router.back();
      } else {
        Alert.alert('Error', result.error || 'Failed to update task');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteTask(id);
            if (result.success) {
              router.back();
            } else {
              Alert.alert('Error', result.error || 'Failed to delete task');
            }
          },
        },
      ]
    );
  };

  const handleClose = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Task</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={22} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Task Meta */}
          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.metaText}>Created {formatDate(task.createdAt)}</Text>
            </View>
            <View style={[styles.statusBadge, task.completed && styles.statusBadgeCompleted]}>
              <Text style={[styles.statusText, task.completed && styles.statusTextCompleted]}>
                {task.completed ? 'Completed' : 'Pending'}
              </Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Task Title"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
              placeholder="What do you need to do?"
              maxLength={100}
              error={errors.title}
            />

            <Input
              label="Description (optional)"
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              placeholder="Add some details about this task..."
              multiline
              numberOfLines={4}
              maxLength={500}
              error={errors.description}
            />

            <Text style={styles.charCount}>
              {description.length}/500 characters
            </Text>
          </View>

          {/* Submit Button */}
          <View style={styles.buttonContainer}>
            <Button
              title="Save Changes"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting || !title.trim()}
              icon={<Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.spacing.md,
    paddingVertical: SIZES.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  closeButton: {
    padding: SIZES.spacing.xs,
  },
  headerTitle: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  deleteButton: {
    padding: SIZES.spacing.xs,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SIZES.spacing.lg,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginLeft: SIZES.spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: SIZES.spacing.sm,
    paddingVertical: SIZES.spacing.xs,
    backgroundColor: COLORS.primary + '20',
    borderRadius: SIZES.radius.sm,
  },
  statusBadgeCompleted: {
    backgroundColor: COLORS.success + '20',
  },
  statusText: {
    fontSize: SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
  statusTextCompleted: {
    color: COLORS.success,
  },
  form: {
    flex: 1,
  },
  charCount: {
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'right',
    marginTop: -SIZES.spacing.sm,
    marginBottom: SIZES.spacing.md,
  },
  buttonContainer: {
    marginTop: SIZES.spacing.lg,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.spacing.xl,
  },
  notFoundText: {
    fontSize: SIZES.lg,
    color: COLORS.textSecondary,
    marginTop: SIZES.spacing.md,
    marginBottom: SIZES.spacing.lg,
  },
  notFoundButton: {
    minWidth: 150,
  },
});
