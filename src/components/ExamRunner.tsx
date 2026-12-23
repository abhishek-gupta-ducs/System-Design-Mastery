import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  DescriptiveQuestion,
  ExamFile,
  McqQuestion,
  Question,
} from "../types";
import { useProgress } from "../hooks/useProgress";
import { stableShuffle } from "../lib/shuffle";
import type { CourseProgress } from "../types";
import { ExamResults } from "./ExamResults";
import { deleteReview, loadReview, type ReviewReport } from "../lib/aiReview";
import {
  clearExamAttempt,
  loadExamAttempt,
  saveExamAttempt,
} from "../lib/examAttempt";
import { AiReviewCallout, AiReviewDialog, type AiReviewOpen } from "./AiReview";

type Props = {
  exam: ExamFile;
  storageKey: "module" | "final";
  moduleId?: string;
  /** Course material included in the AI answer sheet. */
  getContext?: () => string;
};

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function isAnswered(
  q: Question,
  mcqAnswers: Record<string, string>,
  drafts: Record<string, string>,
  rubricChecked: Record<string, boolean[]>
): boolean {
  if (q.type === "mcq") return !!mcqAnswers[q.id];
  if ((drafts[q.id] ?? "").trim().length > 0) return true;
  const rub = rubricChecked[q.id];
  return !!rub?.some(Boolean);
}

