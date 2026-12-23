export type ExamAttempt = {
  mcqAnswers: Record<string, string>;
  drafts: Record<string, string>;
  rubricChecked: Record<string, boolean[]>;
  descRevealed: Record<string, boolean>;
  submitted: boolean;
};

const STORE_KEY = "system-design-mastery-exam-attempts";

function readAll(): Record<string, ExamAttempt> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, ExamAttempt>) : {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, ExamAttempt>): void {
  try {
    if (Object.keys(all).length === 0) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    // Storage full or disabled; the attempt still works for this visit.
  }
}

export function loadExamAttempt(examId: string): ExamAttempt | undefined {
  const attempt = readAll()[examId];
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
  const all = readAll();
  if (isEmpty(attempt)) delete all[examId];
  else all[examId] = attempt;
  writeAll(all);
}

export function clearExamAttempt(examId: string): void {
  const all = readAll();
  delete all[examId];
  writeAll(all);
}

export function clearAllExamAttempts(): void {
  writeAll({});
}
