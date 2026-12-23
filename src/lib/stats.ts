import type { CourseProgress, Difficulty } from "../types";
import { getAllModules, totalLessonCount } from "./content";
import { getLessonProgress } from "./progress";

export type WeakArea = {
  lessonId: string;
  lessonTitle: string;
  moduleTitle: string;
  kind: "mcq" | "descriptive";
  difficulty: Difficulty;
  pct: number;
};

export function completionPercent(progress: CourseProgress): number {
  const total = totalLessonCount();
  if (total === 0) return 0;
  let done = 0;
  for (const mod of getAllModules()) {
    for (const lesson of mod.lessons) {
      if (getLessonProgress(progress, lesson.id).completed) done += 1;
    }
  }
  return Math.round((done / total) * 100);
}

export function moduleLessonsComplete(
  progress: CourseProgress,
  moduleId: string
): boolean {
  const mod = getAllModules().find((m) => m.id === moduleId);
  if (!mod) return false;
  return mod.lessons.every(
    (l) => getLessonProgress(progress, l.id).completed
  );
}

export function allModulesLessonsComplete(progress: CourseProgress): boolean {
  return getAllModules().every((m) => moduleLessonsComplete(progress, m.id));
}

export function isModuleExamUnlocked(
  progress: CourseProgress,
  moduleId: string
): boolean {
  if (import.meta.env.DEV && progress.unlockOverride) return true;
  return moduleLessonsComplete(progress, moduleId);
}

export function isFinalExamUnlocked(progress: CourseProgress): boolean {
  if (import.meta.env.DEV && progress.unlockOverride) return true;
  return allModulesLessonsComplete(progress);
}

export function weakAreas(progress: CourseProgress): WeakArea[] {
  const areas: WeakArea[] = [];
  for (const mod of getAllModules()) {
    for (const lesson of mod.lessons) {
      const lp = getLessonProgress(progress, lesson.id);
      for (const diff of ["easy", "medium", "hard"] as const) {
        const mcq = lp.quizScores[diff];
        if (mcq && mcq.total > 0) {
          areas.push({
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            moduleTitle: mod.title,
            kind: "mcq",
            difficulty: diff,
            pct: mcq.correct / mcq.total,
          });
        }
        const desc = lp.descriptiveSelfScores[diff];
        if (desc && desc.total > 0) {
          areas.push({
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            moduleTitle: mod.title,
            kind: "descriptive",
            difficulty: diff,
            pct: desc.checked / desc.total,
          });
        }
      }
    }
  }
  return areas.sort((a, b) => a.pct - b.pct).slice(0, 8);
}