/** Shared content contract for System Design Mastery Course */

export type Difficulty = "easy" | "medium" | "hard";
export type QuestionType = "mcq" | "descriptive";

export interface Chapter {
  index: number;
  slug: string;
  title: string;
  start: string;
  end: string;
  module: string;
}

export interface ModuleMeta {
  id: string;
  slug: string;
  title: string;
  description: string;
  order: number;
  lessons: LessonMeta[];
  examPath: string;
}

export interface LessonMeta {
  id: string;
  slug: string;
  title: string;
  order: number;
  /** Chapter slugs from scripts/chapters.json; empty for career-extra lessons */
  clips: string[];
  estimatedMinutes: number;
  lessonPath: string;
  quizPath: string;
}

export interface McqOption {
  id: string;
  text: string;
}

export interface McqQuestion {
  id: string;
  type: "mcq";
  difficulty: Difficulty;
  question: string;
  options: McqOption[];
  /** option id of the correct answer */
  answer: string;
  /** explanation per option id, plus optional overall note */
  explanations: Record<string, string>;
  tags?: string[];
}

export interface DescriptiveQuestion {
  id: string;
  type: "descriptive";
  difficulty: Difficulty;
  question: string;
  modelAnswer: string;
  /** checklist items for self-grading */
  rubric: string[];
  tags?: string[];
}

export type Question = McqQuestion | DescriptiveQuestion;

export interface QuizFile {
  lessonId: string;
  title: string;
  questions: Question[];
}

export interface ExamFile {
  id: string;
  title: string;
  description: string;
  /** module id or "final" */
  scope: string;
  questions: Question[];
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface ChapterTranscript {
  slug: string;
  title: string;
  segments: TranscriptSegment[];
}

/** Progress persisted in localStorage */
export interface ClipProgress {
  positionSec: number;
  watched: boolean;
}

export interface LessonProgress {
  /** True once every clip of the lesson is watched */
  watched: boolean;
  videoPositionSec: number;
  clips?: Record<string, ClipProgress>;
  quizScores: Partial<Record<Difficulty, { correct: number; total: number; at: string }>>;
  descriptiveSelfScores: Partial<
    Record<Difficulty, { checked: number; total: number; at: string }>
  >;
  /** Draft answers for descriptive questions (questionId -> text) */
  quizDrafts?: Record<string, string>;
  /** Ticked self-check rubric items (questionId -> one flag per rubric item) */
  rubricChecks?: Record<string, boolean[]>;
  completed: boolean;
}

export interface LastVisited {
  moduleSlug: string;
  lessonSlug: string;
  lessonId: string;
  clipSlug?: string;
  positionSec?: number;
  at: string;
}

export interface CourseProgress {
  /** v1 = original; v2 = lastVisited, drafts, videoSpeed, settings */
  version: 1 | 2;
  lessons: Record<string, LessonProgress>;
  moduleExams: Record<
    string,
    { mcqCorrect: number; mcqTotal: number; descriptiveChecked: number; descriptiveTotal: number; at: string }
  >;
  finalExam?: {
    mcqCorrect: number;
    mcqTotal: number;
    descriptiveChecked: number;
    descriptiveTotal: number;
    at: string;
  };
  unlockOverride?: boolean;
  lastVisited?: LastVisited;
  /** Global playback rate remembered across clips */
  videoSpeed?: number;
}

export function emptyLessonProgress(): LessonProgress {
  return {
    watched: false,
    videoPositionSec: 0,
    quizScores: {},
    descriptiveSelfScores: {},
    quizDrafts: {},
    completed: false,
  };
}
