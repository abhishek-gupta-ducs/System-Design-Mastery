import type { CourseProgress } from "../types";
import { reloadProgress } from "../hooks/useProgress";
import { readStore, writeAllReviews, type ReviewReport } from "./aiReview";
import { readAllExamAttempts, writeAllExamAttempts, type ExamAttempt } from "./examAttempt";
import { isFirebaseConfigured } from "./firebase";
import type { CloudUser, UserDoc } from "./firebaseClient";
import { loadProgress, normalizeProgress, resetProgress, saveProgress } from "./progress";
import { mergeProgress } from "./progressTransfer";
import { onLocalChange, withoutNotify } from "./syncSignal";

type Client = typeof import("./firebaseClient");

export type SyncStatus = "saved" | "saving" | "error";

export type AuthState =
  | { status: "disabled" }
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: CloudUser; sync: SyncStatus };

type Snapshot = {
  progress: CourseProgress;
  aiReviews: Record<string, ReviewReport>;
  examAttempts: Record<string, ExamAttempt>;
};

/** Which account this browser's data belongs to, and whether it has unsent changes. */
type SyncMeta = { uid: string; updatedAt: number; dirty: boolean };

const META_KEY = "system-design-mastery-sync";
const PUSH_DELAY_MS = 1500;

let state: AuthState = { status: isFirebaseConfigured() ? "loading" : "disabled" };
let dataVersion = 0;
const authListeners = new Set<() => void>();
const dataListeners = new Set<() => void>();

let client: Client | null = null;
let currentUid: string | null = null;
let changeSeq = 0;
let pushTimer: number | undefined;
let pushing: Promise<void> | null = null;
let refreshing: Promise<void> | null = null;

function setState(next: AuthState) {
  state = next;
  authListeners.forEach((l) => l());
}

function setSync(sync: SyncStatus) {
  if (state.status === "signedIn" && state.sync !== sync) setState({ ...state, sync });
}

export function getAuthState(): AuthState {
  return state;
}

