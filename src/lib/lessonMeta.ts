import scriptsChapters from "../../scripts/chapters.json";
import type { Chapter, CourseProgress, LessonMeta, ModuleMeta } from "../types";
import { getAllModules, getLessonMarkdown, getQuizForLesson } from "./content";
import { parseLessonMarkdown } from "./parseLesson";
import { getLessonProgress } from "./progress";

const chapters = scriptsChapters as Chapter[];

export const COURSE_INSTRUCTOR = "Telusko";

const MODULE_TINTS = [
  "#5f5a8f",
  "#445eb2",
  "#9a5a22",
  "#7a4a6b",
  "#2f6b5e",
  "#16315c",
  "#8a6d1f",
  "#a0473b",
  "#3f6f66",
];

export function moduleTint(mod: Pick<ModuleMeta, "order">): string {
  return MODULE_TINTS[(mod.order - 1) % MODULE_TINTS.length];
}

function toSeconds(hms: string): number {
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

export function clipTitle(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  return chapters.find((c) => c.slug === slug)?.title ?? slug;
}

export function clipDurationSec(slug: string): number {
  const c = chapters.find((ch) => ch.slug === slug);
  return c ? toSeconds(c.end) - toSeconds(c.start) : 0;
}

export function lessonVideoSec(lesson: LessonMeta): number {
  return lesson.clips.reduce((sum, s) => sum + clipDurationSec(s), 0);
}

export function courseVideoSec(): number {
  return chapters.reduce((sum, c) => sum + toSeconds(c.end) - toSeconds(c.start), 0);
}

export function formatDuration(sec: number): string {
  const totalMin = Math.round(sec / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}

export function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .trim();
}

const summaryCache = new Map<string, string>();

/** First learning goal of the lesson, used as a one-line summary. */
export function lessonSummary(moduleSlug: string, lessonSlug: string): string {
  const key = `${moduleSlug}/${lessonSlug}`;
  const cached = summaryCache.get(key);
  if (cached !== undefined) return cached;
  const raw = getLessonMarkdown(moduleSlug, lessonSlug);
  let summary = "";
  if (raw) {
    const { body } = parseLessonMarkdown(raw);
    const goals = body.split(/^##\s+Learning goals\s*$/m)[1];
    const firstBullet = goals?.match(/^\s*[-*]\s+(.+)$/m)?.[1];
    const firstPara = body
      .split(/\n\s*\n/)
      .find((p) => p.trim() && !/^\s*[#>|`-]/.test(p));
    summary = stripInlineMarkdown(firstBullet ?? firstPara ?? "");
  }
  summaryCache.set(key, summary);
  return summary;
}

export function quizQuestionCount(moduleSlug: string, lessonSlug: string): number {
  return getQuizForLesson(moduleSlug, lessonSlug)?.questions.length ?? 0;
}

export type LessonState = "done" | "started" | "new";

export function lessonState(progress: CourseProgress, lesson: LessonMeta): LessonState {
  const lp = getLessonProgress(progress, lesson.id);
  if (lp.completed) return "done";
  const anyClip = Object.values(lp.clips ?? {}).some((c) => c.positionSec > 0 || c.watched);
  if (lp.watched || anyClip || lp.videoPositionSec > 0 || Object.keys(lp.quizScores).length > 0) {
    return "started";
  }
  return "new";
}

export function sortedLessons(mod: ModuleMeta): LessonMeta[] {
  return [...mod.lessons].sort((a, b) => a.order - b.order);
}

/** First lesson that is not complete, across the whole course. */
export function nextUpLesson(
  progress: CourseProgress
): { mod: ModuleMeta; lesson: LessonMeta } | undefined {
  for (const mod of getAllModules()) {
    for (const lesson of sortedLessons(mod)) {
      if (!getLessonProgress(progress, lesson.id).completed) return { mod, lesson };
    }
  }
  return undefined;
}
