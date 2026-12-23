import type { CourseProgress, Difficulty, LessonProgress } from "../types";
import { emptyLessonProgress } from "../types";
import { notifyLocalChange } from "./syncSignal";

const STORAGE_KEY = "system-design-mastery-progress";

/** Validates stored or imported progress; returns null if it isn't course progress. */
export function normalizeProgress(value: unknown): CourseProgress | null {
  if (!value || typeof value !== "object") return null;
  const parsed = value as CourseProgress;
  // Migrate v1 → v2 without wiping lesson scores
  if (parsed.version !== 1 && parsed.version !== 2) return null;
  return {
    version: 2,
    lessons: parsed.lessons ?? {},
    moduleExams: parsed.moduleExams ?? {},
    finalExam: parsed.finalExam,
    unlockOverride: parsed.unlockOverride,
    lastVisited: parsed.lastVisited,
    videoSpeed: parsed.videoSpeed ?? 1,
  };
}

export function loadProgress(): CourseProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { version: 2, lessons: {}, moduleExams: {} };
    }
    return normalizeProgress(JSON.parse(raw)) ?? { version: 2, lessons: {}, moduleExams: {} };
  } catch {
    return { version: 2, lessons: {}, moduleExams: {} };
  }
}

export function saveProgress(progress: CourseProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  notifyLocalChange();
}

export function resetProgress(): CourseProgress {
  const fresh: CourseProgress = { version: 2, lessons: {}, moduleExams: {} };
  saveProgress(fresh);
  return fresh;
}

export function getLessonProgress(
  progress: CourseProgress,
  lessonId: string
): LessonProgress {
  return progress.lessons[lessonId] ?? emptyLessonProgress();
}

export function updateLessonProgress(
  progress: CourseProgress,
  lessonId: string,
  patch: Partial<LessonProgress>
): CourseProgress {
  const current = getLessonProgress(progress, lessonId);
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: { ...current, ...patch },
    },
  };
}

export function recordMcqScore(
  progress: CourseProgress,
  lessonId: string,
  difficulty: Difficulty,
  correct: number,
  total: number
): CourseProgress {
  const lp = getLessonProgress(progress, lessonId);
  return updateLessonProgress(progress, lessonId, {
    quizScores: {
      ...lp.quizScores,
      [difficulty]: { correct, total, at: new Date().toISOString() },
    },
  });
}

export function recordDescriptiveSelfScore(
  progress: CourseProgress,
  lessonId: string,
  difficulty: Difficulty,
  checked: number,
  total: number,
  rubricChecks?: Record<string, boolean[]>
): CourseProgress {
  const lp = getLessonProgress(progress, lessonId);
  return updateLessonProgress(progress, lessonId, {
    descriptiveSelfScores: {
      ...lp.descriptiveSelfScores,
      [difficulty]: { checked, total, at: new Date().toISOString() },
    },
    ...(rubricChecks ? { rubricChecks } : {}),
  });
}

export function saveQuizDraft(
  progress: CourseProgress,
  lessonId: string,
  questionId: string,
  text: string
): CourseProgress {
  const lp = getLessonProgress(progress, lessonId);
  return updateLessonProgress(progress, lessonId, {
    quizDrafts: { ...lp.quizDrafts, [questionId]: text },
  });
}

export function setLastVisited(
  progress: CourseProgress,
  visit: NonNullable<CourseProgress["lastVisited"]>
): CourseProgress {
  return { ...progress, lastVisited: visit };
}
