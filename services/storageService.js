import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TASKS: '@taskflow_tasks',
  PENDING_SYNC: '@taskflow_pending_sync',
  USER_PREFERENCES: '@taskflow_preferences',
};

/**
 * Storage service for offline support
 * Handles local caching and sync queue management
 */

// ==================== TASKS CACHE ====================

/**
 * Save tasks to local storage
 * @param {Array} tasks - Array of tasks to cache
 */
export const saveTasks = async (tasks) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving tasks to storage:', error);
    throw error;
  }
};

/**
 * Get cached tasks from local storage
 * @returns {Promise<Array>} Array of cached tasks
 */
export const getTasks = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting tasks from storage:', error);
    return [];
  }
};

/**
 * Clear cached tasks
 */
export const clearTasks = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TASKS);
  } catch (error) {
    console.error('Error clearing tasks from storage:', error);
  }
};

// ==================== SYNC QUEUE ====================

/**
 * Add an action to the sync queue (for offline changes)
 * @param {Object} action - Action to queue { type, taskId, data, timestamp }
 */
export const queueForSync = async (action) => {
  try {
    const pending = await getPendingSync();
    const newAction = {
      ...action,
      id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };
    pending.push(newAction);
    await AsyncStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(pending));
    return newAction;
  } catch (error) {
    console.error('Error queuing action for sync:', error);
    throw error;
  }
};

/**
 * Get all pending sync actions
 * @returns {Promise<Array>} Array of pending actions
 */
export const getPendingSync = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_SYNC);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting pending sync:', error);
    return [];
  }
};

/**
 * Remove a specific action from the sync queue
 * @param {string} actionId - ID of action to remove
 */
export const removeSyncAction = async (actionId) => {
  try {
    const pending = await getPendingSync();
    const filtered = pending.filter((action) => action.id !== actionId);
    await AsyncStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing sync action:', error);
  }
};

/**
 * Clear all pending sync actions
 */
export const clearPendingSync = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.PENDING_SYNC);
  } catch (error) {
    console.error('Error clearing pending sync:', error);
  }
};

/**
 * Check if there are pending sync actions
 * @returns {Promise<boolean>}
 */
export const hasPendingSync = async () => {
  const pending = await getPendingSync();
  return pending.length > 0;
};

// ==================== USER PREFERENCES ====================

/**
 * Save user preferences
 * @param {Object} preferences - User preferences object
 */
export const savePreferences = async (preferences) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving preferences:', error);
  }
};

/**
 * Get user preferences
 * @returns {Promise<Object>} User preferences
 */
export const getPreferences = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting preferences:', error);
    return {};
  }
};

// ==================== UTILITY ====================

/**
 * Clear all app data from storage
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.TASKS,
      STORAGE_KEYS.PENDING_SYNC,
      STORAGE_KEYS.USER_PREFERENCES,
    ]);
  } catch (error) {
    console.error('Error clearing all data:', error);
  }
};

export default {
  saveTasks,
  getTasks,
  clearTasks,
  queueForSync,
  getPendingSync,
  removeSyncAction,
  clearPendingSync,
  hasPendingSync,
  savePreferences,
  getPreferences,
  clearAllData,
};
