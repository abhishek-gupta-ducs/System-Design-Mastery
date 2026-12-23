import type { ClipProgress, CourseProgress, LessonProgress } from "../types";
import { emptyLessonProgress } from "../types";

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
