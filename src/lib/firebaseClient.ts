import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import { firebaseConfig, recaptchaSiteKey } from "./firebase";

export const app = initializeApp(firebaseConfig);

if (recaptchaSiteKey) {
  if (import.meta.env.DEV) {
    // localhost must never be allowed in reCAPTCHA, so local runs use a registered debug token.
    (self as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string | boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
      (import.meta.env.VITE_APPCHECK_DEBUG_TOKEN as string | undefined) || true;
  }
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export type CloudUser = {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
};

/** Each part is stored as JSON text so Firestore's value rules never reject it. */
export type UserDoc = {
  progress: string;
  aiReviews: string;
  examAttempts: string;
  updatedAt: number;
};

export function watchUser(callback: (user: CloudUser | null) => void): () => void {
  return onAuthStateChanged(auth, (user) =>
    callback(
      user
        ? {
            uid: user.uid,
            name: user.displayName ?? user.email ?? "Learner",
            email: user.email ?? "",
            photoURL: user.photoURL,
          }
        : null
    )
  );
}

export async function signInWithGoogle(): Promise<void> {
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
    // Redirect sign-in is unreliable on github.io, so it is only a fallback.
    if (code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw err;
  }
}

export function signOutUser(): Promise<void> {
  return signOut(auth);
}

export async function readUserDoc(uid: string): Promise<UserDoc | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as UserDoc) : null;
}

export function writeUserDoc(uid: string, data: UserDoc): Promise<void> {
  return setDoc(doc(db, "users", uid), data);
}
