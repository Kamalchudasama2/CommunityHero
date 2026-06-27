import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  User,
  signInWithPopup
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc
} from "firebase/firestore";
import { UserProfile } from "./types";

// Config parsed directly from firebase-applet-config.json for client-side use
const firebaseConfig = {
  apiKey: "AIzaSyByDFUYULUD3YcZFHJVT-56tMKMz3foruw",
  authDomain: "calcium-arch-p2t1j.firebaseapp.com",
  projectId: "calcium-arch-p2t1j",
  storageBucket: "calcium-arch-p2t1j.firebasestorage.app",
  messagingSenderId: "233886298374",
  appId: "1:233886298374:web:d076ddb35d9436d5efee87",
  firestoreDatabaseId: "ai-studio-26b66680-601f-4a7f-8efc-7875d131cd64"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

// Firestore Error Handlers and JSON Spec (As required by Firebase integration guide)
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Handles Firestore-specific errors, outputting detailed system information
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Detail: ', JSON.stringify(errInfo));
  throw error;
}

/**
 * Translates Firebase Authentication error codes into beautiful, actionable human messages.
 */
export function mapAuthError(err: any): string {
  if (!navigator.onLine) {
    return "You are currently offline. Please check your internet connection and try again.";
  }

  const code = err?.code || err?.message || "";

  switch (code) {
    // Email / Password Login
    case "auth/invalid-email":
      return "The email address is incorrectly formatted. Please double-check it.";
    case "auth/user-disabled":
      return "This citizen account has been deactivated. Please contact public municipal admin support.";
    case "auth/user-not-found":
      return "No account exists with this email. Please register an account first in the Sign Up tab.";
    case "auth/wrong-password":
      return "Incorrect password. If you forgot your password, please check with your workspace administrator.";
    case "auth/invalid-credential":
      return "Incorrect email or password. Please verify your credentials and try again.";

    // Sign Up / Registration
    case "auth/email-already-in-use":
      return "This email is already registered. Please go to the Sign In tab and log in instead.";
    case "auth/weak-password":
      return "Your password is too weak. It must be at least 6 characters long.";
    case "auth/operation-not-allowed":
      return "This authentication method is disabled. Please try standard Email/Password sign up.";

    // Popup errors (Google Sign-In)
    case "auth/popup-closed-by-user":
      return "The Google authentication window was closed before completing the login. Please try again.";
    case "auth/cancelled-popup-request":
      return "The sign-in popup request was cancelled or conflict occurred. Please retry.";
    case "auth/popup-blocked":
      return "The sign-in popup window was blocked by your browser's security filter. Please allow popups for this site.";
    case "auth/web-storage-unsupported":
      return "This browser blocks third-party storage or cookies, which prevents Google popup login from running inside an iframe. Please open this app in a new browser tab or enable cookies.";

    // Network / Firestore Security Rule Issues
    case "auth/network-request-failed":
      return "Network connection failed. Please check your router or local network and try again.";
    case "auth/internal-error":
      return "An internal authentication server error occurred. Please try again in a moment.";
    case "auth/too-many-requests":
      return "Too many failed login attempts have occurred. This account has been temporarily locked to prevent intrusion. Please wait and try again later.";

    default:
      // Check for Firestore permission issues or write failures
      if (typeof code === "string" && (code.includes("permission-denied") || code.includes("Permission denied") || code.includes("Missing or insufficient permissions"))) {
        return "Access denied: Missing or insufficient Firestore permissions to write your user profile document. Please try signing up again or contact administrator.";
      }
      return err?.message || "An unexpected error occurred during cloud synchronization. Please try again.";
  }
}

// Firestore Helpers

/**
 * Creates or updates user profile in Firestore
 */
export async function syncUserProfile(user: User, additionalData?: Partial<UserProfile>): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const existingData = userSnap.data() as UserProfile;
      if (additionalData) {
        const updated = { ...existingData, ...additionalData };
        await setDoc(userRef, updated, { merge: true });
        return updated;
      }
      return existingData;
    } else {
      const newProfile: UserProfile = {
        id: user.uid,
        name: user.displayName || additionalData?.name || "Citizen Hero",
        email: user.email || additionalData?.email || "",
        role: additionalData?.role || "citizen",
        points: additionalData?.points ?? 100, // starting gift
        reputation: additionalData?.reputation ?? 90,
        badges: additionalData?.badges || ["New recruit"],
        solvedCount: additionalData?.solvedCount ?? 0,
        reportedCount: additionalData?.reportedCount ?? 0,
      };
      await setDoc(userRef, newProfile);
      return newProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

/**
 * Fetches user profile from Firestore
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

/**
 * Initiates user authentication specifically asking for Google Docs and Google Drive scopes
 */
export async function getWorkspaceAccessToken(): Promise<string | null> {
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/documents");
  provider.addScope("https://www.googleapis.com/auth/drive.file");
  
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    return credential?.accessToken || null;
  } catch (error) {
    console.error("Workspace auth error:", error);
    throw error;
  }
}
