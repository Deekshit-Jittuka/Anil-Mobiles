import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { auth } from './config';

/**
 * Owner login. There is intentionally no public sign-up flow anywhere in
 * this app — the owner account is created once, manually, in the Firebase
 * console (see README "Creating the owner account"). This keeps the
 * authentication surface small and avoids anyone self-registering as an
 * "owner".
 */
export async function ownerLogin(email, password) {
  await setPersistence(auth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export function ownerLogout() {
  return signOut(auth);
}

/**
 * Subscribe to auth state. Returns an unsubscribe function.
 */
export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Translates raw Firebase Auth error codes into friendly, non-technical
 * messages so we never show a normal user a stack trace or internal code.
 */
export function friendlyAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return 'Could not sign in right now. Please try again in a moment.';
  }
}