export function subscribeAuth(listener: () => void): () => void {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

/** Bumps when cloud data replaces this browser's data, so open pages re-read it. */
export function getDataVersion(): number {
  return dataVersion;
}

export function subscribeDataVersion(listener: () => void): () => void {
  dataListeners.add(listener);
  return () => dataListeners.delete(listener);
}

function readMeta(): SyncMeta | null {
  try {
    const meta = JSON.parse(localStorage.getItem(META_KEY) ?? "null") as SyncMeta | null;
    return meta && typeof meta.uid === "string" ? meta : null;
  } catch {
    return null;
  }
}

function writeMeta(meta: SyncMeta | null) {
  if (meta) localStorage.setItem(META_KEY, JSON.stringify(meta));
  else localStorage.removeItem(META_KEY);
}

function readLocal(): Snapshot {
  return { progress: loadProgress(), aiReviews: readStore(), examAttempts: readAllExamAttempts() };
}

function emptySnapshot(): Snapshot {
  return { progress: { version: 2, lessons: {}, moduleExams: {} }, aiReviews: {}, examAttempts: {} };
}

function applyLocal(snapshot: Snapshot) {
  withoutNotify(() => {
    saveProgress(snapshot.progress);
    writeAllReviews(snapshot.aiReviews);
    writeAllExamAttempts(snapshot.examAttempts);
  });
  reloadProgress();
  dataVersion += 1;
  dataListeners.forEach((l) => l());
}

function parseJson<T>(text: string | undefined, fallback: T): T {
  try {
    const value: unknown = JSON.parse(text ?? "");
    return value && typeof value === "object" ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

function fromDoc(data: UserDoc): Snapshot {
  return {
    progress: normalizeProgress(parseJson(data.progress, null)) ?? emptySnapshot().progress,
    aiReviews: parseJson(data.aiReviews, {}),
    examAttempts: parseJson(data.examAttempts, {}),
  };
}

function mergeSnapshots(local: Snapshot, cloud: Snapshot): Snapshot {
  const aiReviews = { ...cloud.aiReviews };
  for (const [id, report] of Object.entries(local.aiReviews)) {
    const theirs = aiReviews[id];
    if (!theirs || report.checkedAt > theirs.checkedAt) aiReviews[id] = report;
  }
  return {
    progress: mergeProgress(local.progress, cloud.progress),
    aiReviews,
    examAttempts: { ...cloud.examAttempts, ...local.examAttempts },
  };
}

async function push(): Promise<void> {
  if (!client || !currentUid) return;
  if (pushing) {
    await pushing;
    return push();
  }
  const uid = currentUid;
  const seq = changeSeq;
  const local = readLocal();
  const updatedAt = Date.now();
  setSync("saving");
  pushing = client
    .writeUserDoc(uid, {
      progress: JSON.stringify(local.progress),
      aiReviews: JSON.stringify(local.aiReviews),
      examAttempts: JSON.stringify(local.examAttempts),
      updatedAt,
    })
    .then(() => {
      if (currentUid !== uid) return;
      const dirty = changeSeq !== seq;
      writeMeta({ uid, updatedAt, dirty });
      if (dirty) schedulePush();
      else setSync("saved");
    })
    .catch((err: unknown) => {
      setSync("error");
      throw err;
    })
    .finally(() => {
      pushing = null;
    });
  return pushing;
}

function schedulePush() {
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => void push().catch(() => {}), PUSH_DELAY_MS);
}

/** Brings this browser and the account in line after sign-in or page load. */
async function link(uid: string) {
  if (!client) return;
  const meta = readMeta();
  let remote: UserDoc | null;
  try {
    remote = await client.readUserDoc(uid);
  } catch {
    setSync("error");
    return;
  }
  if (currentUid !== uid) return;

  if (meta?.uid === uid) {
    if (meta.dirty || !remote) await push().catch(() => {});
    else if (remote.updatedAt !== meta.updatedAt) {
      applyLocal(fromDoc(remote));
      writeMeta({ uid, updatedAt: remote.updatedAt, dirty: false });
    }
    setSync(readMeta()?.dirty ? "error" : "saved");
    return;
  }

  // Guest progress joins the account; data left by a different account is dropped.
  const local = meta ? emptySnapshot() : readLocal();
  applyLocal(remote ? mergeSnapshots(local, fromDoc(remote)) : local);
  writeMeta({ uid, updatedAt: 0, dirty: true });
  await push().catch(() => {});
}

async function refresh() {
  if (!client || !currentUid || refreshing) return;
  const uid = currentUid;
  refreshing = (async () => {
    const meta = readMeta();
    if (meta?.uid !== uid) return;
    if (meta.dirty) {
      await push().catch(() => {});
      return;
    }
    try {
      const remote = await client!.readUserDoc(uid);
      if (currentUid !== uid || readMeta()?.dirty) return;
      if (remote && remote.updatedAt !== meta.updatedAt) {
        applyLocal(fromDoc(remote));
        writeMeta({ uid, updatedAt: remote.updatedAt, dirty: false });
      }
      setSync("saved");
    } catch {
      setSync("error");
    }
  })().finally(() => {
    refreshing = null;
  });
  await refreshing;
}

function clearLocal() {
  window.clearTimeout(pushTimer);
  withoutNotify(() => {
    resetProgress();
    writeAllReviews({});
    writeAllExamAttempts({});
  });
  writeMeta(null);
  reloadProgress();
  dataVersion += 1;
  dataListeners.forEach((l) => l());
}

export async function startCloudSync(): Promise<void> {
  if (!isFirebaseConfigured() || client) return;
  try {
    client = await import("./firebaseClient");
  } catch {
    setState({ status: "signedOut" });
    return;
  }

  onLocalChange(() => {
    changeSeq += 1;
    const meta = readMeta();
    if (!currentUid || meta?.uid !== currentUid) return;
    if (!meta.dirty) writeMeta({ ...meta, dirty: true });
    setSync("saving");
    schedulePush();
  });

  client.watchUser((user) => {
    if (!user) {
      currentUid = null;
      // Signed out here or in another tab: this browser keeps no account data.
      if (readMeta()) clearLocal();
      setState({ status: "signedOut" });
      return;
    }
    currentUid = user.uid;
    setState({ status: "signedIn", user, sync: "saving" });
    void link(user.uid);
  });

  const onVisible = () => {
    if (document.visibilityState === "visible") void refresh();
  };
  window.addEventListener("focus", onVisible);
  document.addEventListener("visibilitychange", onVisible);
}

export async function signIn(): Promise<void> {
  if (!client) await startCloudSync();
  if (!client) throw new Error("Sign-in is not available.");
  await client.signInWithGoogle();
}

export async function signOut(): Promise<void> {
  if (!client) return;
  window.clearTimeout(pushTimer);
  if (readMeta()?.dirty) {
    try {
      await push();
    } catch {
      const leave = window.confirm(
        "Your latest changes haven't reached your account yet. Sign out anyway? Those changes will be lost on this device."
      );
      if (!leave) {
        schedulePush();
        return;
      }
    }
  }
  await client.signOutUser();
}
