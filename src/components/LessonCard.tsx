import { Link } from "react-router-dom";
import type { LessonMeta, ModuleMeta } from "../types";
import {
  formatDuration,
  lessonSummary,
  lessonVideoSec,
  quizQuestionCount,
  type LessonState,
} from "../lib/lessonMeta";

const STATE_LABEL: Record<LessonState, string> = {
  done: "Completed",
  started: "In progress",
  new: "Notes and quiz",
};

export function LessonCard({
  mod,
  lesson,
  index,
  state,
}: {
  mod: ModuleMeta;
  lesson: LessonMeta;
  index: number;
  state: LessonState;
}) {
  const videoSec = lessonVideoSec(lesson);
  const quizCount = quizQuestionCount(mod.slug, lesson.slug);

  return (
    <Link
      to={`/module/${mod.slug}/lesson/${lesson.slug}`}
      className={`lesson-card state-${state}`}
    >
      <span className="lesson-card-index" aria-hidden="true">
        {state === "done" ? "✓" : index}
      </span>
      <span className="lesson-card-body">
        <span className="lesson-card-title">{lesson.title}</span>
        <span className="lesson-card-summary">
          {lessonSummary(mod.slug, lesson.slug)}
        </span>
      </span>
      <span className="lesson-card-meta">
        <span className="mono">
          {videoSec > 0 ? formatDuration(videoSec) : `${lesson.estimatedMinutes}m read`}
        </span>
        <span className={`lesson-card-state state-${state}`}>
          {state !== "started" && <span aria-hidden="true">✓ </span>}
          {state === "new" && quizCount === 0 ? "Notes" : STATE_LABEL[state]}
        </span>
      </span>
      <span className="lesson-card-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path d="M8 5.5v13l10.5-6.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