export function ExamRunner({ exam, storageKey, moduleId, getContext }: Props) {
  const { progress, setProgress } = useProgress();
  const descriptors = useMemo(
    () =>
      exam.questions.filter(
        (q): q is DescriptiveQuestion => q.type === "descriptive"
      ),
    [exam.questions]
  );

  const [saved] = useState(() => loadExamAttempt(exam.id));
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>(
    saved?.mcqAnswers ?? {}
  );
  const [submitted, setSubmitted] = useState(saved?.submitted ?? false);
  const [descRevealed, setDescRevealed] = useState<Record<string, boolean>>(
    saved?.descRevealed ?? {}
  );
  const [rubricChecked, setRubricChecked] = useState<Record<string, boolean[]>>(
    saved?.rubricChecked ?? {}
  );
  const [drafts, setDrafts] = useState<Record<string, string>>(
    saved?.drafts ?? {}
  );

  useEffect(() => {
    saveExamAttempt(exam.id, {
      mcqAnswers,
      drafts,
      rubricChecked,
      descRevealed,
      submitted,
    });
  }, [exam.id, mcqAnswers, drafts, rubricChecked, descRevealed, submitted]);
  const [explExpanded, setExplExpanded] = useState<Record<string, boolean>>({});
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const sheetId = `exam:${exam.id}`;
  const [aiOpen, setAiOpen] = useState<AiReviewOpen>(false);
  const [aiReport, setAiReport] = useState<ReviewReport | undefined>(() =>
    loadReview(sheetId)
  );

  useEffect(() => {
    if (!timerEnabled || submitted) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerEnabled, submitted]);

  const answeredCount = useMemo(
    () =>
      exam.questions.filter((q) =>
        isAnswered(q, mcqAnswers, drafts, rubricChecked)
      ).length,
    [exam.questions, mcqAnswers, drafts, rubricChecked]
  );

  const scrollToQuestion = useCallback((questionId: string) => {
    requestAnimationFrame(() => {
      cardRefs.current[questionId]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  const onDraftChange = useCallback((questionId: string, text: string) => {
    setDrafts((d) => ({ ...d, [questionId]: text }));
  }, []);

  const submitExam = () => {
    const mcqs = exam.questions.filter(
      (q): q is McqQuestion => q.type === "mcq"
    );
    let mcqCorrect = 0;
    for (const q of mcqs) {
      if (mcqAnswers[q.id] === q.answer) mcqCorrect += 1;
    }
    let descriptiveChecked = 0;
    let descriptiveTotal = 0;
    for (const q of descriptors) {
      const checks = rubricChecked[q.id] ?? q.rubric.map(() => false);
      descriptiveChecked += checks.filter(Boolean).length;
      descriptiveTotal += q.rubric.length;
    }
    const at = new Date().toISOString();
    const payload = {
      mcqCorrect,
      mcqTotal: mcqs.length,
      descriptiveChecked,
      descriptiveTotal,
      at,
    };
    let next: CourseProgress;
    if (storageKey === "final") {
      next = { ...progress, finalExam: payload };
    } else if (moduleId) {
      next = {
        ...progress,
        moduleExams: { ...progress.moduleExams, [moduleId]: payload },
      };
    } else {
      return;
    }
    setProgress(next);
    setSubmitted(true);
    if (descriptors.length > 0) setAiOpen("start");
  };

  const handleRetake = () => {
    const ok = window.confirm(
      "Start a fresh attempt? Your answers on this page will be cleared. Your saved score stays until you submit again."
    );
    if (!ok) return;
    clearExamAttempt(exam.id);
    deleteReview(sheetId);
    setMcqAnswers({});
    setDrafts({});
    setRubricChecked({});
    setDescRevealed({});
    setExplExpanded({});
    setAiReport(undefined);
    setElapsedSec(0);
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitClick = () => {
    const ok = window.confirm(
      "Submit your exam? You will not be able to change your answers afterward."
    );
    if (!ok) return;
    submitExam();
  };

  return (
    <div className="exam-runner">
      <p className="exam-desc">{exam.description}</p>

      <div className="exam-toolbar">
        <label className="exam-timer-toggle">
          <input
            type="checkbox"
            checked={timerEnabled}
            disabled={submitted}
            onChange={(e) => setTimerEnabled(e.target.checked)}
          />
          Show timer
        </label>
        {timerEnabled && (
          <span className="exam-timer" aria-live="off">
            {formatElapsed(elapsedSec)}
          </span>
        )}
        <span className="answered-count" aria-live="polite">
          {answeredCount} of {exam.questions.length} answered
        </span>
      </div>

      <nav
        className="exam-question-nav"
        aria-label="Question navigator"
      >
        {exam.questions.map((q, index) => {
          const answered = isAnswered(q, mcqAnswers, drafts, rubricChecked);
          return (
            <button
              key={q.id}
              type="button"
              className={answered ? "answered" : ""}
              aria-label={`Question ${index + 1}${
                answered ? ", answered" : ", unanswered"
              }`}
              onClick={() => scrollToQuestion(q.id)}
            >
              {index + 1}
            </button>
          );
        })}
      </nav>

      {submitted && (
        <ExamResults
          questions={exam.questions}
          mcqAnswers={mcqAnswers}
          rubricChecked={rubricChecked}
        />
      )}

      {submitted && descriptors.length > 0 && (
        <AiReviewCallout
          report={aiReport}
          prompt="Get your descriptive answers checked by AI for a score and feedback."
          onStart={() => setAiOpen("start")}
          onView={() => setAiOpen("result")}
        />
      )}

      {descriptors.length > 0 && (
        <AiReviewDialog
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          getSheet={() => ({
            sheetId,
            title: exam.title,
            questions: descriptors,
            answers: drafts,
            context: getContext?.() ?? "",
          })}
          questions={descriptors}
          answers={drafts}
          report={aiReport}
          onReport={setAiReport}
        />
      )}

      {exam.questions.map((q) => (
        <div
          key={q.id}
          ref={(el) => {
            cardRefs.current[q.id] = el;
          }}
          id={`exam-q-${q.id}`}
        >
          {q.type === "mcq" ? (
            <ExamMcqCard
              question={q}
              selected={mcqAnswers[q.id]}
              submitted={submitted}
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
          ) : (
            <ExamDescriptiveCard
              question={q}
              draft={drafts[q.id] ?? ""}
              revealed={!!descRevealed[q.id]}
              submitted={submitted}
              checked={rubricChecked[q.id] ?? q.rubric.map(() => false)}
              onDraftChange={(text) => onDraftChange(q.id, text)}
              onReveal={() =>
                setDescRevealed({ ...descRevealed, [q.id]: true })
              }
              onToggleRubric={(i) => {
                const prev =
                  rubricChecked[q.id] ?? q.rubric.map(() => false);
                const next = [...prev];
                next[i] = !next[i];
                setRubricChecked({ ...rubricChecked, [q.id]: next });
              }}
            />
          )}
        </div>
      ))}

      {submitted ? (
        <button type="button" className="btn-secondary" onClick={handleRetake}>
          Retake exam
        </button>
      ) : (
        <button type="button" className="btn-primary" onClick={handleSubmitClick}>
          Submit exam
        </button>
      )}
    </div>
  );
}

function QuestionMeta({
  difficulty,
  tags,
}: {
  difficulty: string;
  tags?: string[];
}) {
  return (
    <p className="q-meta">
      <span className={`pill ${difficulty}`}>{difficulty}</span>
      {tags?.map((tag) => (
        <span key={tag} className="tag-pill">
          {tag}
        </span>
      ))}
    </p>
  );
}

function ExamMcqCard({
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
      <QuestionMeta difficulty={question.difficulty} tags={question.tags} />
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
                    className={`answer-badge ${
                      isCorrect ? "correct-badge" : "wrong-badge"
                    }`}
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

function ExamDescriptiveCard({
  question,
  draft,
  revealed,
  submitted,
  checked,
  onDraftChange,
  onReveal,
  onToggleRubric,
}: {
  question: DescriptiveQuestion;
  draft: string;
  revealed: boolean;
  submitted: boolean;
  checked: boolean[];
  onDraftChange: (text: string) => void;
  onReveal: () => void;
  onToggleRubric: (index: number) => void;
}) {
  const rubChecked = checked.filter(Boolean).length;

  return (
    <div className="question-card descriptive">
      <QuestionMeta difficulty={question.difficulty} tags={question.tags} />
      <p className="q-text">{question.question}</p>
      <textarea
        className="descriptive-input"
        rows={5}
        placeholder="Write your answer…"
        value={draft}
        disabled={submitted}
        onChange={(e) => onDraftChange(e.target.value)}
      />
      {!revealed ? (
        <button type="button" className="btn-secondary" onClick={onReveal}>
          Reveal model answer
        </button>
      ) : (
        <div className="model-answer">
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
          <h4>Self-check rubric</h4>
          <ul className="rubric">
            {question.rubric.map((item, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    disabled={submitted}
                    onChange={() => onToggleRubric(i)}
                  />
                  {item}
                </label>
              </li>
            ))}
          </ul>
          <p className="rubric-points">
            {rubChecked}/{question.rubric.length} rubric points
          </p>
        </div>
      )}
    </div>
  );
}