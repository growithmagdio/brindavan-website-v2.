"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, inMemoryPersistence, setPersistence } from "firebase/auth";

// Public web settings for the brindavan-portal-login Firebase project (these are not secrets).
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCKLRG2tKcc9USIbvlHG4-xApXLOvE75MY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "brindavan-portal-login.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "brindavan-portal-login",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:105209889525:web:9fd405849b582bc78ffbbc",
};

export function portalAuth() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  // The browser keeps nothing: the server's httpOnly session cookie is the only sign-in record.
  void setPersistence(auth, inMemoryPersistence);
  return auth;
}
