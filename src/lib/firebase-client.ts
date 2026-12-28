"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, inMemoryPersistence, setPersistence, type Auth } from "firebase/auth";

// Public web settings for the brindavan-portal-login Firebase project (these are not secrets).
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCKLRG2tKcc9USIbvlHG4-xApXLOvE75MY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "brindavan-portal-login.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "brindavan-portal-login",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:105209889525:web:9fd405849b582bc78ffbbc",
};

let ready: Promise<Auth> | null = null;

/** Firebase Auth that keeps nothing in the browser: the server's httpOnly session cookie is the only sign-in record. */
export function portalAuth(): Promise<Auth> {
  if (!ready) {
    const auth = getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig));
    ready = setPersistence(auth, inMemoryPersistence).then(() => auth);
  }
  return ready;
}

/** Short readable reason for a Firebase error, e.g. "popup-blocked". */
export function authErrorCode(error: unknown): string | null {
  const code = (error as { code?: string })?.code;
  return typeof code === "string" && code.startsWith("auth/") ? code.slice(5) : null;
}
