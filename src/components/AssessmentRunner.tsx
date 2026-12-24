import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  DescriptiveQuestion,
  Difficulty,
  ExamScore,
  McqQuestion,
  Question,
} from "../types";
import { blankReport, MAX_SCORE, type ReviewReport, type ReviewSheet } from "../lib/aiReview";
import { aiChecksLeft, DAILY_AI_CHECKS, recordAiCheck } from "../lib/aiUsage";
import { useAuth } from "../hooks/useAuth";
import { getAuthState } from "../lib/cloudSync";
import {
  loadAttempt,
  saveAttempt,
  type AttemptDraft,
  type AttemptPhase,
  type AttemptRecord,
  type AttemptResult,
} from "../lib/attempts";
import { stableShuffle } from "../lib/shuffle";
import { SignInGate } from "./SignInGate";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

type CheckTarget = "attempt" | "result";

export function scoreTone(score: number, max: number): string {
  const pct = max > 0 ? score / max : 0;
  if (pct >= 0.8) return "is-good";
  if (pct >= 0.5) return "is-ok";
  return "is-low";
}

function describeAiError(err: unknown): string {
  const text = String((err as { message?: string })?.message ?? err);
  console.error("AI check failed:", err);
  const detail = import.meta.env.DEV ? ` (${text})` : "";
  if (!navigator.onLine) return "You're offline. Connect to the internet and try again.";
  if (/OVERLOADED|\b503\b|UNAVAILABLE|DEADLINE|INTERNAL|timeout|timed out|abort/i.test(text)) {
    return `The AI is busy right now. Please try again in a minute.${detail}`;
  }
  if (/\b429\b|quota|RESOURCE_EXHAUSTED|rate.?limit/i.test(text)) {
    return `The free AI checking quota is used up for now. Please try again later.${detail}`;
  }
  if (/app.?check/i.test(text)) {
    return `Google couldn't verify this site for AI checking. Refresh the page and try again.${detail}`;
  }
  return `The AI check didn't work this time. Please try again.${detail}`;
}

type Tally = Record<Difficulty, { score: number; max: number }>;

export type AttemptSummary = {
  /** Correct answers (score) out of questions (max), per difficulty */
  mcq: Tally;
  /** AI points per difficulty; absent when the AI check was skipped */
  descriptive?: Tally;
};

type Props = {
  /** Storage key and AI answer-sheet id, e.g. "quiz:M1-L01" or "exam:M1-exam". */
  attemptKey: string;
  /** Key the attempt was stored under before the redesign. */
  legacyKey?: string;
  title: string;
  questions: Question[];
  /** Course material sent to the AI grader as background. */
  getContext?: () => string;
  /** Timer, question navigator and topic tags. */
  examTools?: boolean;
  onFinish: (summary: AttemptSummary) => void;
  /** Extra buttons or links shown with Reattempt in the result box. */
  resultActions?: ReactNode;
  /** Shown below the graded questions on the result page. */
  resultFooter?: ReactNode;
};

function emptyTally(): Tally {
  return { easy: { score: 0, max: 0 }, medium: { score: 0, max: 0 }, hard: { score: 0, max: 0 } };
}

function total(tally: Tally): { score: number; max: number } {
  return DIFFICULTIES.reduce(
    (acc, d) => ({ score: acc.score + tally[d].score, max: acc.max + tally[d].max }),
    { score: 0, max: 0 }
  );
}

function summarize(
  mcqs: McqQuestion[],
  descs: DescriptiveQuestion[],
  result: AttemptResult
): AttemptSummary {
  const mcq = emptyTally();
  for (const q of mcqs) {
    mcq[q.difficulty].max += 1;
    if (result.mcqAnswers[q.id] === q.answer) mcq[q.difficulty].score += 1;
  }
  if (!result.review || descs.length === 0) return { mcq };
  const scores = new Map(result.review.items.map((i) => [i.questionId, i.score]));
  const descriptive = emptyTally();
  for (const q of descs) {
    descriptive[q.difficulty].max += MAX_SCORE;
    descriptive[q.difficulty].score += scores.get(q.id) ?? 0;
  }
  return { mcq, descriptive };
}

