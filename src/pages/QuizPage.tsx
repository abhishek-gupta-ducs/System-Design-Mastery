import { Link, useParams } from "react-router-dom";
import {
  getLessonMarkdown,
  getModuleBySlug,
  getQuizForLesson,
} from "../lib/content";
import { transcriptContext } from "../lib/aiReview";
import { QuizRunner } from "../components/QuizRunner";
import { Arrow } from "../components/Arrow";
import { useProgress } from "../hooks/useProgress";

export function QuizPage() {
  const { moduleSlug, lessonSlug } = useParams<{
    moduleSlug: string;
    lessonSlug: string;
  }>();
  const { patchLesson } = useProgress();

  if (!moduleSlug || !lessonSlug) return <p>Missing quiz.</p>;

  const mod = getModuleBySlug(moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  const quiz = getQuizForLesson(moduleSlug, lessonSlug);

  if (!mod || !lesson || !quiz) return <p>Quiz not found.</p>;

  return (
    <div className="page quiz-page">
      <p className="breadcrumb">
        <Link to={`/module/${moduleSlug}/lesson/${lessonSlug}`}>
          <Arrow dir="left" /> Back to lesson
        </Link>
      </p>
      <QuizRunner
        key={lesson.id}
        lessonId={lesson.id}
        title={quiz.title}
        questions={quiz.questions}
        onComplete={() => patchLesson(lesson.id, { completed: true })}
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