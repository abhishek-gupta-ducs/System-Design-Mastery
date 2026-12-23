import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useProgress } from "../hooks/useProgress";
import { writeAllReviews } from "../lib/aiReview";
import { clearAllExamAttempts } from "../lib/examAttempt";
import { signIn, signOut, type SyncStatus } from "../lib/cloudSync";

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

const SYNC_LABEL: Record<SyncStatus, string> = {
  saved: "Progress saved to your account",
  saving: "Saving…",
  error: "Couldn't reach your account. Changes are kept here and will sync later.",
};

export async function startSignIn() {
  try {
    await signIn();
  } catch {
    window.alert("Google sign-in didn't work. Please try again.");
  }
}

function confirmReset(resetAllProgress: () => void, signedIn: boolean) {
  const where = signedIn
    ? " from your account on every device"
    : " from this browser";
  if (
    window.confirm(
      `Reset all course progress? Quiz scores, video positions, and exam results will be cleared${where}. This cannot be undone.`
    )
  ) {
    resetAllProgress();
    writeAllReviews({});
    clearAllExamAttempts();
  }
}

export function GuestReset() {
  const auth = useAuth();
  const { resetAllProgress } = useProgress();
  if (auth.status === "signedIn" || auth.status === "loading") return null;
  return (
    <button
      type="button"
      className="guest-reset"
      onClick={() => confirmReset(resetAllProgress, false)}
    >
      Reset progress
    </button>
  );
}

export function AccountControl({ placement }: { placement: "topbar" | "sidebar" }) {
  const auth = useAuth();
  const { resetAllProgress } = useProgress();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (auth.status === "disabled" || auth.status === "loading") return null;

  if (auth.status === "signedOut") {
    return (
      <button
        type="button"
        className={`account-signin account-${placement}`}
        onClick={() => void startSignIn()}
      >
        <GoogleIcon />
        <span>Sign in</span>
      </button>
    );
  }

  const { user, sync } = auth;
  const handleReset = () => confirmReset(resetAllProgress, true);
  const initial = user.name.trim().charAt(0).toUpperCase() || "?";
  const avatar = user.photoURL ? (
    <img className="account-avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span className="account-avatar" aria-hidden="true">
      {initial}
    </span>
  );

  return (
    <div ref={rootRef} className={`account-menu account-${placement}`}>
      <button
        type="button"
        className="account-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Account: ${user.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        {avatar}
        {placement === "sidebar" && <span className="account-name">{user.name}</span>}
        {sync !== "saved" && (
          <span className={`account-sync-dot ${sync}`} aria-hidden="true" />
        )}
      </button>
      {open && (
        <div className="account-popover" role="dialog" aria-label="Account">
          <div className="account-popover-head">
            {avatar}
            <div className="account-popover-who">
              <p className="account-popover-name">{user.name}</p>
              {user.email && <p className="account-popover-email">{user.email}</p>}
            </div>
          </div>
          <p className={`account-popover-sync ${sync}`}>
            <span className="account-popover-sync-dot" aria-hidden="true" />
            {SYNC_LABEL[sync]}
          </p>
          <button
            type="button"
            className="btn-secondary account-reset"
            onClick={() => {
              setOpen(false);
              handleReset();
            }}
          >
            Reset progress
          </button>
          <button
            type="button"
            className="btn-secondary account-signout"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
