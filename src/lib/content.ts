import type {
  ChapterTranscript,
  ExamFile,
  ModuleMeta,
  QuizFile,
} from "../types";

const moduleEntries = import.meta.glob("../../content/modules/*/module.json", {
  eager: true,
  import: "default",
}) as Record<string, ModuleMeta>;

const lessonMdEntries = import.meta.glob(
  "../../content/modules/*/lessons/*.md",
  { query: "?raw", import: "default", eager: true }
) as Record<string, string>;

const quizEntries = import.meta.glob("../../content/modules/*/quizzes/*.json", {
  eager: true,
  import: "default",
}) as Record<string, QuizFile>;

const examEntries = import.meta.glob("../../content/modules/*/exams/*.json", {
  eager: true,
  import: "default",
}) as Record<string, ExamFile>;

const finalExamEntries = import.meta.glob("../../content/final-exam.json", {
  eager: true,
  import: "default",
}) as Record<string, ExamFile>;

const transcriptEntries = import.meta.glob("../../source/chapters/*.json", {
  eager: true,
  import: "default",
}) as Record<string, ChapterTranscript>;

function moduleSlugFromPath(path: string): string | null {
  const m = path.match(/content\/modules\/([^/]+)\//);
  return m?.[1] ?? null;
}

export function getAllModules(): ModuleMeta[] {
  return Object.entries(moduleEntries)
    .filter(([path]) => !path.includes("/_demo/"))
    .map(([path, meta]) => ({ ...meta, slug: meta.slug || moduleSlugFromPath(path)! }))
    .sort((a, b) => a.order - b.order);
}

export function getModuleBySlug(slug: string): ModuleMeta | undefined {
  return getAllModules().find((m) => m.slug === slug);
}

export function getLessonMarkdown(
  moduleSlug: string,
  lessonSlug: string
): string | undefined {
  const suffix = `content/modules/${moduleSlug}/lessons/${lessonSlug}.md`;
  const key = Object.keys(lessonMdEntries).find((k) => k.endsWith(suffix));
  return key ? lessonMdEntries[key] : undefined;
}

export function getQuizForLesson(
  moduleSlug: string,
  lessonSlug: string
): QuizFile | undefined {
  const mod = getModuleBySlug(moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  const quizFile = lesson.quizPath.split("/").pop();
  if (!quizFile) return undefined;
  const pathSuffix = `content/modules/${moduleSlug}/quizzes/${quizFile}`;
  const key = Object.keys(quizEntries).find((k) => k.endsWith(pathSuffix));
  return key ? quizEntries[key] : undefined;
}

export function getModuleExam(moduleId: string): ExamFile | undefined {
  const mod = getAllModules().find((m) => m.id === moduleId);
  if (!mod) return undefined;
  const pathSuffix = `content/modules/${mod.slug}/exams/module.json`;
  const key = Object.keys(examEntries).find((k) => k.endsWith(pathSuffix));
  return key ? examEntries[key] : undefined;
}

export function getModuleExamBySlug(moduleSlug: string): ExamFile | undefined {
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return undefined;
  return getModuleExam(mod.id);
}

export function getFinalExam(): ExamFile | undefined {
  const key = Object.keys(finalExamEntries)[0];
  return key ? finalExamEntries[key] : undefined;
}

export function getTranscript(slug: string): ChapterTranscript | undefined {
  const suffix = `source/chapters/${slug}.json`;
  const key = Object.keys(transcriptEntries).find((k) => k.endsWith(suffix));
  return key ? transcriptEntries[key] : undefined;
}

export function totalLessonCount(): number {
  return getAllModules().reduce((n, m) => n + m.lessons.length, 0);
}

export function allLessonIds(): string[] {
  return getAllModules().flatMap((m) => m.lessons.map((l) => l.id));
}