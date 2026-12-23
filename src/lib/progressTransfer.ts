import type { ClipProgress, CourseProgress, LessonProgress } from "../types";
import { emptyLessonProgress } from "../types";
import { normalizeProgress } from "./progress";
import { downloadText, readStore, writeAllReviews, type ReviewReport } from "./aiReview";

const APP_ID = "system-design-mastery";
const FORMAT = 1;

type ExportFile = {
  app: typeof APP_ID;
  format: number;
  exportedAt: string;
  progress: CourseProgress;
  aiReviews: Record<string, ReviewReport>;
};

export type ImportedData = {
  exportedAt: string;
  progress: CourseProgress;
  aiReviews: Record<string, ReviewReport>;
};

export function exportProgress(progress: CourseProgress): void {
  const data: ExportFile = {
    app: APP_ID,
    format: FORMAT,
    exportedAt: new Date().toISOString(),
    progress,
    aiReviews: readStore(),
  };
  const stamp = data.exportedAt.slice(0, 16).replace("T", "_").replace(":", "-");
  downloadText(`sd-mastery-progress-${stamp}.json`, JSON.stringify(data, null, 2));
}

export function parseProgressFile(text: string): ImportedData | string {
  let data: Partial<ExportFile>;
  try {
    data = JSON.parse(text) as Partial<ExportFile>;
  } catch {
    return "That file isn't a progress export. Choose the .json file you exported.";
  }
  if (data.app !== APP_ID) {
    return "That file isn't a System Design Mastery progress export.";
  }
  if (typeof data.format !== "number" || data.format > FORMAT) {
    return "That export was made by a newer version of the site. Reload the page and try again.";
  }
  const progress = normalizeProgress(data.progress);
  if (!progress) return "The progress in that file is damaged and can't be imported.";
  return {
    exportedAt: data.exportedAt ?? "",
    progress,
    aiReviews: data.aiReviews && typeof data.aiReviews === "object" ? data.aiReviews : {},
  };
}

function later<T extends { at: string }>(a: T | undefined, b: T | undefined): T | undefined {
  if (!a) return b;
  if (!b) return a;
  return b.at > a.at ? b : a;
}

function mergeScores<T extends { at: string }>(
  a: Partial<Record<string, T>>,
  b: Partial<Record<string, T>>
): Partial<Record<string, T>> {
  const out: Partial<Record<string, T>> = { ...a };
  for (const [key, value] of Object.entries(b)) out[key] = later(out[key], value);
  return out;
}

function mergeClips(
  a: Record<string, ClipProgress> = {},
  b: Record<string, ClipProgress> = {}
): Record<string, ClipProgress> {
  const out = { ...a };
  for (const [slug, clip] of Object.entries(b)) {
    const mine = out[slug];
    out[slug] = mine
      ? {
          watched: mine.watched || clip.watched,
          positionSec: Math.max(mine.positionSec, clip.positionSec),
        }
      : clip;
  }
  return out;
}

function mergeLesson(a: LessonProgress, b: LessonProgress): LessonProgress {
  const drafts = { ...(a.quizDrafts ?? {}) };
  for (const [id, text] of Object.entries(b.quizDrafts ?? {})) {
    if (text.trim()) drafts[id] = text;
  }
  const clips = mergeClips(a.clips, b.clips);
  const rubricChecks = { ...(a.rubricChecks ?? {}), ...(b.rubricChecks ?? {}) };
  return {
    watched: a.watched || b.watched,
    videoPositionSec: Math.max(a.videoPositionSec, b.videoPositionSec),
    ...(Object.keys(clips).length > 0 ? { clips } : {}),
    quizScores: mergeScores(a.quizScores, b.quizScores),
    descriptiveSelfScores: mergeScores(a.descriptiveSelfScores, b.descriptiveSelfScores),
    quizDrafts: drafts,
    ...(Object.keys(rubricChecks).length > 0 ? { rubricChecks } : {}),
    completed: a.completed || b.completed,
  };
}

/**
 * Combines two devices' progress: anything done on either device counts, and
 * for scores and the resume point the most recent one wins.
 */
export function mergeProgress(local: CourseProgress, incoming: CourseProgress): CourseProgress {
  const lessons: Record<string, LessonProgress> = { ...local.lessons };
  for (const [id, lesson] of Object.entries(incoming.lessons)) {
    lessons[id] = mergeLesson(lessons[id] ?? emptyLessonProgress(), {
      ...emptyLessonProgress(),
      ...lesson,
    });
  }
  return {
    version: 2,
    lessons,
    moduleExams: mergeScores(local.moduleExams, incoming.moduleExams) as CourseProgress["moduleExams"],
    finalExam: later(local.finalExam, incoming.finalExam),
    unlockOverride: local.unlockOverride || incoming.unlockOverride || undefined,
    lastVisited: later(local.lastVisited, incoming.lastVisited),
    videoSpeed: local.videoSpeed ?? incoming.videoSpeed ?? 1,
  };
}

export function applyImportedReviews(incoming: Record<string, ReviewReport>, mode: "merge" | "replace") {
  if (mode === "replace") {
    writeAllReviews(incoming);
    return;
  }
  const out = { ...readStore() };
  for (const [id, report] of Object.entries(incoming)) {
    const mine = out[id];
    if (!mine || report.checkedAt > mine.checkedAt) out[id] = report;
  }
  writeAllReviews(out);
}
