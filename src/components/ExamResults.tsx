import { useMemo } from "react";
import type { DescriptiveQuestion, Difficulty, Question } from "../types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

type Props = {
  questions: Question[];
  mcqAnswers: Record<string, string>;
  rubricChecked: Record<string, boolean[]>;
};

type DiffBucket = {
  mcqCorrect: number;
  mcqTotal: number;
  rubricChecked: number;
  rubricTotal: number;
};

function emptyBuckets(): Record<Difficulty, DiffBucket> {
  return {
    easy: { mcqCorrect: 0, mcqTotal: 0, rubricChecked: 0, rubricTotal: 0 },
    medium: { mcqCorrect: 0, mcqTotal: 0, rubricChecked: 0, rubricTotal: 0 },
    hard: { mcqCorrect: 0, mcqTotal: 0, rubricChecked: 0, rubricTotal: 0 },
  };
}

export function ExamResults({
  questions,
  mcqAnswers,
  rubricChecked,
}: Props) {
  const byDifficulty = useMemo(() => {
    const buckets = emptyBuckets();
    for (const q of questions) {
      const b = buckets[q.difficulty];
      if (q.type === "mcq") {
        b.mcqTotal += 1;
        if (mcqAnswers[q.id] === q.answer) b.mcqCorrect += 1;
      } else {
        const desc = q as DescriptiveQuestion;
        const checks = rubricChecked[q.id] ?? desc.rubric.map(() => false);
        b.rubricChecked += checks.filter(Boolean).length;
        b.rubricTotal += desc.rubric.length;
      }
    }
    return buckets;
  }, [questions, mcqAnswers, rubricChecked]);

  const tagRollup = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      if (!q.tags?.length) continue;
      for (const tag of q.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [questions]);

  const hasMcq = questions.some((q) => q.type === "mcq");
  const hasDesc = questions.some((q) => q.type === "descriptive");

  let mcqCorrect = 0;
  let mcqTotal = 0;
  let rubricCheckedTotal = 0;
  let rubricTotal = 0;
  for (const d of DIFFICULTIES) {
    mcqCorrect += byDifficulty[d].mcqCorrect;
    mcqTotal += byDifficulty[d].mcqTotal;
    rubricCheckedTotal += byDifficulty[d].rubricChecked;
    rubricTotal += byDifficulty[d].rubricTotal;
  }

  return (
    <div className="score-bar exam-results" role="status" aria-live="polite">
      <p className="exam-results-title">Exam results</p>
      <ul className="exam-results-by-diff">
        {DIFFICULTIES.map((d) => {
          const b = byDifficulty[d];
          if (b.mcqTotal === 0 && b.rubricTotal === 0) return null;
          const label = d.charAt(0).toUpperCase() + d.slice(1);
          const parts: string[] = [];
          if (b.mcqTotal > 0) {
            parts.push(`MCQ ${b.mcqCorrect}/${b.mcqTotal}`);
          }
          if (b.rubricTotal > 0) {
            parts.push(`Rubric ${b.rubricChecked}/${b.rubricTotal}`);
          }
          return (
            <li key={d}>
              <span className={`pill ${d}`}>{label}</span> {parts.join(" · ")}
            </li>
          );
        })}
      </ul>
      <p className="score-summary exam-results-total">
        {hasMcq && (
          <span>
            MCQ {mcqCorrect}/{mcqTotal}
          </span>
        )}
        {hasMcq && hasDesc && " · "}
        {hasDesc && (
          <span>
            Rubric {rubricCheckedTotal}/{rubricTotal}
          </span>
        )}
      </p>
      {tagRollup.length > 0 && (
        <div className="exam-tag-rollup">
          <span className="exam-tag-rollup-label">Topics covered:</span>
          <ul className="exam-tag-list">
            {tagRollup.map(([tag, count]) => (
              <li key={tag}>
                <span className="tag-pill">{tag}</span>
                <span className="tag-count">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}