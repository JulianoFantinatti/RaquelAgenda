
// This file is used to centralize the access to environment variables.
// This makes it easier to manage and to ensure that all required variables are present.

const firebaseConfigValues = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY_HERE",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "YOUR_AUTH_DOMAIN_HERE.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID_HERE",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "YOUR_STORAGE_BUCKET_HERE.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID_HERE",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID_HERE",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "", // Optional, can be empty
};

const requiredFirebaseConfigKeys: (keyof Omit<typeof firebaseConfigValues, 'measurementId'>)[] = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

const placeholderKeysUsed: string[] = [];

requiredFirebaseConfigKeys.forEach(key => {
  if (firebaseConfigValues[key].startsWith("YOUR_") || firebaseConfigValues[key].startsWith("MISSING_")) {
    placeholderKeysUsed.push(`NEXT_PUBLIC_FIREBASE_${key.replace(/([A-Z])/g, '_$1').toUpperCase()}`);
  }
});

if (placeholderKeysUsed.length > 0) {
  const warningMessage = `Warning: Firebase configuration is using placeholder values for the following environment variables: ${placeholderKeysUsed.join(', ')}. Please update your .env.local file or environment variable setup with your actual Firebase project details for the app to function correctly. Firebase services may not work as expected.`;
  console.warn(warningMessage);
}

export const config = {
  firebase: firebaseConfigValues,
};
