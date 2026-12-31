import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAvsUt3a76iuv-c5CydH4B2_VV9GKnL39g",
  authDomain: "firebaseapp.com",
  projectId: "uberedgeai",
  storageBucket: "uberedgeai.firebasestorage.app",
  messagingSenderId: "697075018959",
  appId: "1:697075018959:web:eb2584552da46d79cc9bba",
};

export const firebaseApp = firebase.apps.length
  ? firebase.app()
  : firebase.initializeApp(firebaseConfig);

// Compat instances (supports firestoreDb.collection(...) in DriverRepository)
export const firebaseAuth = firebase.auth();
export const firestoreDb = firebase.firestore();

// Modular instances (supports modular doc(db, ...) in UserRepository)
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

// Re-export all modular Firestore & Auth functions so imports from
// '@react-native-firebase/firestore' and '@react-native-firebase/auth' work seamlessly
export * from 'firebase/firestore';
export * from 'firebase/auth';

export const getApp = () => firebaseApp;

const firestoreCompat = () => firestoreDb;
firestoreCompat.FieldValue = firebase.firestore.FieldValue;
firestoreCompat.Timestamp = firebase.firestore.Timestamp;

export default firestoreCompat;

/*{import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAvsUt3a76iuv-c5CydH4B2_VV9GKnL39g",
  authDomain: "firebaseapp.com",
  projectId: "uberedgeai",
  storageBucket: "uberedgeai.firebasestorage.app",
  messagingSenderId: "697075018959",
  appId: "1:697075018959:web:eb2584552da46d79cc9bba",
};

export const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(firebaseApp);
export const firestoreDb = getFirestore(firebaseApp);

// Aliases in case other files import auth / db
export const auth = firebaseAuth;
export const db = firestoreDb;
)*/