import { Link } from "react-router-dom";
import { getAllModules, getFinalExam } from "../lib/content";
import { AssessmentRunner, toExamScore } from "../components/AssessmentRunner";
import { Arrow } from "../components/Arrow";
import { useProgress } from "../hooks/useProgress";
import { getLessonProgress } from "../lib/progress";
import { isFinalExamUnlocked } from "../lib/stats";

export function FinalExamPage() {
  const { progress, setProgress, setUnlockOverride } = useProgress();
  const exam = getFinalExam();
  const unlocked = isFinalExamUnlocked(progress);

  if (!exam) return <p>Final exam file not found.</p>;

  const incompleteLessons = getAllModules().flatMap((mod) =>
    mod.lessons
      .filter((l) => !getLessonProgress(progress, l.id).completed)
      .map((l) => ({ mod, lesson: l }))
  );

  return (
    <div className="page exam-page">
      <p className="breadcrumb">
        <Link to="/">Dashboard</Link>
      </p>
      <h1>{exam.title}</h1>
      {!unlocked ? (
        <div className="exam-locked">
          <p className="locked-msg">
            Finish every module lesson to unlock the final exam.
          </p>
          {incompleteLessons.length > 0 && (
            <>
              <h2>Incomplete lessons</h2>
              <ul className="incomplete-lesson-list">
                {incompleteLessons.map(({ mod, lesson }) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/module/${mod.slug}/lesson/${lesson.slug}`}
                    >
                      {mod.title} <Arrow dir="right" /> {lesson.title}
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
            attemptKey={`exam:${exam.id}`}
            legacyKey={exam.id}
            title={exam.title}
            questions={exam.questions}
            examTools
            onFinish={(summary) => setProgress({ ...progress, finalExam: toExamScore(summary) })}
          />
        </>
      )}
    </div>
  );
}