import { useRef, useState } from "react";
import { useProgress } from "../hooks/useProgress";
import { useAuth } from "../hooks/useAuth";
import type { CourseProgress } from "../types";
import {
  applyImportedReviews,
  exportProgress,
  mergeProgress,
  parseProgressFile,
  type ImportedData,
} from "../lib/progressTransfer";

function summary(progress: CourseProgress): string {
  const lessons = Object.values(progress.lessons);
  const completed = lessons.filter((l) => l.completed).length;
  const exams = Object.keys(progress.moduleExams).length + (progress.finalExam ? 1 : 0);
  return `${completed} lesson${completed === 1 ? "" : "s"} completed, ${exams} exam${
    exams === 1 ? "" : "s"
  } taken`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "an unknown date" : d.toLocaleString();
}

export function ProgressTransfer() {
  const { progress, setProgress } = useProgress();
  const signedIn = useAuth().status === "signedIn";
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ImportedData | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const onFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    setMessage(null);
    const result = parseProgressFile(await file.text());
    if (typeof result === "string") {
      setPending(null);
      setMessage({ kind: "error", text: result });
      return;
    }
    setPending(result);
  };

  const apply = (mode: "merge" | "replace") => {
    if (!pending) return;
    if (
      mode === "replace" &&
      !window.confirm("Replace all progress on this device with the file's progress?")
    ) {
      return;
    }
    const next = mode === "merge" ? mergeProgress(progress, pending.progress) : pending.progress;
    setProgress(next);
    applyImportedReviews(pending.aiReviews, mode);
    setPending(null);
    setMessage({
      kind: "ok",
      text: `Progress ${mode === "merge" ? "merged" : "replaced"}. This device now has ${summary(next)}.`,
    });
  };

  return (
    <section className="panel transfer-panel" aria-labelledby="transfer-title">
      <h2 id="transfer-title">{signedIn ? "Back up your progress" : "Move progress between devices"}</h2>
      <p className="muted">
        {signedIn
          ? "Your progress syncs to your Google account, so any device you sign in on picks it up. You can still export a backup file, or import one."
          : "Progress is saved only in this browser. Sign in to sync it automatically, or export it to a file and import that file on your phone or laptop to carry on where you left off."}
      </p>
      <div className="transfer-actions">
        <button type="button" className="btn-primary" onClick={() => exportProgress(progress)}>
          Export progress
        </button>
        <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
          Import progress
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>

      {pending && (
        <div className="transfer-confirm" role="dialog" aria-label="Import progress">
          <p>
            File exported {formatDate(pending.exportedAt)} with {summary(pending.progress)}.
            This device has {summary(progress)}.
          </p>
          <div className="transfer-actions">
            <button type="button" className="btn-primary" onClick={() => apply("merge")}>
              Merge with this device
            </button>
            <button type="button" className="btn-secondary" onClick={() => apply("replace")}>
              Replace this device's progress
            </button>
            <button type="button" className="link-btn" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
          <p className="muted transfer-hint">
            Merge keeps everything done on either device. Replace makes this device match the file
            exactly.
          </p>
        </div>
      )}

      {message && (
        <p
          className={`transfer-message ${message.kind === "error" ? "is-error" : "is-ok"}`}
          role={message.kind === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
