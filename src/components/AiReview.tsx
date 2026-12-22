import { useEffect, useRef, useState } from "react";
import type { DescriptiveQuestion } from "../types";
import {
  MAX_SCORE,
  buildAnswerSheet,
  downloadText,
  parseReport,
  saveReview,
  type ReviewReport,
  type ReviewSheet,
} from "../lib/aiReview";

export type AiReviewOpen = false | "start" | "result";

type DialogProps = {
  open: AiReviewOpen;
  onClose: () => void;
  /** Built on demand so transcripts are only assembled when downloading or parsing. */
  getSheet: () => ReviewSheet;
  questions: DescriptiveQuestion[];
  answers: Record<string, string>;
  report: ReviewReport | undefined;
  onReport: (report: ReviewReport) => void;
};

type Step = "download" | "upload" | "result";

export function AiReviewDialog({
  open,
  onClose,
  getSheet,
  questions,
  answers,
  report,
  onReport,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("download");
  const [file, setFile] = useState<File | null>(null);
  const [pasted, setPasted] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setStep(open === "result" && report ? "result" : "download");
      setErrors([]);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
    // Only react to opening/closing; `report` changes while open must not reset the step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const answered = questions.filter((q) => (answers[q.id] ?? "").trim()).length;

  const download = () => {
    const sheet = getSheet();
    const name = `answer-sheet-${sheet.sheetId.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
    downloadText(name, buildAnswerSheet(sheet));
    setDownloaded(true);
    setStep("upload");
  };

  const submit = async () => {
    setBusy(true);
    setErrors([]);
    try {
      const text = file ? await file.text() : pasted;
      const result = parseReport(text, getSheet());
      if (!result.ok) {
        setErrors(result.errors);
        return;
      }
      saveReview(result.report);
      onReport(result.report);
      setStep("result");
      setFile(null);
      setPasted("");
      if (fileRef.current) fileRef.current.value = "";
    } catch {
      setErrors(["Couldn't read that file. Make sure it's a plain .txt file."]);
    } finally {
      setBusy(false);
    }
  };

  const canSubmit = !busy && (!!file || pasted.trim().length > 0);

  return (
    <dialog
      ref={dialogRef}
      className="ai-review-dialog"
      aria-labelledby="ai-review-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="ai-review-body">
        <header className="ai-review-head">
          <h2 id="ai-review-title">
            {step === "result" ? "AI review" : "Get your answers checked by AI"}
          </h2>
          <button type="button" className="ai-review-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        {step !== "result" && (
          <ol className="ai-review-steps" aria-label="Steps">
            <li className={step === "download" ? "is-current" : "is-done"}>Download</li>
            <li className={step === "upload" ? "is-current" : ""}>Check with any AI</li>
            <li>Upload report</li>
          </ol>
        )}

        {step === "download" && (
          <>
            <p>
              Download your answer sheet. It contains the questions, your answers, the model answers
              and rubrics, the course material, and instructions telling the AI exactly how to grade
              you and how to format its report.
            </p>
            <p className="ai-review-meta">
              {answered} of {questions.length} descriptive question
              {questions.length === 1 ? "" : "s"} answered
              {answered < questions.length && " · unanswered questions will score 0"}
            </p>
            <div className="ai-review-actions">
              <button type="button" className="btn-primary" onClick={download}>
                Download answer sheet
              </button>
              {report && (
                <button type="button" className="btn-secondary" onClick={() => setStep("result")}>
                  View last review
                </button>
              )}
              <button type="button" className="link-btn" onClick={() => setStep("upload")}>
                I already have a report.txt
              </button>
            </div>
          </>
        )}

        {step === "upload" && (
          <>
            <div className="ai-review-note" role="status">
              {downloaded && <strong>Answer sheet downloaded. </strong>}
              Please get it checked by any AI (ChatGPT, Claude, Gemini…): attach the answer sheet
              or paste its contents into a new chat and send it. Save the AI's reply as{" "}
              <code>report.txt</code> and upload it here.
            </div>

            <label className="ai-review-file">
              <span>Upload report.txt</span>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,text/plain"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setErrors([]);
                }}
              />
            </label>

            {!showPaste ? (
              <button type="button" className="link-btn" onClick={() => setShowPaste(true)}>
                Or paste the AI's reply instead
              </button>
            ) : (
              <textarea
                className="ai-review-paste"
                rows={6}
                placeholder="Paste the full reply, from === REPORT START === to === REPORT END ==="
                value={pasted}
                onChange={(e) => {
                  setPasted(e.target.value);
                  setErrors([]);
                }}
              />
            )}

            {errors.length > 0 && (
              <div className="ai-review-errors" role="alert">
                <p>That report couldn't be read:</p>
                <ul>
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
                <p>Ask the AI to reply again using exactly the REPORT FORMAT from the answer sheet.</p>
              </div>
            )}

            <div className="ai-review-actions">
              <button type="button" className="btn-primary" disabled={!canSubmit} onClick={submit}>
                Submit
              </button>
              <button type="button" className="link-btn" onClick={download}>
                Download the answer sheet again
              </button>
            </div>
          </>
        )}

        {step === "result" && report && (
          <>
            <ReportView report={report} questions={questions} />
            <div className="ai-review-actions">
              <button type="button" className="btn-primary" onClick={onClose}>
                Done
              </button>
              <button type="button" className="link-btn" onClick={() => setStep("download")}>
                Check again with new answers
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

function scoreTone(score: number, max: number): string {
  const pct = max > 0 ? score / max : 0;
  if (pct >= 0.8) return "is-good";
  if (pct >= 0.5) return "is-ok";
  return "is-low";
}

function ReportView({
  report,
  questions,
}: {
  report: ReviewReport;
  questions: DescriptiveQuestion[];
}) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const pct = report.max > 0 ? Math.round((report.total / report.max) * 100) : 0;
  return (
    <div className="ai-report">
      <div className={`ai-report-total ${scoreTone(report.total, report.max)}`}>
        <span className="ai-report-score">
          {report.total}/{report.max}
        </span>
        <span className="ai-report-pct">{pct}%</span>
      </div>
      {report.summary && <p className="ai-report-summary">{report.summary}</p>}
      <ol className="ai-report-items">
        {report.items.map((item) => {
          const q = byId.get(item.questionId);
          return (
            <li key={item.questionId} className="ai-report-item">
              <div className="ai-report-item-head">
                <span className="ai-report-label">{item.label}</span>
                {q && <span className={`pill ${q.difficulty}`}>{q.difficulty}</span>}
                <span className={`ai-report-item-score ${scoreTone(item.score, MAX_SCORE)}`}>
                  {item.score}/{MAX_SCORE}
                </span>
              </div>
              {q && <p className="ai-report-question">{q.question}</p>}
              {item.feedback && <p>{item.feedback}</p>}
              {item.missed.length > 0 && (
                <div className="ai-report-missed">
                  <span>Missed:</span>
                  <ul>
                    {item.missed.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="ai-review-meta">
        Checked {new Date(report.checkedAt).toLocaleString()}. AI grading can be wrong, so
        compare it with the model answers.
      </p>
    </div>
  );
}

export function AiReviewCallout({
  report,
  onStart,
  onView,
  prompt,
}: {
  report: ReviewReport | undefined;
  onStart: () => void;
  onView: () => void;
  prompt: string;
}) {
  return (
    <div className="ai-review-callout">
      {report ? (
        <p>
          <strong>AI review:</strong>{" "}
          <span className={`ai-callout-score ${scoreTone(report.total, report.max)}`}>
            {report.total}/{report.max}
          </span>{" "}
          on descriptive answers
        </p>
      ) : (
        <p>{prompt}</p>
      )}
      <div className="ai-review-actions">
        {report && (
          <button type="button" className="btn-secondary" onClick={onView}>
            View feedback
          </button>
        )}
        <button type="button" className={report ? "link-btn" : "btn-primary"} onClick={onStart}>
          {report ? "Check again" : "Submit answers for AI check"}
        </button>
      </div>
    </div>
  );
}
