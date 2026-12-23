import { Link, useParams } from "react-router-dom";
import {
  getLessonMarkdown,
  getModuleBySlug,
  getQuizForLesson,
} from "../lib/content";
import { transcriptContext } from "../lib/aiReview";
import { sortedLessons } from "../lib/lessonMeta";
import {
  recordDescriptiveScore,
  recordMcqScore,
  updateLessonProgress,
} from "../lib/progress";
import { AssessmentRunner } from "../components/AssessmentRunner";
import { Arrow } from "../components/Arrow";
import { useProgress } from "../hooks/useProgress";
import type { Difficulty } from "../types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export function QuizPage() {
  const { moduleSlug, lessonSlug } = useParams<{
    moduleSlug: string;
    lessonSlug: string;
  }>();
  const { progress, setProgress } = useProgress();

  if (!moduleSlug || !lessonSlug) return <p>Missing quiz.</p>;

  const mod = getModuleBySlug(moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  const quiz = getQuizForLesson(moduleSlug, lessonSlug);

  if (!mod || !lesson || !quiz) return <p>Quiz not found.</p>;

  const lessons = sortedLessons(mod);
  const index = lessons.findIndex((l) => l.id === lesson.id);
  const prev = index > 0 ? lessons[index - 1] : undefined;
  const next = lessons[index + 1];
  const lessonUrl = (slug: string) => `/module/${moduleSlug}/lesson/${slug}`;

  return (
    <div className="page quiz-page">
      <p className="breadcrumb">
        <Link to={`/module/${moduleSlug}/lesson/${lessonSlug}`}>
          <Arrow dir="left" /> Back to lesson
        </Link>
      </p>
      <header className="quiz-header">
        <h2>{quiz.title}</h2>
      </header>
      <AssessmentRunner
        key={lesson.id}
        attemptKey={`quiz:${lesson.id}`}
        title={quiz.title}
        questions={quiz.questions}
        onFinish={(summary) => {
          let updated = progress;
          for (const d of DIFFICULTIES) {
            const mcq = summary.mcq[d];
            if (mcq.max > 0) updated = recordMcqScore(updated, lesson.id, d, mcq.score, mcq.max);
            const desc = summary.descriptive?.[d];
            if (desc && desc.max > 0) {
              updated = recordDescriptiveScore(updated, lesson.id, d, desc.score, desc.max);
            }
          }
          setProgress(updateLessonProgress(updated, lesson.id, { completed: true }));
        }}
        resultActions={
          <Link
            className="btn-secondary"
            to={next ? lessonUrl(next.slug) : `/module/${moduleSlug}/exam`}
          >
            {next ? "Next lesson" : "Module exam"} <Arrow dir="right" />
          </Link>
        }
        resultFooter={
          <nav className="lesson-nav assess-lesson-nav" aria-label="Lesson navigation">
            {prev ? (
              <Link to={lessonUrl(prev.slug)} className="nav-card">
                <span className="nav-card-label">Previous lesson</span>
                <span className="nav-card-title"><Arrow dir="left" /> {prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={lessonUrl(next.slug)} className="nav-card next">
                <span className="nav-card-label">Next lesson</span>
                <span className="nav-card-title">{next.title} <Arrow dir="right" /></span>
              </Link>
            ) : (
              <Link to={`/module/${moduleSlug}/exam`} className="nav-card next">
                <span className="nav-card-label">Finish the module</span>
                <span className="nav-card-title">Module exam <Arrow dir="right" /></span>
              </Link>
            )}
          </nav>
        }
        getContext={() =>
          [
            `--- Lesson notes: ${lesson.title} ---\n${
              getLessonMarkdown(moduleSlug, lessonSlug) ?? ""
            }`,
            transcriptContext(lesson.clips ?? []),
          ]
            .filter((part) => part.trim())
            .join("\n\n")
        }
      />
    </div>
  );
}
