import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import * as taskService from '../services/taskService';
import * as storageService from '../services/storageService';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { generateLocalId } from '../utils/helpers';

// Create contexts
const TasksContext = createContext(null);
const TasksDispatchContext = createContext(null);

// Action types
const ACTIONS = {
  SET_TASKS: 'SET_TASKS',
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK: 'UPDATE_TASK',
  DELETE_TASK: 'DELETE_TASK',
  TOGGLE_TASK: 'TOGGLE_TASK',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Initial state
const initialState = {
  tasks: [],
  isLoading: true,
  error: null,
};

// Reducer function
function tasksReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_TASKS:
      return {
        ...state,
        tasks: action.tasks,
        isLoading: false,
        error: null,
      };
      
    case ACTIONS.ADD_TASK:
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        error: null,
      };
      
    case ACTIONS.UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.task.id ? { ...task, ...action.task } : task
        ),
        error: null,
      };
      
    case ACTIONS.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.taskId),
        error: null,
      };
      
    case ACTIONS.TOGGLE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? { ...task, completed: !task.completed, updatedAt: new Date() }
            : task
        ),
        error: null,
      };
      
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.isLoading,
      };
      
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.error,
        isLoading: false,
      };
      
    case ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
      
    default:
      return state;
  }
}

/**
 * Tasks Provider Component
 * Manages tasks state with offline support
 */
