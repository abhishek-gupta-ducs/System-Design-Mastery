import { Link, useParams } from "react-router-dom";
import {
  getLessonMarkdown,
  getModuleBySlug,
  getModuleExamBySlug,
} from "../lib/content";
import { transcriptContext } from "../lib/aiReview";
import { AssessmentRunner, toExamScore } from "../components/AssessmentRunner";
import { useProgress } from "../hooks/useProgress";
import { getLessonProgress } from "../lib/progress";
import { isModuleExamUnlocked } from "../lib/stats";

export function ModuleExamPage() {
  const { moduleSlug } = useParams<{ moduleSlug: string }>();
  const { progress, setProgress, setUnlockOverride } = useProgress();

  if (!moduleSlug) return <p>Missing module.</p>;

  const mod = getModuleBySlug(moduleSlug);
  const exam = getModuleExamBySlug(moduleSlug);

  if (!mod || !exam) return <p>Exam not found.</p>;

  const unlocked = isModuleExamUnlocked(progress, mod.id);
  const incompleteLessons = mod.lessons
    .filter((l) => !getLessonProgress(progress, l.id).completed)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="page exam-page">
      <p className="breadcrumb">
        <Link to="/">Dashboard</Link> /{" "}
        <Link to={`/module/${moduleSlug}`}>{mod.title}</Link>
      </p>
      <h1>{exam.title}</h1>
      {!unlocked ? (
        <div className="exam-locked">
          <p className="locked-msg">
            Complete all lessons in this module to unlock the exam.
          </p>
          {incompleteLessons.length > 0 && (
            <>
              <h2>Incomplete lessons</h2>
              <ul className="incomplete-lesson-list">
                {incompleteLessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/module/${moduleSlug}/lesson/${lesson.slug}`}
                    >
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {import.meta.env.DEV && (
            <button
              type="button"
              className="btn-secondary unlock-anyway"
              onClick={() => setUnlockOverride(true)}
            >
              Unlock anyway
            </button>
          )}
        </div>
      ) : (
        <>
        <p className="exam-desc">{exam.description}</p>
        <AssessmentRunner
          key={mod.id}
          attemptKey={`exam:${exam.id}`}
          legacyKey={exam.id}
          title={exam.title}
          questions={exam.questions}
          examTools
          onFinish={(summary) =>
            setProgress({
              ...progress,
              moduleExams: { ...progress.moduleExams, [mod.id]: toExamScore(summary) },
            })
          }
          getContext={() =>
            [...mod.lessons]
              .sort((a, b) => a.order - b.order)
              .map((lesson) =>
                lesson.clips.length > 0
                  ? transcriptContext(lesson.clips)
                  : `--- Lesson notes: ${lesson.title} ---\n${
                      getLessonMarkdown(mod.slug, lesson.slug) ?? ""
                    }`
              )
              .filter((part) => part.trim())
              .join("\n\n")
          }
        />
        </>
      )}
    </div>
  );
}