export function toExamScore(summary: AttemptSummary): ExamScore {
  const mcq = total(summary.mcq);
  const desc = summary.descriptive ? total(summary.descriptive) : undefined;
  return {
    mcqCorrect: mcq.score,
    mcqTotal: mcq.max,
    ...(desc ? { descriptiveScore: desc.score, descriptiveMax: desc.max } : {}),
    at: new Date().toISOString(),
  };
}

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AssessmentRunner(props: Props) {
  return (
    <SignInGate what={props.examTools ? "exam" : "quiz"}>
      <Runner {...props} />
    </SignInGate>
  );
}

function Runner({
  attemptKey,
  legacyKey,
  title,
  questions,
  getContext,
  examTools = false,
  onFinish,
  resultActions,
  resultFooter,
}: Props) {
  const mcqs = useMemo(
    () => questions.filter((q): q is McqQuestion => q.type === "mcq"),
    [questions]
  );
  const descs = useMemo(
    () => questions.filter((q): q is DescriptiveQuestion => q.type === "descriptive"),
    [questions]
  );
  const firstPhase: AttemptPhase = mcqs.length > 0 ? "mcq" : "descriptive";
  const blank = (): AttemptDraft => ({ phase: firstPhase, mcqAnswers: {}, drafts: {} });

  const [initial] = useState(() => loadAttempt(attemptKey, legacyKey));
  const [record, setRecord] = useState<AttemptRecord>(initial);
  const [view, setView] = useState<"attempt" | "result">(
    initial.result && !initial.current ? "result" : "attempt"
  );
  const [tab, setTab] = useState<AttemptPhase>(initial.current?.phase ?? firstPhase);
  const auth = useAuth();
  const [checking, setChecking] = useState<CheckTarget | null>(null);
  const [aiError, setAiError] = useState<{ target: CheckTarget; message: string } | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const loaded = useRef(false);
  useEffect(() => {
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    saveAttempt(attemptKey, record, firstPhase, legacyKey);
  }, [attemptKey, legacyKey, record, firstPhase]);

  useEffect(() => {
    if (!timerOn || view !== "attempt") return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerOn, view]);

  const recordRef = useRef(record);
  recordRef.current = record;

  const draft = record.current ?? blank();
  const result = record.result;

  /** Saved straight away as well: an AI check can finish after the student has left the page. */
  const commit = (next: AttemptRecord) => {
    recordRef.current = next;
    setRecord(next);
    saveAttempt(attemptKey, next, firstPhase, legacyKey);
  };

  const scrollToTop = () =>
    requestAnimationFrame(() =>
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );

  const updateDraft = (change: (d: AttemptDraft) => AttemptDraft) =>
    setRecord((r) => ({ ...r, current: change(r.current ?? blank()) }));

  const finish = (d: AttemptDraft, review: ReviewReport | undefined) => {
    const next: AttemptResult = {
      mcqAnswers: d.mcqAnswers,
      drafts: d.drafts,
      ...(review ? { review } : {}),
      finishedAt: new Date().toISOString(),
    };
    commit({ result: next });
    setView("result");
    setAiError(null);
    onFinish(summarize(mcqs, descs, next));
    scrollToTop();
  };

  const attachReview = (review: ReviewReport) => {
    const latest = recordRef.current;
    if (!latest.result) return;
    const next = { ...latest.result, review };
    commit({ ...latest, result: next });
    setAiError(null);
    onFinish(summarize(mcqs, descs, next));
    scrollToTop();
  };

  const runCheck = async (target: CheckTarget) => {
    if (checking) return;
    const answers = target === "result" && result ? result.drafts : draft.drafts;
    const sheet: ReviewSheet = {
      sheetId: attemptKey,
      title,
      questions: descs,
      answers,
      context: "",
    };
    const deliver = (report: ReviewReport) =>
      target === "attempt" ? finish(draft, report) : attachReview(report);

    if (!descs.some((q) => (answers[q.id] ?? "").trim())) {
      deliver(blankReport(sheet));
      return;
    }
    if (auth.status !== "signedIn") {
      setAiError({ target, message: "Sign in with Google to get your answers checked by AI." });
      return;
    }
    const uid = auth.user.uid;
    if (aiChecksLeft(uid) === 0) {
      setAiError({
        target,
        message: `You've used today's ${DAILY_AI_CHECKS} AI checks. Please try again tomorrow.`,
      });
      return;
    }
    setAiError(null);
    setChecking(target);
    try {
      const { gradeSheet } = await import("../lib/aiGrader");
      recordAiCheck(uid);
      const report = await gradeSheet({ ...sheet, context: getContext?.() ?? "" });
      const now = getAuthState();
      // Signed out (or switched account) while checking: this browser no longer holds that account's data.
      if (now.status !== "signedIn" || now.user.uid !== uid) return;
      deliver(report);
    } catch (err) {
      setAiError({ target, message: describeAiError(err) });
    } finally {
      setChecking(null);
    }
  };

  const submitMcqs = () => {
    const unanswered = mcqs.filter((q) => !draft.mcqAnswers[q.id]).length;
    const message =
      unanswered > 0
        ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} not answered and will count as wrong. Submit anyway?`
        : "Submit your multiple-choice answers? You can't change them after this.";
    if (!window.confirm(message)) return;
    if (descs.length === 0) {
      finish(draft, undefined);
      return;
    }
    updateDraft((d) => ({ ...d, phase: "descriptive" }));
    setTab("descriptive");
    scrollToTop();
  };

  const submitDescriptive = () => {
    const unanswered = descs.filter((q) => !draft.drafts[q.id]?.trim()).length;
    const message =
      unanswered > 0
        ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} not answered and will score 0. Submit anyway?`
        : "Submit your answers for AI checking? You can't change them after this.";
    if (window.confirm(message)) void runCheck("attempt");
  };

  const startAttempt = () => {
    const current = record.current ?? blank();
    setRecord((r) => ({ ...r, current }));
    setTab(current.phase);
    setElapsed(0);
    setView("attempt");
    scrollToTop();
  };

  const discardReattempt = () => {
    if (!window.confirm("Discard your unfinished reattempt? Your previous result stays.")) return;
    setRecord((r) => ({ result: r.result }));
  };

  const scrollToQuestion = (id: string) =>
    requestAnimationFrame(() =>
      cardRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" })
    );

  if (view === "result" && result) {
    return (
      <div ref={rootRef} className="assess">
        <ResultSummary
          summary={summarize(mcqs, descs, result)}
          hasDescriptive={descs.length > 0}
          note={
            checking === "result"
              ? "Checking your answers with AI. This usually takes under 30 seconds..."
              : aiError?.target === "result"
                ? aiError.message
                : record.current
                  ? "You have an unfinished reattempt. This result stays until you finish it."
                  : undefined
          }
        >
          {record.current ? (
            <>
              <button type="button" className="btn-primary" onClick={startAttempt}>
                Continue reattempt
              </button>
              <button type="button" className="link-btn" onClick={discardReattempt}>
                Discard reattempt
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn-primary" onClick={startAttempt}>
                Reattempt
              </button>
              {!result.review && descs.length > 0 && (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={checking !== null}
                  onClick={() => void runCheck("result")}
                >
                  {checking === "result" ? "Checking..." : "Check with AI"}
                </button>
              )}
            </>
          )}
          {resultActions}
        </ResultSummary>

        {mcqs.length > 0 && (
          <section className="assess-section">
            <h3>Multiple choice</h3>
            {mcqs.map((q) => (
              <McqCard
                key={q.id}
                question={q}
                selected={result.mcqAnswers[q.id]}
                mode="graded"
                showTags={examTools}
              />
            ))}
          </section>
        )}

        {descs.length > 0 && (
          <section className="assess-section">
            <h3>Descriptive</h3>
            {descs.map((q) => (
              <ResultDescriptiveCard
                key={q.id}
                question={q}
                answer={result.drafts[q.id] ?? ""}
                review={result.review}
                showTags={examTools}
              />
            ))}
          </section>
        )}
        {resultFooter}
      </div>
    );
  }

  const tabQuestions: Question[] = tab === "mcq" ? mcqs : descs;
  const isAnswered = (q: Question) =>
    q.type === "mcq" ? !!draft.mcqAnswers[q.id] : !!draft.drafts[q.id]?.trim();
  const answeredInTab = tabQuestions.filter(isAnswered).length;
  const mcqLocked = draft.phase === "descriptive";

  return (
    <div ref={rootRef} className="assess">
      {result && (
        <div className="assess-callout">
          <p>You're reattempting. Your previous result stays until you finish this attempt.</p>
          <div className="assess-callout-actions">
            <button type="button" className="link-btn" onClick={() => setView("result")}>
              View previous result
            </button>
          </div>
        </div>
      )}

      {mcqs.length > 0 && descs.length > 0 && (
        <div className="assess-tabs" role="tablist" aria-label="Question type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "mcq"}
            className={tab === "mcq" ? "active" : ""}
            onClick={() => setTab("mcq")}
          >
            <span className="assess-tab-step">1</span> Multiple choice
            {mcqLocked && <span className="assess-tab-done"> ✓</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "descriptive"}
            className={tab === "descriptive" ? "active" : ""}
            disabled={!mcqLocked}
            title={mcqLocked ? undefined : "Submit the multiple-choice answers first"}
            onClick={() => setTab("descriptive")}
          >
            <span className="assess-tab-step">2</span> Descriptive
          </button>
        </div>
      )}

      {examTools && (
        <>
          <div className="exam-toolbar">
            <label className="exam-timer-toggle">
              <input
                type="checkbox"
                checked={timerOn}
                onChange={(e) => setTimerOn(e.target.checked)}
              />
              Show timer
            </label>
            {timerOn && <span className="exam-timer">{formatElapsed(elapsed)}</span>}
          </div>
          <nav className="exam-question-nav" aria-label="Question navigator">
            {tabQuestions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                className={isAnswered(q) ? "answered" : ""}
                aria-label={`Question ${i + 1}${isAnswered(q) ? ", answered" : ", unanswered"}`}
                onClick={() => scrollToQuestion(q.id)}
              >
                {i + 1}
              </button>
            ))}
          </nav>
        </>
      )}

      {tab === "mcq" && mcqLocked && (
        <p className="assess-note">
          Multiple-choice answers submitted. You'll see which ones are right on the result page.
        </p>
      )}

      {tab === "mcq"
        ? mcqs.map((q) => (
            <div key={q.id} ref={(el) => void (cardRefs.current[q.id] = el)}>
              <McqCard
                question={q}
                selected={draft.mcqAnswers[q.id]}
                mode={mcqLocked ? "locked" : "answer"}
                showTags={examTools}
                onSelect={(opt) =>
                  updateDraft((d) => ({ ...d, mcqAnswers: { ...d.mcqAnswers, [q.id]: opt } }))
                }
              />
            </div>
          ))
        : descs.map((q) => (
            <div key={q.id} ref={(el) => void (cardRefs.current[q.id] = el)}>
              <div className="question-card descriptive">
                <QuestionMeta question={q} showTags={examTools} />
                <p className="q-text">{q.question}</p>
                <textarea
                  className="descriptive-input"
                  rows={5}
                  readOnly={checking !== null}
                  placeholder="Write your answer..."
                  value={draft.drafts[q.id] ?? ""}
                  onChange={(e) => {
                    const text = e.target.value;
                    updateDraft((d) => ({ ...d, drafts: { ...d.drafts, [q.id]: text } }));
                  }}
                />
              </div>
            </div>
          ))}

      {tab === "mcq" && !mcqLocked && (
        <div className="assess-footer">
          <span className="answered-count" aria-live="polite">
            {answeredInTab} of {mcqs.length} answered
          </span>
          <button type="button" className="btn-primary" onClick={submitMcqs}>
            {descs.length > 0 ? "Submit and continue to descriptive" : "Submit answers"}
          </button>
        </div>
      )}

      {tab === "descriptive" && (
        <div className="assess-footer">
          <span className="answered-count" aria-live="polite">
            {answeredInTab} of {descs.length} answered
          </span>
          <button
            type="button"
            className="btn-primary"
            disabled={checking !== null}
            onClick={submitDescriptive}
          >
            {checking === "attempt" ? "Checking your answers..." : "Submit answers"}
          </button>
        </div>
      )}
      {checking === "attempt" && (
        <p className="assess-checking" role="status">
          <span className="assess-spinner" aria-hidden="true" />
          Checking your answers with AI. This usually takes under 30 seconds...
        </p>
      )}
      {aiError?.target === "attempt" && (
        <div className="assess-error" role="alert">
          <p>{aiError.message}</p>
          <div className="assess-callout-actions">
            <button type="button" className="btn-primary" onClick={() => void runCheck("attempt")}>
              Try again
            </button>
            <button type="button" className="link-btn" onClick={() => finish(draft, undefined)}>
              See results now
            </button>
          </div>
          <p className="assess-error-hint">
            With "See results now", descriptive answers show as Not AI-checked, and you can check
            them with AI later from the result page.
          </p>
        </div>
      )}
    </div>
  );
}

