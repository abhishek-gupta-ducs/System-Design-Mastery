import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";

const ISSUES_URL = "https://github.com/abhishek-gupta-ducs/System-Design-Mastery/issues";

export function PrivacyPage() {
  return (
    <div className="page privacy-page">
      <Link to="/" className="back-link">
        <Arrow dir="left" /> Dashboard
      </Link>
      <article className="prose">
        <h1>Privacy policy</h1>
        <p className="muted">Last updated 24 December 2026</p>

        <p>
          System Design Mastery is a free, non-commercial study site. Lessons and videos are open
          without an account. Quizzes and exams need you to sign in with Google, because your
          written answers are checked by AI and your results are saved to your account.
        </p>

        <h2>What is stored without signing in</h2>
        <p>
          Your progress, quiz answers, exam attempts, AI review results and theme choice are saved
          in your own browser's local storage. They never leave your device unless you sign in.
        </p>

        <h2>What is stored when you sign in with Google</h2>
        <ul>
          <li>
            From Google: your name, email address and profile picture. They are used only to show
            who is signed in, in the account menu.
          </li>
          <li>
            Your course data: lesson progress, quiz and exam answers and scores, video positions
            and AI review results. It is stored in Google Firebase (Cloud Firestore) under your
            account, so you can carry on from any device.
          </li>
        </ul>
        <p>
          Only you can read or change your course data; the database rules block every other
          user. The site asks Google only for basic profile information and never for access to
          your Gmail, Drive, contacts or anything else.
        </p>

        <h2>AI checking of written answers</h2>
        <p>
          When you submit the descriptive answers of a quiz or exam, the questions, your written
          answers, the model answers and the related lesson material are sent to Google's Gemini
          API through Firebase AI Logic to be scored. Your name and email are not sent. The site
          uses Gemini's free tier, under which Google may use what is sent to improve its
          products, so don't write personal information in your answers.
        </p>
        <p>
          To stop other websites from using this site's AI access, Firebase App Check runs
          Google reCAPTCHA Enterprise in the background. It never shows a challenge, and it is
          covered by Google's own privacy policy.
        </p>

        <h2>What is not done with your data</h2>
        <ul>
          <li>It is never sold, shared or used for advertising.</li>
          <li>There are no ads, analytics or tracking cookies on this site.</li>
        </ul>

        <h2>Third-party services</h2>
        <ul>
          <li>Google Firebase, for sign-in and storing synced progress.</li>
          <li>Google Gemini API (through Firebase AI Logic), for checking written answers.</li>
          <li>Google reCAPTCHA (through Firebase App Check), for protecting the AI checking.</li>
          <li>YouTube's embedded player, for the video lessons. YouTube's own privacy policy applies to it.</li>
          <li>GitHub Pages, which hosts the site.</li>
        </ul>

        <h2>Removing your data</h2>
        <p>
          Signing out removes your course data from that browser. While signed in, "Reset
          progress" in the account menu erases your synced course data. To have your account record
          deleted completely, open an issue on the{" "}
          <a href={ISSUES_URL} target="_blank" rel="noreferrer">
            GitHub repository
          </a>{" "}
          and it will be removed.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy can be raised on the{" "}
          <a href={ISSUES_URL} target="_blank" rel="noreferrer">
            GitHub repository
          </a>
          .
        </p>
      </article>
    </div>
  );
}
