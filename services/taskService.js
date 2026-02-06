import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDocs,
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';

/**
 * Get reference to user's tasks collection
 * @returns {CollectionReference} Firestore collection reference
 */
const getTasksRef = () => {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');
  return collection(db, 'users', userId, 'tasks');
};

/**
 * Subscribe to real-time task updates
 * @param {Function} callback - Callback receiving tasks array
 * @param {Function} errorCallback - Callback for errors
 * @returns {Function} Unsubscribe function
 */
export const subscribeToTasks = (callback, errorCallback) => {
  try {
    const q = query(getTasksRef(), orderBy('createdAt', 'desc'));
    
    return onSnapshot(
      q,
      (snapshot) => {
        const tasks = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Convert Firestore timestamps to JS dates
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
        }));
        callback(tasks);
      },
      (error) => {
        console.error('Error subscribing to tasks:', error);
        if (errorCallback) errorCallback(error);
      }
    );
  } catch (error) {
    console.error('Error setting up task subscription:', error);
    if (errorCallback) errorCallback(error);
    return () => {};
  }
};

/**
 * Fetch all tasks once (for offline sync)
 * @returns {Promise<Array>} Array of tasks
 */
export const fetchTasks = async () => {
  const q = query(getTasksRef(), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.() || new Date(),
    updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
  }));
};

/**
 * Add a new task
 * @param {Object} taskData - Task data (title, description)
 * @returns {Promise<Object>} Created task with ID
 */
export const addTask = async (taskData) => {
  const docRef = await addDoc(getTasksRef(), {
    title: taskData.title,
    description: taskData.description || '',
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  
  return {
    id: docRef.id,
    ...taskData,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

/**
 * Update an existing task
 * @param {string} taskId - Task ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<void>}
 */
export const updateTask = async (taskId, updates) => {
  const taskRef = doc(getTasksRef(), taskId);
  await updateDoc(taskRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Toggle task completion status
 * @param {string} taskId - Task ID
 * @param {boolean} completed - New completion status
 * @returns {Promise<void>}
 */
export const toggleTaskComplete = async (taskId, completed) => {
  const taskRef = doc(getTasksRef(), taskId);
  await updateDoc(taskRef, {
    completed,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Delete a task
 * @param {string} taskId - Task ID
 * @returns {Promise<void>}
 */
export const deleteTask = async (taskId) => {
  const taskRef = doc(getTasksRef(), taskId);
  await deleteDoc(taskRef);
};

/**
 * Sync a single action (for offline queue processing)
 * @param {Object} action - Action object with type and data
 * @returns {Promise<void>}
 */
export const syncAction = async (action) => {
  switch (action.type) {
    case 'ADD':
      await addTask(action.data);
      break;
    case 'UPDATE':
      await updateTask(action.taskId, action.data);
      break;
    case 'DELETE':
      await deleteTask(action.taskId);
      break;
    case 'TOGGLE':
      await toggleTaskComplete(action.taskId, action.completed);
      break;
    default:
      console.warn('Unknown sync action type:', action.type);
  }
};

export default {
  subscribeToTasks,
  fetchTasks,
  addTask,
  updateTask,
  toggleTaskComplete,
  deleteTask,
  syncAction,
};
