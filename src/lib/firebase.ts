import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getFunctions, Functions } from 'firebase/functions'; // Optional: if using Cloud Functions
import { config } from './config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let functions: Functions; // Optional

const firebaseConfig = config.firebase;

if (!getApps().length) {
  try {
    app = initializeApp(firebaseConfig);
  } catch (error) {
    console.error("Error initializing Firebase app:", error);
    // Fallback or rethrow, depending on desired behavior
    throw new Error("Could not initialize Firebase. Please check your configuration.");
  }
} else {
  app = getApp();
}

auth = getAuth(app);
db = getFirestore(app);
// functions = getFunctions(app); // Optional: Initialize if using Cloud Functions

export { app, auth, db, functions }; // Export 'functions' if used
