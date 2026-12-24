import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  Schema,
  ThinkingLevel,
} from "firebase/ai";
import { app } from "./firebaseClient";
import { buildGradingPrompt, toReport, type GraderReply, type ReviewReport, type ReviewSheet } from "./aiReview";

/**
 * Tried in order. Every fact the grader needs is in the prompt, so the light model is enough
 * and answers in a few seconds. The larger free-tier model often stalls for 40s to minutes
 * (live traces: 1.34min, 2.98min, INTERNAL errors), so it is only the backup.
 */
const MODELS = [
  (import.meta.env.VITE_AI_MODEL as string | undefined) || "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
];

/** Per try. A stuck request would otherwise hold the student for minutes. */
const TIMEOUT_MS = 25_000;

/** The rubric and model answers carry the grading; course material is only background. */
const MAX_CONTEXT_CHARS = 12_000;

const replySchema = Schema.object({
  properties: {
    questions: Schema.array({
      items: Schema.object({
        properties: {
          label: Schema.string(),
          score: Schema.integer(),
          feedback: Schema.string(),
          missed: Schema.array({ items: Schema.string() }),
        },
      }),
    }),
    summary: Schema.string(),
  },
});

const ai = getAI(app, { backend: new GoogleAIBackend() });

function model(name: string) {
  return getGenerativeModel(
    ai,
    {
      model: name,
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
        responseSchema: replySchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    },
    { timeout: TIMEOUT_MS }
  );
}

function errorText(err: unknown): string {
  return String((err as { message?: string })?.message ?? err);
}

/** Model is busy: one more try on it is worth a short wait. */
function isBusy(err: unknown): boolean {
  return /OVERLOADED|\b503\b|UNAVAILABLE/i.test(errorText(err));
}

/** Model stalled or failed on Google's side: go straight to the next model. */
function isStalled(err: unknown): boolean {
  return /DEADLINE|INTERNAL|\b500\b|\b504\b|timeout|timed out|abort/i.test(errorText(err));
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function gradeSheet(sheet: ReviewSheet): Promise<ReviewReport> {
  const prompt = buildGradingPrompt({ ...sheet, context: sheet.context.slice(0, MAX_CONTEXT_CHARS) });
  let lastError: unknown;
  for (const name of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const started = performance.now();
      try {
        const result = await model(name).generateContent(prompt);
        const report = toReport(sheet, JSON.parse(result.response.text()) as GraderReply);
        if (import.meta.env.DEV) {
          console.info(`AI check: ${name} took ${((performance.now() - started) / 1000).toFixed(1)}s`);
        }
        return report;
      } catch (err) {
        lastError = err;
        if (import.meta.env.DEV) {
          console.warn(`AI check: ${name} failed after ${((performance.now() - started) / 1000).toFixed(1)}s`, err);
        }
        if (isStalled(err)) break;
        if (!isBusy(err)) throw err;
        if (attempt === 0) await wait(2000);
      }
    }
  }
  throw lastError;
}
