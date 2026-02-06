import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { subscribeToAuthChanges, loginUser, registerUser, logoutUser } from '../services/authService';
import { clearAllData } from '../services/storageService';
import { getFirebaseErrorMessage } from '../utils/helpers';

// Create contexts
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 * Manages authentication state and provides auth methods to the app
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Initial auth check
  const [isAuthenticating, setIsAuthenticating] = useState(false); // Login/register in progress
  const [error, setError] = useState(null);
  
  // Track if we're expecting an auth state change (to avoid race conditions)
  const pendingAuthRef = useRef(false);

  // Subscribe to auth state changes on mount
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setIsLoading(false);
      
      // If we were waiting for auth to complete, clear the authenticating state
      if (pendingAuthRef.current) {
        pendingAuthRef.current = false;
        setIsAuthenticating(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  /**
   * Sign in with email and password
   */
  const login = async (email, password) => {
    setIsAuthenticating(true);
    setError(null);
    pendingAuthRef.current = true;
    
    try {
      await loginUser(email, password);
      // Don't setUser here - let onAuthStateChanged handle it
      return { success: true };
    } catch (err) {
      pendingAuthRef.current = false;
      setIsAuthenticating(false);
      const errorMessage = getFirebaseErrorMessage(err);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Register a new user
   */
  const register = async (email, password, displayName = '') => {
    setIsAuthenticating(true);
    setError(null);
    pendingAuthRef.current = true;
    
    try {
      await registerUser(email, password, displayName);
      // Don't setUser here - let onAuthStateChanged handle it
      return { success: true };
    } catch (err) {
      pendingAuthRef.current = false;
      setIsAuthenticating(false);
      const errorMessage = getFirebaseErrorMessage(err);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Sign out the current user
   */
  const logout = async () => {
    setError(null);
    pendingAuthRef.current = true;
    
    try {
      await logoutUser();
      await clearAllData(); // Clear local storage on logout
      // Don't setUser(null) here - let onAuthStateChanged handle it
      return { success: true };
    } catch (err) {
      pendingAuthRef.current = false;
      const errorMessage = getFirebaseErrorMessage(err);
      setError(errorMessage);
      // Force logout locally even on error
      setUser(null);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Clear any auth errors
   */
  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    isLoading: isLoading || isAuthenticating, // Combined for backward compatibility
    isInitializing: isLoading, // True only during initial auth check
    isAuthenticating, // True during login/register/logout
    isAuthenticated: !!user,
    error,
    login,
    register,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to use auth context
 * @returns {Object} Auth context value
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

export default AuthContext;
