import { useCallback, useMemo, useRef, useState } from "react";
import type {
  Difficulty,
  McqQuestion,
  Question,
  DescriptiveQuestion,
} from "../types";
import {
  getLessonProgress,
  loadProgress,
  recordDescriptiveSelfScore,
  recordMcqScore,
  saveQuizDraft,
} from "../lib/progress";
import { useProgress } from "../hooks/useProgress";
import { stableShuffle } from "../lib/shuffle";
import { loadReview, type ReviewReport } from "../lib/aiReview";
import { AiReviewCallout, AiReviewDialog, type AiReviewOpen } from "./AiReview";

export type DifficultyFilter = Difficulty | "all";

type Props = {
  lessonId: string;
  title: string;
  questions: Question[];
  onComplete?: () => void;
  /** Course material included in the AI answer sheet. */
  getContext?: () => string;
};

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export function QuizRunner({
  lessonId,
  title,
  questions,
  onComplete,
  getContext,
}: Props) {
  const { progress, setProgress } = useProgress();
  const [filter, setFilter] = useState<DifficultyFilter>("all");
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState<Record<string, boolean>>({});
  const [rubricChecked, setRubricChecked] = useState<Record<string, boolean[]>>(
    () => getLessonProgress(loadProgress(), lessonId).rubricChecks ?? {}
  );
  const [descRevealed, setDescRevealed] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      Object.entries(rubricChecked)
        .filter(([, row]) => row.some(Boolean))
        .map(([id]) => [id, true])
    )
  );
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const lp = getLessonProgress(loadProgress(), lessonId);
    return lp.quizDrafts ?? {};
  });
  const [scoreBarVisible, setScoreBarVisible] = useState(false);
  const [explExpanded, setExplExpanded] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const sheetId = `quiz:${lessonId}`;
  const [aiOpen, setAiOpen] = useState<AiReviewOpen>(false);
  const [aiReport, setAiReport] = useState<ReviewReport | undefined>(() =>
    loadReview(sheetId)
  );

  const filtered = useMemo(() => {
    if (filter === "all") return questions;
    return questions.filter((q) => q.difficulty === filter);
  }, [questions, filter]);

  const mcqs = filtered.filter((q): q is McqQuestion => q.type === "mcq");
  const descriptors = filtered.filter(
    (q): q is DescriptiveQuestion => q.type === "descriptive"
  );

  const allDescriptive = useMemo(
    () =>
      questions.filter(
        (q): q is DescriptiveQuestion => q.type === "descriptive"
      ),
    [questions]
  );

  const allMcqsByDiff = useMemo(() => {
    const m: Record<Difficulty, McqQuestion[]> = {
      easy: [],
      medium: [],
      hard: [],
    };
    for (const q of questions) {
      if (q.type === "mcq") m[q.difficulty].push(q);
    }
    return m;
  }, [questions]);

  const lessonProgress = getLessonProgress(progress, lessonId);

  const answeredVisible = mcqs.filter((q) => !!mcqAnswers[q.id]).length;
  const visibleMcqTotal = mcqs.length;
  const canCheck = answeredVisible >= 1 && visibleMcqTotal > 0;

  const syncDescriptiveScore = useCallback(
    (
      nextRubric: Record<string, boolean[]>,
      difficulty: Difficulty
    ) => {
      const descQs = questions.filter(
        (q): q is DescriptiveQuestion =>
          q.type === "descriptive" && q.difficulty === difficulty
      );
      let checked = 0;
      let total = 0;
      for (const q of descQs) {
        checked += rubricRow(q, nextRubric).filter(Boolean).length;
        total += q.rubric.length;
      }
      if (total > 0) {
        setProgress(
          recordDescriptiveSelfScore(
            progress,
            lessonId,
            difficulty,
            checked,
            total,
            nextRubric
          )
        );
      }
    },
    [questions, progress, lessonId, setProgress]
  );

  const checkAnswers = () => {
    if (!canCheck) return;
    const submitted = { ...mcqSubmitted };
    let nextProgress = progress;
    const byDiff: Record<Difficulty, { correct: number; total: number }> = {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    };

    for (const q of mcqs) {
      // Unanswered questions stay open instead of being graded as wrong.
      if (!mcqAnswers[q.id]) continue;
      submitted[q.id] = true;
      const bucket = byDiff[q.difficulty];
      bucket.total += 1;
      if (mcqAnswers[q.id] === q.answer) bucket.correct += 1;
    }

    setMcqSubmitted(submitted);
    setScoreBarVisible(true);

    for (const d of DIFFICULTIES) {
      if (byDiff[d].total > 0) {
        nextProgress = recordMcqScore(
          nextProgress,
          lessonId,
          d,
          byDiff[d].correct,
          byDiff[d].total
        );
      }
    }
    setProgress(nextProgress);
  };

  const visibleGraded = mcqs.filter((q) => mcqSubmitted[q.id]);
  const visibleCorrect = visibleGraded.filter(
    (q) => mcqAnswers[q.id] === q.answer
  ).length;
  const visibleWrong = visibleGraded.filter(
    (q) => mcqAnswers[q.id] !== q.answer
  );

  const retryWrongOnes = () => {
    if (visibleWrong.length === 0) return;
    const submitted = { ...mcqSubmitted };
    for (const q of visibleWrong) {
      delete submitted[q.id];
    }
    setMcqSubmitted(submitted);
    const firstId = visibleWrong[0]?.id;
    if (firstId) {
      requestAnimationFrame(() => {
        cardRefs.current[firstId]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const rubricRollup = useMemo(() => {
    let checked = 0;
    let total = 0;
    for (const q of questions) {
      if (q.type !== "descriptive") continue;
      checked += rubricRow(q, rubricChecked).filter(Boolean).length;
      total += q.rubric.length;
    }
    return { checked, total };
  }, [questions, rubricChecked]);

  const formatDifficultyScore = (d: Difficulty) => {
    const lessonTotal = allMcqsByDiff[d].length;
    const saved = lessonProgress.quizScores[d];
    if (saved) {
      return `${saved.correct}/${saved.total}`;
    }
    if (lessonTotal === 0) return null;
    return `–/${lessonTotal}`;
  };

  const toggleRubric = (q: DescriptiveQuestion, index: number) => {
    const next = rubricRow(q, rubricChecked);
    next[index] = !next[index];
    const nextRubric = { ...rubricChecked, [q.id]: next };
    setRubricChecked(nextRubric);
    syncDescriptiveScore(nextRubric, q.difficulty);
  };

  const onDraftChange = (questionId: string, text: string) => {
    setDrafts((d) => ({ ...d, [questionId]: text }));
    setProgress(saveQuizDraft(progress, lessonId, questionId, text));
  };

  const showFinalSummary = scoreBarVisible && visibleGraded.length > 0;

  return (
    <div className="quiz-runner">
      <header className="quiz-header">
        <h2>{title}</h2>
        <div className="difficulty-filters">
          {(["all", "easy", "medium", "hard"] as const).map((d) => (
            <button
              key={d}
              type="button"
              className={filter === d ? "active" : ""}
              onClick={() => setFilter(d)}
            >
              {d === "all" ? "All" : d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </header>

      {scoreBarVisible && (
        <div className="score-bar" role="status" aria-live="polite">
          <div className="score-summary">
            {DIFFICULTIES.map((d, i) => {
              const part = formatDifficultyScore(d);
              if (part === null) return null;
              const label = d.charAt(0).toUpperCase() + d.slice(1);
              return (
                <span key={d}>
                  {i > 0 ? " · " : ""}
                  {label} {part}
                </span>
              );
            })}
            {rubricRollup.total > 0 && (
              <span className="score-rubric-total">
                {" "}
                · {rubricRollup.checked}/{rubricRollup.total} rubric points
              </span>
            )}
          </div>
        </div>
      )}

      {mcqs.length > 0 && (
        <section>
          <div className="quiz-section-head">
            <h3>Multiple choice</h3>
            <div className="mcq-actions">
              <span className="answered-count" aria-live="polite">
                {answeredVisible} of {visibleMcqTotal} answered
              </span>
              <button
                type="button"
                className="btn-primary"
                disabled={!canCheck}
                onClick={checkAnswers}
              >
                Check answers
              </button>
            </div>
          </div>

          {showFinalSummary && (
            <div className="quiz-final-summary">
              <p>
                You scored {visibleCorrect} of {visibleGraded.length} on the
                questions you checked
                {visibleWrong.length > 0
                  ? ` (${visibleWrong.length} to retry)`
                  : "."}
              </p>
              {visibleWrong.length > 0 && (
                <button
                  type="button"
                  className="btn-secondary retry-wrong"
                  onClick={retryWrongOnes}
                >
                  Retry wrong ones
                </button>
              )}
            </div>
          )}

          {mcqs.map((q) => (
            <div
              key={q.id}
              ref={(el) => {
                cardRefs.current[q.id] = el;
              }}
            >
              <McqCard
                question={q}
                selected={mcqAnswers[q.id]}
                submitted={!!mcqSubmitted[q.id]}
                explExpanded={!!explExpanded[q.id]}
                onToggleExpl={() =>
                  setExplExpanded({
                    ...explExpanded,
                    [q.id]: !explExpanded[q.id],
                  })
                }
                onSelect={(opt) =>
                  setMcqAnswers({ ...mcqAnswers, [q.id]: opt })
                }
              />
            </div>
          ))}
        </section>
      )}

      {descriptors.length > 0 && (
        <section>
          <h3>Descriptive</h3>
          {descriptors.map((q) => {
            const rub = rubricRow(q, rubricChecked);
            const rubChecked = rub.filter(Boolean).length;
            return (
              <DescriptiveCard
                key={q.id}
                question={q}
                draft={drafts[q.id] ?? ""}
                revealed={!!descRevealed[q.id]}
                checked={rub}
                rubricPointsLabel={`${rubChecked}/${q.rubric.length} rubric points`}
                onDraftChange={(text) => onDraftChange(q.id, text)}
                onReveal={() =>
                  setDescRevealed({ ...descRevealed, [q.id]: true })
                }
                onToggleRubric={(i) => toggleRubric(q, i)}
              />
            );
          })}
        </section>
      )}

      {allDescriptive.length > 0 && (
        <>
          <AiReviewCallout
            report={aiReport}
            prompt="Done writing? Submit your descriptive answers and get them checked by AI."
            onStart={() => setAiOpen("start")}
            onView={() => setAiOpen("result")}
          />
          <AiReviewDialog
            open={aiOpen}
            onClose={() => setAiOpen(false)}
            getSheet={() => ({
              sheetId,
              title,
              questions: allDescriptive,
              answers: drafts,
              context: getContext?.() ?? "",
            })}
            questions={allDescriptive}
            answers={drafts}
            report={aiReport}
            onReport={setAiReport}
          />
        </>
      )}

      {onComplete && (
        <footer className="quiz-footer">
          <button type="button" className="btn-primary" onClick={onComplete}>
            Mark lesson complete
          </button>
        </footer>
      )}
    </div>
  );
}

/** One flag per rubric item, even if the saved row predates a rubric edit. */
function rubricRow(
  q: DescriptiveQuestion,
  checks: Record<string, boolean[]>
): boolean[] {
  const saved = checks[q.id] ?? [];
  return q.rubric.map((_, i) => saved[i] === true);
}

function McqCard({
  question,
  selected,
  submitted,
  explExpanded,
  onToggleExpl,
  onSelect,
}: {
  question: McqQuestion;
  selected?: string;
  submitted: boolean;
  explExpanded: boolean;
  onToggleExpl: () => void;
  onSelect: (id: string) => void;
}) {
  const shuffled = useMemo(
    () => stableShuffle(question.options, question.id),
    [question.options, question.id]
  );

  const otherWithExpl = shuffled.filter((opt) => {
    if (!submitted) return false;
    if (opt.id === question.answer || opt.id === selected) return false;
    return !!question.explanations[opt.id];
  });

  return (
    <div className={`question-card mcq ${submitted ? "submitted" : ""}`}>
      <p className="q-meta">
        <span className={`pill ${question.difficulty}`}>
          {question.difficulty}
        </span>
      </p>
      <p className="q-text">{question.question}</p>
      <ul className="options">
        {shuffled.map((opt) => {
          const isCorrect = opt.id === question.answer;
          const isSelected = selected === opt.id;
          const classes = ["option-card"];
          if (!submitted && isSelected) classes.push("selected");
          if (submitted) {
            if (isCorrect) classes.push("correct");
            else if (isSelected) classes.push("wrong");
          }

          const showPrimaryExpl =
            submitted &&
            (isCorrect || isSelected) &&
            question.explanations[opt.id];

          return (
            <li key={opt.id}>
              <label className={classes.join(" ")} style={{ minHeight: 44 }}>
                <input
                  type="radio"
                  name={question.id}
                  checked={isSelected}
                  disabled={submitted}
                  onChange={() => onSelect(opt.id)}
                />
                <span className="option-text">{opt.text}</span>
                {submitted && isSelected && (
                  <span
                    className={`answer-badge ${isCorrect ? "correct-badge" : "wrong-badge"}`}
                  >
                    {isCorrect ? "✓ Your answer" : "✗ Your answer"}
                  </span>
                )}
                {submitted && isCorrect && !isSelected && (
                  <span className="answer-badge correct-badge">
                    ✓ Correct answer
                  </span>
                )}
              </label>
              {showPrimaryExpl && (
                <p className="explanation">{question.explanations[opt.id]}</p>
              )}
            </li>
          );
        })}
      </ul>
      {submitted && otherWithExpl.length > 0 && (
        <div className="expl-other">
          <button
            type="button"
            className="expl-toggle"
            aria-expanded={explExpanded}
            onClick={onToggleExpl}
          >
            Why not the others?
          </button>
          {explExpanded && (
            <ul className="expl-other-list">
              {otherWithExpl.map((opt) => (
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

function DescriptiveCard({
  question,
  draft,
  revealed,
  checked,
  rubricPointsLabel,
  onDraftChange,
  onReveal,
  onToggleRubric,
}: {
  question: DescriptiveQuestion;
  draft: string;
  revealed: boolean;
  checked: boolean[];
  rubricPointsLabel: string;
  onDraftChange: (text: string) => void;
  onReveal: () => void;
  onToggleRubric: (index: number) => void;
}) {
  return (
    <div className="question-card descriptive">
      <p className="q-meta">
        <span className={`pill ${question.difficulty}`}>
          {question.difficulty}
        </span>
      </p>
      <p className="q-text">{question.question}</p>
      <textarea
        className="descriptive-input"
        rows={4}
        placeholder="Write your answer, then reveal the model answer…"
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
      />
      {!revealed ? (
        <button type="button" className="btn-secondary" onClick={onReveal}>
          Reveal model answer
        </button>
      ) : (
        <div className="answer-compare">
          <div className="answer-compare-col">
            <h4>Your answer</h4>
            <p className="learner-answer">
              {draft.trim() ? draft : <em>No answer written yet.</em>}
            </p>
          </div>
          <div className="answer-compare-col">
            <h4>Model answer</h4>
            <p>{question.modelAnswer}</p>
          </div>
        </div>
      )}
      {revealed && (
        <>
          <h4>Self-check rubric</h4>
          <ul className="rubric">
            {question.rubric.map((item, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={() => onToggleRubric(i)}
                  />
                  {item}
                </label>
              </li>
            ))}
          </ul>
          <p className="rubric-points">{rubricPointsLabel}</p>
        </>
      )}
    </div>
  );
}