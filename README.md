# TaskFlow - React Native Task Management App

A production-ready task management mobile application built with React Native (Expo), Firebase Authentication, Firestore, and offline support. Perfect for demonstrating real-world mobile development skills.

![React Native](https://img.shields.io/badge/React%20Native-0.81-blue)
![Expo](https://img.shields.io/badge/Expo-54-black)
![Firebase](https://img.shields.io/badge/Firebase-12-orange)

## Features

### Authentication
- ✅ User registration with email/password
- ✅ User login/logout
- ✅ Persistent sessions (stay logged in)
- ✅ Form validation with error messages

### Task Management (CRUD)
- ✅ Create tasks with title and description
- ✅ View list of tasks (user-specific)
- ✅ Update task details
- ✅ Mark tasks as complete/incomplete
- ✅ Delete tasks with confirmation
- ✅ Real-time sync across devices

### Offline Support
- ✅ Tasks available offline
- ✅ Optimistic UI updates
- ✅ Changes sync when internet is restored
- ✅ Local storage fallback using AsyncStorage
- ✅ Visual indicator for pending sync

### UI/UX
- ✅ Clean, minimal, modern design
- ✅ Loading indicators
- ✅ Empty states
- ✅ Error handling messages
- ✅ Pull-to-refresh
- ✅ Task filtering (All/Pending/Completed)
- ✅ Offline status banner

## Tech Stack

- **Framework:** React Native with Expo (SDK 54)
- **Navigation:** Expo Router (file-based routing)
- **Backend:** Firebase (Auth + Firestore)
- **State Management:** React Context + useReducer
- **Offline Storage:** AsyncStorage
- **Network Detection:** @react-native-community/netinfo
- **UI:** Custom components with Ionicons

## Screenshots

<p align="center">
  <img src="assets/screenshots/login.jpeg" width="200" alt="Login Screen" />
  <img src="assets/screenshots/register.jpeg" width="200" alt="Register Screen" />
  <img src="assets/screenshots/task-list.jpeg" width="200" alt="Task List" />
</p>
<p align="center">
  <img src="assets/screenshots/add-task.jpeg" width="200" alt="Add Task" />
  <img src="assets/screenshots/edit-task.jpeg" width="200" alt="Edit Task" />
  <img src="assets/screenshots/empty-state.jpeg" width="200" alt="Empty State" />
</p>

## Project Structure

```
my-todo-app/
├── app/                        # Expo Router screens
│   ├── (auth)/                 # Auth screens (login, register)
│   ├── (main)/                 # Main app screens (tasks)
│   ├── _layout.js              # Root layout
│   └── index.js                # Entry redirect
├── components/
│   ├── common/                 # Reusable UI components
│   └── tasks/                  # Task-specific components
├── config/
│   └── firebase.js             # Firebase configuration
├── constants/
│   └── theme.js                # Colors, fonts, sizes
├── context/
│   ├── AuthContext.js          # Authentication state
│   └── TasksContext.js         # Tasks state with offline sync
├── hooks/
│   └── useNetworkStatus.js     # Network connectivity hook
├── services/
│   ├── authService.js          # Firebase Auth operations
│   ├── taskService.js          # Firestore CRUD operations
│   └── storageService.js       # AsyncStorage operations
└── utils/
    └── helpers.js              # Utility functions
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase account
- Expo Go app on your phone (for testing)

### 1. Clone and Install

```bash
cd my-todo-app
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Email/Password** authentication:
   - Authentication → Sign-in method → Email/Password → Enable
4. Create **Firestore Database**:
   - Firestore Database → Create database → Start in test mode
5. Get your Firebase config:
   - Project Settings → General → Your apps → Web app
   - Copy the config object

### 3. Configure Firebase

Open `config/firebase.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Set Firestore Security Rules

In Firebase Console → Firestore → Rules, set:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own tasks
    match /users/{userId}/tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 5. Run the App

```bash
# Start Expo development server
npm start

# Or run on specific platform
npm run android
npm run ios
npm run web
```

Scan the QR code with Expo Go app to run on your device.

## App Flow

```
┌─────────────────────────────────────────────────────────┐
│                      App Launch                          │
└─────────────────────────┬───────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  Check Auth State                        │
│                  (Firebase listener)                     │
└─────────────────────────┬───────────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            │                           │
            ▼                           ▼
┌───────────────────┐       ┌───────────────────────────┐
│   Not Logged In   │       │       Logged In           │
│                   │       │                           │
│   ┌───────────┐   │       │   ┌───────────────────┐   │
│   │   Login   │   │       │   │    Task List      │   │
│   └───────────┘   │       │   │  (Home Screen)    │   │
│         ↕         │       │   └───────────────────┘   │
│   ┌───────────┐   │       │           │               │
│   │ Register  │   │       │     ┌─────┴─────┐         │
│   └───────────┘   │       │     ▼           ▼         │
│                   │       │ ┌───────┐  ┌─────────┐    │
└───────────────────┘       │ │Add    │  │Edit     │    │
                            │ │Task   │  │Task     │    │
                            │ └───────┘  └─────────┘    │
                            └───────────────────────────┘
```

## Firestore Data Model

```
/users/{userId}/tasks/{taskId}
{
  title: string,           // Task title (required)
  description: string,     // Task description (optional)
  completed: boolean,      // Completion status
  createdAt: timestamp,    // Creation date
  updatedAt: timestamp     // Last update date
}
```

## Offline Sync Strategy

1. **Read:** Load from local cache first, then sync with Firestore
2. **Write:** Update UI optimistically → Save to cache → Sync to Firestore (or queue if offline)
3. **Reconnect:** Process queued operations when connectivity returns

## Customization

### Theme Colors

Edit `constants/theme.js` to customize:

```javascript
export const COLORS = {
  primary: '#4F46E5',     // Main brand color
  secondary: '#10B981',   // Success/secondary actions
  error: '#EF4444',       // Error states
  // ... more colors
};
```

### App Name & Icons

Update `app.json`:

```json
{
  "expo": {
    "name": "Your App Name",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash-icon.png"
    }
  }
}
```

## Building for Production

### Expo Application Services (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

---

Built with ❤️ for the Upwork portfolio
