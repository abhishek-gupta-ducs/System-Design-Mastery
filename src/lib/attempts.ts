import { loadReview, type ReviewReport } from "./aiReview";
import { notifyLocalChange } from "./syncSignal";

export type AttemptPhase = "mcq" | "descriptive";

/** An attempt the learner has started but not finished. */
export type AttemptDraft = {
  phase: AttemptPhase;
  mcqAnswers: Record<string, string>;
  drafts: Record<string, string>;
};

/** The last finished attempt; kept until a new attempt is finished. */
export type AttemptResult = {
  mcqAnswers: Record<string, string>;
  drafts: Record<string, string>;
  review?: ReviewReport;
  finishedAt: string;
};

export type AttemptRecord = {
  current?: AttemptDraft;
  result?: AttemptResult;
};

const STORE_KEY = "system-design-mastery-exam-attempts";

/** Raw store; entries may still be in the pre-redesign exam shape until opened. */
export function readAllAttempts(): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function writeAllAttempts(all: Record<string, unknown>): void {
  try {
    if (Object.keys(all).length === 0) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    // Storage full or disabled; the attempt still works for this visit.
  }
  notifyLocalChange();
}

function strings(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string")
  );
}

function normalize(raw: unknown, key: string): AttemptRecord {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  if ("current" in r || "result" in r) {
    const out: AttemptRecord = {};
    const cur = r.current as Record<string, unknown> | undefined;
    if (cur && typeof cur === "object") {
      out.current = {
        phase: cur.phase === "descriptive" ? "descriptive" : "mcq",
        mcqAnswers: strings(cur.mcqAnswers),
        drafts: strings(cur.drafts),
      };
    }
    const res = r.result as Record<string, unknown> | undefined;
    if (res && typeof res === "object") {
      out.result = {
        mcqAnswers: strings(res.mcqAnswers),
        drafts: strings(res.drafts),
        review: (res.review as ReviewReport | undefined) ?? undefined,
        finishedAt: typeof res.finishedAt === "string" ? res.finishedAt : "",
      };
    }
    return out;
  }
  // Pre-redesign exam attempt: { mcqAnswers, drafts, submitted, ... }
  const mcqAnswers = strings(r.mcqAnswers);
  const drafts = strings(r.drafts);
  if (r.submitted === true) {
    return { result: { mcqAnswers, drafts, review: loadReview(key), finishedAt: "" } };
  }
  return { current: { phase: "mcq", mcqAnswers, drafts } };
}

export function loadAttempt(key: string, legacyKey?: string): AttemptRecord {
  const all = readAllAttempts();
  const raw = all[key] ?? (legacyKey ? all[legacyKey] : undefined);
  return normalize(raw, key);
}

function isBlank(draft: AttemptDraft, firstPhase: AttemptPhase): boolean {
  return (
    draft.phase === firstPhase &&
    Object.keys(draft.mcqAnswers).length === 0 &&
    Object.values(draft.drafts).every((text) => !text.trim())
  );
}

export function saveAttempt(
  key: string,
  record: AttemptRecord,
  firstPhase: AttemptPhase,
  legacyKey?: string
): void {
  const all = readAllAttempts();
  const toSave: AttemptRecord = { ...record };
  if (toSave.current && isBlank(toSave.current, firstPhase)) delete toSave.current;
  if (legacyKey) delete all[legacyKey];
  if (!toSave.current && !toSave.result) delete all[key];
  else all[key] = toSave;
  writeAllAttempts(all);
}

export function clearAllAttempts(): void {
  writeAllAttempts({});
}
