import { notifyLocalChange } from "./syncSignal";

export type ExamAttempt = {
  mcqAnswers: Record<string, string>;
  drafts: Record<string, string>;
  rubricChecked: Record<string, boolean[]>;
  descRevealed: Record<string, boolean>;
  submitted: boolean;
};

const STORE_KEY = "system-design-mastery-exam-attempts";

export function readAllExamAttempts(): Record<string, ExamAttempt> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, ExamAttempt>) : {};
  } catch {
    return {};
  }
}

export function writeAllExamAttempts(all: Record<string, ExamAttempt>): void {
  try {
    if (Object.keys(all).length === 0) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    // Storage full or disabled; the attempt still works for this visit.
  }
  notifyLocalChange();
}

export function loadExamAttempt(examId: string): ExamAttempt | undefined {
  const attempt = readAllExamAttempts()[examId];
  if (!attempt || typeof attempt !== "object") return undefined;
  return {
    mcqAnswers: attempt.mcqAnswers ?? {},
    drafts: attempt.drafts ?? {},
    rubricChecked: attempt.rubricChecked ?? {},
    descRevealed: attempt.descRevealed ?? {},
    submitted: attempt.submitted === true,
  };
}

function isEmpty(attempt: ExamAttempt): boolean {
  return (
    !attempt.submitted &&
    Object.keys(attempt.mcqAnswers).length === 0 &&
    Object.values(attempt.drafts).every((text) => !text.trim()) &&
    Object.values(attempt.rubricChecked).every((row) => !row.some(Boolean)) &&
    Object.keys(attempt.descRevealed).length === 0
  );
}

export function saveExamAttempt(examId: string, attempt: ExamAttempt): void {
  const all = readAllExamAttempts();
  if (isEmpty(attempt)) delete all[examId];
  else all[examId] = attempt;
  writeAllExamAttempts(all);
}

export function clearExamAttempt(examId: string): void {
  const all = readAllExamAttempts();
  delete all[examId];
  writeAllExamAttempts(all);
}

export function clearAllExamAttempts(): void {
  writeAllExamAttempts({});
}
