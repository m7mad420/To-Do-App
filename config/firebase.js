import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
// Replace these with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyCCcHIqr0zW-7F50ovXRcAva01ikhssmVQ",
  authDomain: "to-do-app-2b44c.firebaseapp.com",
  projectId: "to-do-app-2b44c",
  storageBucket: "to-do-app-2b44c.firebasestorage.app",
  messagingSenderId: "602842848986",
  appId: "1:602842848986:web:3e457484884e4e0fac0fe3",
  measurementId: "G-Q8NCCNPP26"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with persistence (keeps users logged in)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
export const db = getFirestore(app);

export default app;