function QuestionMeta({ question, showTags }: { question: Question; showTags: boolean }) {
  return (
    <p className="q-meta">
      <span className={`pill ${question.difficulty}`}>{question.difficulty}</span>
      {showTags &&
        question.tags?.map((tag) => (
          <span key={tag} className="tag-pill">
            {tag}
          </span>
        ))}
    </p>
  );
}

function McqCard({
  question,
  selected,
  mode,
  showTags,
  onSelect,
}: {
  question: McqQuestion;
  selected?: string;
  mode: "answer" | "locked" | "graded";
  showTags: boolean;
  onSelect?: (optionId: string) => void;
}) {
  const [othersOpen, setOthersOpen] = useState(false);
  const shuffled = useMemo(
    () => stableShuffle(question.options, question.id),
    [question.options, question.id]
  );
  const graded = mode === "graded";
  const others = graded
    ? shuffled.filter(
        (opt) =>
          opt.id !== question.answer && opt.id !== selected && !!question.explanations[opt.id]
      )
    : [];

  return (
    <div className={`question-card mcq ${mode !== "answer" ? "submitted" : ""}`}>
      <QuestionMeta question={question} showTags={showTags} />
      <p className="q-text">{question.question}</p>
      {graded && !selected && <p className="assess-unanswered">Not answered</p>}
      <ul className="options">
        {shuffled.map((opt) => {
          const isCorrect = opt.id === question.answer;
          const isSelected = selected === opt.id;
          const classes = ["option-card"];
          if (!graded && isSelected) classes.push("selected");
          if (graded && isCorrect) classes.push("correct");
          else if (graded && isSelected) classes.push("wrong");
          const explanation =
            graded && (isCorrect || isSelected) ? question.explanations[opt.id] : undefined;
          return (
            <li key={opt.id}>
              <label className={classes.join(" ")} style={{ minHeight: 44 }}>
                <input
                  type="radio"
                  name={question.id}
                  checked={isSelected}
                  disabled={mode !== "answer"}
                  onChange={() => onSelect?.(opt.id)}
                />
                <span className="option-text">{opt.text}</span>
                {graded && isSelected && (
                  <span className={`answer-badge ${isCorrect ? "correct-badge" : "wrong-badge"}`}>
                    {isCorrect ? "✓ Your answer" : "✗ Your answer"}
                  </span>
                )}
                {graded && isCorrect && !isSelected && (
                  <span className="answer-badge correct-badge">✓ Correct answer</span>
                )}
              </label>
              {explanation && <p className="explanation">{explanation}</p>}
            </li>
          );
        })}
      </ul>
      {others.length > 0 && (
        <div className="expl-other">
          <button
            type="button"
            className="expl-toggle"
            aria-expanded={othersOpen}
            onClick={() => setOthersOpen((o) => !o)}
          >
            Why not the others?
          </button>
          {othersOpen && (
            <ul className="expl-other-list">
              {others.map((opt) => (
                <li key={opt.id}>
                  <strong>{opt.text}</strong>
                  <p className="explanation">{question.explanations[opt.id]}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ResultDescriptiveCard({
  question,
  answer,
  review,
  showTags,
}: {
  question: DescriptiveQuestion;
  answer: string;
  review: ReviewReport | undefined;
  showTags: boolean;
}) {
  const [open, setOpen] = useState(false);
  const item = review?.items.find((i) => i.questionId === question.id);
  return (
    <div className="question-card descriptive">
      <div className="assess-result-head">
        <QuestionMeta question={question} showTags={showTags} />
        {item && (
          <span className={`assess-item-score ${scoreTone(item.score, MAX_SCORE)}`}>
            {item.score}/{MAX_SCORE}
          </span>
        )}
      </div>
      <p className="q-text">{question.question}</p>
      <div className="assess-answer">
        <h4>Your answer</h4>
        <p>{answer.trim() ? answer : <em>No answer written.</em>}</p>
      </div>
      <button
        type="button"
        className="expl-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "View less" : "View more"}
      </button>
      {open && (
        <div className="assess-more">
          {item && (
            <div className="assess-feedback">
              <h4>AI feedback</h4>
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
            </div>
          )}
          <div className="assess-model">
            <h4>Model answer</h4>
            <p>{question.modelAnswer}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreTile({
  label,
  score,
  max,
  sub,
}: {
  label: string;
  score: number;
  max: number;
  sub?: string;
}) {
  const tone = scoreTone(score, max);
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  return (
    <div className="assess-tile">
      <span className="assess-tile-label">{label}</span>
      <span className={`assess-tile-score ${tone}`}>{sub ? `${pct}%` : `${score}/${max}`}</span>
      {sub ? (
        <span className="assess-tile-sub">{sub}</span>
      ) : (
        <span className={`assess-tile-bar ${tone}`} aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </span>
      )}
    </div>
  );
}

function ResultSummary({
  summary,
  hasDescriptive,
  note,
  children,
}: {
  summary: AttemptSummary;
  hasDescriptive: boolean;
  note?: string;
  children: ReactNode;
}) {
  const mcq = total(summary.mcq);
  const desc = summary.descriptive ? total(summary.descriptive) : undefined;
  const scored = [mcq.max > 0 ? mcq : null, desc ?? null].filter(
    (part): part is { score: number; max: number } => part !== null
  );
  const showOverall = scored.length > 1 && (!hasDescriptive || !!desc);
  const overall = {
    score: scored.reduce((n, p) => n + p.score, 0),
    max: scored.reduce((n, p) => n + p.max, 0),
  };

  return (
    <div className="score-bar exam-results assess-result" role="status">
      <div className="assess-result-head-row">
        <p className="exam-results-title">Final result</p>
        <div className="assess-result-actions">{children}</div>
      </div>
      <div className="assess-tiles">
        {showOverall && (
          <ScoreTile
            label="Overall"
            score={overall.score}
            max={overall.max}
            sub={`${overall.score} of ${overall.max} marks`}
          />
        )}
        {mcq.max > 0 && <ScoreTile label="Multiple choice" score={mcq.score} max={mcq.max} />}
        {hasDescriptive &&
          (desc ? (
            <ScoreTile label="Descriptive (AI)" score={desc.score} max={desc.max} />
          ) : (
            <div className="assess-tile">
              <span className="assess-tile-label">Descriptive (AI)</span>
              <span className="assess-tile-none">Not AI-checked</span>
            </div>
          ))}
      </div>
      {note && <p className="assess-result-note">{note}</p>}
    </div>
  );
}
