import { useCallback, useSyncExternalStore } from "react";
import type { CourseProgress, LastVisited, LessonProgress } from "../types";
import {
  getLessonProgress,
  loadProgress,
  resetProgress as resetProgressLib,
  saveProgress,
  setLastVisited,
  updateLessonProgress,
} from "../lib/progress";

let cached = loadProgress();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): CourseProgress {
  return cached;
}

/** Re-reads progress after something other than this hook rewrote storage. */
export function reloadProgress() {
  cached = loadProgress();
  emit();
}

function persist(next: CourseProgress) {
  cached = next;
  saveProgress(next);
  emit();
}

export function useProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const setProgress = useCallback((next: CourseProgress) => {
    persist(next);
  }, []);

  const patchLesson = useCallback(
    (lessonId: string, patch: Partial<LessonProgress>) => {
      persist(updateLessonProgress(cached, lessonId, patch));
    },
    []
  );

  /** Patch built from the latest stored lesson, safe for back-to-back updates. */
  const updateLesson = useCallback(
    (lessonId: string, makePatch: (current: LessonProgress) => Partial<LessonProgress>) => {
      const current = getLessonProgress(cached, lessonId);
      persist(updateLessonProgress(cached, lessonId, makePatch(current)));
    },
    []
  );

  const setUnlockOverride = useCallback((value: boolean) => {
    persist({ ...cached, unlockOverride: value });
  }, []);

  const recordVisit = useCallback((visit: LastVisited) => {
    persist(setLastVisited(cached, visit));
  }, []);

  const setVideoSpeed = useCallback((speed: number) => {
    persist({ ...cached, videoSpeed: speed });
  }, []);

  const resetAllProgress = useCallback(() => {
    persist(resetProgressLib());
  }, []);

  return {
    progress,
    setProgress,
    patchLesson,
    updateLesson,
    setUnlockOverride,
    recordVisit,
    setVideoSpeed,
    resetAllProgress,
  };
}
