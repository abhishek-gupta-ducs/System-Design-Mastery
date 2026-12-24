import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { GoogleIcon, startSignIn } from "./AccountControl";

/** Quizzes and exams need an account: answers are AI-checked and results saved to it. */
export function SignInGate({ what, children }: { what: string; children: ReactNode }) {
  const auth = useAuth();

  if (auth.status === "signedIn") return <>{children}</>;
  if (auth.status === "loading") return <p className="signin-gate-loading">Checking your sign-in...</p>;

  return (
    <div className="panel signin-gate">
      <h3>Sign in to take this {what}</h3>
      {auth.status === "disabled" ? (
        <p>Sign-in isn't available on this copy of the site, so {what}s can't be taken here.</p>
      ) : (
        <>
          <p>
            Your answers are checked by AI and your results are saved to your account, so you need
            to sign in first. Lessons and videos stay open to everyone.
          </p>
          <div className="signin-gate-actions">
            <button
              type="button"
              className="btn-primary signin-google"
              onClick={() => void startSignIn()}
            >
              <GoogleIcon />
              Sign in with Google
            </button>
            <Link to="/privacy">Privacy policy</Link>
          </div>
        </>
      )}
    </div>
  );
}
