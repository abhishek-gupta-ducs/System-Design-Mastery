import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { GoogleIcon, startSignIn } from "./AccountControl";

const DISMISS_KEY = "system-design-mastery-signin-dismissed";

export function SignInBanner() {
  const auth = useAuth();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === "1");

  if (auth.status !== "signedOut" || dismissed) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <aside className="signin-banner" aria-label="Save your progress">
      <p>
        <strong>Sign in to save your progress.</strong> Right now it's kept only in this browser.
        Sign in with Google to keep it in your account and carry on from any device.{" "}
        <Link to="/privacy">Privacy policy</Link>
      </p>
      <div className="signin-banner-actions">
        <button type="button" className="btn-primary signin-google" onClick={() => void startSignIn()}>
          <GoogleIcon />
          Sign in with Google
        </button>
        <button type="button" className="signin-dismiss" onClick={dismiss} aria-label="Dismiss">
          ✕
        </button>
      </div>
    </aside>
  );
}
