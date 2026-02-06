import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';
import { formatRelativeTime } from '../../utils/helpers';

/**
 * Task Item Component
 * @param {Object} task - Task object
 * @param {function} onToggle - Toggle completion handler
 * @param {function} onPress - Press handler (navigate to edit)
 * @param {function} onDelete - Delete handler
 */
export default function TaskItem({ task, onToggle, onPress, onDelete }) {
  const { title, description, completed, createdAt, _isLocal } = task;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.container, completed && styles.containerCompleted]}
    >
      {/* Checkbox */}
      <TouchableOpacity
        onPress={onToggle}
        style={styles.checkbox}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <View style={[styles.checkboxInner, completed && styles.checkboxChecked]}>
          {completed && (
            <Ionicons name="checkmark" size={14} color={COLORS.white} />
          )}
        </View>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <Text
          style={[styles.title, completed && styles.titleCompleted]}
          numberOfLines={1}
        >
          {title}
        </Text>
        
        {description ? (
          <Text
            style={[styles.description, completed && styles.descriptionCompleted]}
            numberOfLines={2}
          >
            {description}
          </Text>
        ) : null}
        
        <View style={styles.meta}>
          <Text style={styles.timestamp}>
            {formatRelativeTime(createdAt)}
          </Text>
          {_isLocal && (
            <View style={styles.syncBadge}>
              <Ionicons name="cloud-upload-outline" size={12} color={COLORS.warning} />
              <Text style={styles.syncText}>Pending sync</Text>
            </View>
          )}
        </View>
      </View>

      {/* Delete Button */}
      <TouchableOpacity
        onPress={onDelete}
        style={styles.deleteButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.spacing.md,
    marginBottom: SIZES.spacing.sm,
    ...SHADOWS.small,
  },
  containerCompleted: {
    opacity: 0.7,
    backgroundColor: COLORS.gray50,
  },
  checkbox: {
    marginRight: SIZES.spacing.md,
    marginTop: 2,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: SIZES.radius.sm,
    borderWidth: 2,
    borderColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  content: {
    flex: 1,
    marginRight: SIZES.spacing.sm,
  },
  title: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  description: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  descriptionCompleted: {
    color: COLORS.textMuted,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SIZES.spacing.sm,
    paddingHorizontal: SIZES.spacing.xs,
    paddingVertical: 2,
    backgroundColor: COLORS.warning + '20',
    borderRadius: SIZES.radius.sm,
  },
  syncText: {
    fontSize: SIZES.xs,
    color: COLORS.warning,
    marginLeft: 4,
  },
  deleteButton: {
    padding: SIZES.spacing.xs,
  },
});