export function TasksProvider({ children }) {
  const [state, dispatch] = useReducer(tasksReducer, initialState);
  const { user, isAuthenticated } = useAuth();
  const { isConnected } = useNetworkStatus();
  
  // Track sync state and previous connection status
  const isSyncingRef = useRef(false);
  const wasConnectedRef = useRef(isConnected);
  const unsubscribeRef = useRef(() => {});
  const syncedLocalIdsRef = useRef(new Set()); // Track local IDs that have been synced

  // Helper function to merge local offline tasks with server tasks
  const mergeTasksWithLocal = (serverTasks, localTasks) => {
    // Get local tasks that are:
    // 1. Have _isLocal flag
    // 2. Not already on server (by ID match)
    // 3. NOT in the synced local IDs set (meaning they haven't been synced yet)
    const localOnlyTasks = localTasks.filter(
      (localTask) => 
        localTask._isLocal && 
        !serverTasks.some((st) => st.id === localTask.id) &&
        !syncedLocalIdsRef.current.has(localTask.id)
    );
    
    // Merge: server tasks + local-only tasks (not yet synced)
    return [...localOnlyTasks, ...serverTasks];
  };

  // Process sync queue - returns true if successful
  const processSyncQueue = async () => {
    if (isSyncingRef.current) return false;
    
    try {
      isSyncingRef.current = true;
      
      // IMPORTANT: Unsubscribe from Firestore while syncing to prevent race conditions
      unsubscribeRef.current();
      unsubscribeRef.current = () => {};
      
      const pendingActions = await storageService.getPendingSync();
      
      if (pendingActions.length === 0) {
        return true;
      }

      console.log(`Processing ${pendingActions.length} pending sync actions...`);
      
      for (const action of pendingActions) {
        try {
          // If this is an ADD action, track the localId BEFORE syncing
          // so merge function knows to exclude it
          if (action.type === 'ADD' && action.localId) {
            syncedLocalIdsRef.current.add(action.localId);
          }
          
          await taskService.syncAction(action);
          await storageService.removeSyncAction(action.id);
          
          // Remove the local task from state
          if (action.type === 'ADD' && action.localId) {
            dispatch({ type: ACTIONS.DELETE_TASK, taskId: action.localId });
          }
        } catch (error) {
          console.error('Error syncing action:', action, error);
          // Remove from synced set if sync failed so it can be retried
          if (action.type === 'ADD' && action.localId) {
            syncedLocalIdsRef.current.delete(action.localId);
          }
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error processing sync queue:', error);
      return false;
    } finally {
      isSyncingRef.current = false;
    }
  };

  // Subscribe to Firestore updates
  const subscribeToFirestore = (currentLocalTasks = []) => {
    unsubscribeRef.current();
    
    unsubscribeRef.current = taskService.subscribeToTasks(
      (serverTasks) => {
        // Merge server tasks with any remaining local tasks (excluding synced ones)
        const mergedTasks = mergeTasksWithLocal(serverTasks, currentLocalTasks);
        dispatch({ type: ACTIONS.SET_TASKS, tasks: mergedTasks });
        // Update cache with merged data
        storageService.saveTasks(mergedTasks);
        
        // Clear synced local IDs after successful merge - they're now on the server
        syncedLocalIdsRef.current.clear();
      },
      (error) => {
        dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
      }
    );
  };

  // Main initialization effect
  useEffect(() => {
    const initializeTasks = async () => {
      if (!isAuthenticated) {
        dispatch({ type: ACTIONS.SET_TASKS, tasks: [] });
        unsubscribeRef.current();
        return;
      }

      // Load from cache first for instant display
      let cachedTasks = [];
      try {
        cachedTasks = await storageService.getTasks();
        if (cachedTasks.length > 0) {
          dispatch({ type: ACTIONS.SET_TASKS, tasks: cachedTasks });
        }
      } catch (error) {
        console.error('Error loading cached tasks:', error);
      }

      if (isConnected) {
        // Process sync queue FIRST before subscribing to Firestore
        await processSyncQueue();
        // Then subscribe to Firestore (will merge with any remaining local tasks)
        subscribeToFirestore(cachedTasks);
      } else {
        dispatch({ type: ACTIONS.SET_LOADING, isLoading: false });
      }
    };

    initializeTasks();

    return () => unsubscribeRef.current();
  }, [isAuthenticated]);

  // Handle reconnection - process sync queue before Firestore overwrites
  useEffect(() => {
    const handleReconnection = async () => {
      // Only run when transitioning from offline to online
      if (isConnected && !wasConnectedRef.current && isAuthenticated) {
        console.log('Reconnected - processing sync queue before subscribing...');
        
        // Get current local tasks before sync (for any that might not be in queue)
        const currentLocalTasks = state.tasks.filter(t => t._isLocal);
        
        // Process sync queue first (this unsubscribes from Firestore)
        await processSyncQueue();
        
        // Now resubscribe to Firestore
        // Pass remaining local tasks that weren't synced (if any failed)
        const remainingLocalTasks = state.tasks.filter(
          t => t._isLocal && !syncedLocalIdsRef.current.has(t.id)
        );
        subscribeToFirestore(remainingLocalTasks);
      }
      
      wasConnectedRef.current = isConnected;
    };

    handleReconnection();
  }, [isConnected, isAuthenticated]);

  // Task actions
  const addTask = useCallback(async (taskData) => {
    const localTask = {
      id: generateLocalId(),
      title: taskData.title,
      description: taskData.description || '',
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      _isLocal: true,
    };

    // Optimistic update
    dispatch({ type: ACTIONS.ADD_TASK, task: localTask });

    // Update cache immediately with the local task
    try {
      const cachedTasks = await storageService.getTasks();
      await storageService.saveTasks([localTask, ...cachedTasks]);
    } catch (error) {
      console.error('Error saving to cache:', error);
    }

    try {
      if (isConnected) {
        // Online: Add to Firestore
        const serverTask = await taskService.addTask(taskData);
        // Remove local task and add server task
        dispatch({ type: ACTIONS.DELETE_TASK, taskId: localTask.id });
        dispatch({ type: ACTIONS.ADD_TASK, task: { ...serverTask, _isLocal: false } });
        
        // Update cache with server task (replace local)
        const currentCache = await storageService.getTasks();
        const updatedCache = currentCache
          .filter((t) => t.id !== localTask.id)
          .concat([serverTask]);
        await storageService.saveTasks(updatedCache);
      } else {
        // Offline: Queue for later sync
        await storageService.queueForSync({
          type: 'ADD',
          data: taskData,
          localId: localTask.id,
        });
      }

      return { success: true };
    } catch (error) {
      // Rollback on error
      dispatch({ type: ACTIONS.DELETE_TASK, taskId: localTask.id });
      
      // Remove from cache too
      const cachedTasks = await storageService.getTasks();
      await storageService.saveTasks(cachedTasks.filter((t) => t.id !== localTask.id));
      
      dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
      return { success: false, error: error.message };
    }
  }, [isConnected]);

  const updateTask = useCallback(async (taskId, updates) => {
    // Store original for rollback
    const originalTask = state.tasks.find((t) => t.id === taskId);
    
    // Optimistic update
    dispatch({ type: ACTIONS.UPDATE_TASK, task: { id: taskId, ...updates } });

    try {
      if (isConnected) {
        await taskService.updateTask(taskId, updates);
      } else {
        await storageService.queueForSync({
          type: 'UPDATE',
          taskId,
          data: updates,
        });
      }

      // Update cache
      const cachedTasks = await storageService.getTasks();
      const updatedCache = cachedTasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      );
      await storageService.saveTasks(updatedCache);

      return { success: true };
    } catch (error) {
      // Rollback
      if (originalTask) {
        dispatch({ type: ACTIONS.UPDATE_TASK, task: originalTask });
      }
      dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
      return { success: false, error: error.message };
    }
  }, [isConnected, state.tasks]);

  const toggleTask = useCallback(async (taskId) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return { success: false, error: 'Task not found' };

    const newCompleted = !task.completed;
    
    // Optimistic update
    dispatch({ type: ACTIONS.TOGGLE_TASK, taskId });

    try {
      if (isConnected) {
        await taskService.toggleTaskComplete(taskId, newCompleted);
      } else {
        await storageService.queueForSync({
          type: 'TOGGLE',
          taskId,
          completed: newCompleted,
        });
      }

      // Update cache
      const cachedTasks = await storageService.getTasks();
      const updatedCache = cachedTasks.map((t) =>
        t.id === taskId ? { ...t, completed: newCompleted } : t
      );
      await storageService.saveTasks(updatedCache);

      return { success: true };
    } catch (error) {
      // Rollback
      dispatch({ type: ACTIONS.TOGGLE_TASK, taskId });
      dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
      return { success: false, error: error.message };
    }
  }, [isConnected, state.tasks]);

  const deleteTask = useCallback(async (taskId) => {
    const deletedTask = state.tasks.find((t) => t.id === taskId);
    
    // Optimistic update
    dispatch({ type: ACTIONS.DELETE_TASK, taskId });

    try {
      if (isConnected) {
        await taskService.deleteTask(taskId);
      } else {
        await storageService.queueForSync({
          type: 'DELETE',
          taskId,
        });
      }

      // Update cache
      const cachedTasks = await storageService.getTasks();
      const updatedCache = cachedTasks.filter((t) => t.id !== taskId);
      await storageService.saveTasks(updatedCache);

      return { success: true };
    } catch (error) {
      // Rollback
      if (deletedTask) {
        dispatch({ type: ACTIONS.ADD_TASK, task: deletedTask });
      }
      dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
      return { success: false, error: error.message };
    }
  }, [isConnected, state.tasks]);

  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  const refreshTasks = useCallback(async () => {
    if (!isConnected || !isAuthenticated) return;
    
    dispatch({ type: ACTIONS.SET_LOADING, isLoading: true });
    
    try {
      const tasks = await taskService.fetchTasks();
      dispatch({ type: ACTIONS.SET_TASKS, tasks });
      await storageService.saveTasks(tasks);
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, error: error.message });
    }
  }, [isConnected, isAuthenticated]);

  const contextValue = {
    ...state,
    // Computed values
    completedCount: state.tasks.filter((t) => t.completed).length,
    pendingCount: state.tasks.filter((t) => !t.completed).length,
    totalCount: state.tasks.length,
  };

  const dispatchValue = {
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearError,
    refreshTasks,
  };

  return (
    <TasksContext.Provider value={contextValue}>
      <TasksDispatchContext.Provider value={dispatchValue}>
        {children}
      </TasksDispatchContext.Provider>
    </TasksContext.Provider>
  );
}

/**
 * Custom hook to access tasks state
 */
export function useTasks() {
  const context = useContext(TasksContext);
  
  if (!context) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  
  return context;
}

/**
 * Custom hook to access task actions
 */
export function useTasksDispatch() {
  const context = useContext(TasksDispatchContext);
  
  if (!context) {
    throw new Error('useTasksDispatch must be used within a TasksProvider');
  }
  
  return context;
}

export default TasksContext;
