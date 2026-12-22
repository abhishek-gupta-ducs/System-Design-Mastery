import { useCallback, useSyncExternalStore } from "react";
import type { CourseProgress, LastVisited, LessonProgress } from "../types";
import {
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
    setUnlockOverride,
    recordVisit,
    setVideoSpeed,
    resetAllProgress,
  };
}
