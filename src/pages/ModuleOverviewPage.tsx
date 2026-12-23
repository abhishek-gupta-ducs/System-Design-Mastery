import { Link, useParams } from "react-router-dom";
import { getAllModules, getModuleBySlug } from "../lib/content";
import { useProgress } from "../hooks/useProgress";
import { getLessonProgress } from "../lib/progress";
import { isModuleExamUnlocked } from "../lib/stats";
import {
  formatDuration,
  lessonState,
  lessonVideoSec,
  moduleTint,
  sortedLessons,
} from "../lib/lessonMeta";
import { LessonCard } from "../components/LessonCard";
import { Arrow } from "../components/Arrow";
import { LessonCover } from "../components/LessonCover";

export function ModuleOverviewPage() {
  const { moduleSlug } = useParams<{ moduleSlug: string }>();
  const { progress } = useProgress();

  if (!moduleSlug) return <p>Missing module.</p>;

  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return <p>Module not found.</p>;

  const lessons = sortedLessons(mod);
  const videoSec = lessons.reduce((s, l) => s + lessonVideoSec(l), 0);
  const completedCount = lessons.filter(
    (l) => getLessonProgress(progress, l.id).completed
  ).length;
  const examUnlocked = isModuleExamUnlocked(progress, mod.id);
  const examDone = !!progress.moduleExams[mod.id];
  const moduleCount = getAllModules().length;

  return (
    <div className="page module-overview">
      <Link to="/" className="back-link">
        <Arrow dir="left" /> All modules
      </Link>

      <header className="module-hero">
        <LessonCover
          tint={moduleTint(mod)}
          label={String(mod.order).padStart(2, "0")}
          caption={`Module ${mod.order} of ${moduleCount}`}
          size="lg"
        />
        <div>
          <p className="meta-pill">
            {lessons.length} lessons · {formatDuration(videoSec)} video ·{" "}
            {completedCount}/{lessons.length} done
          </p>
          <h1 className="course-title">{mod.title}</h1>
          <p className="course-subtitle">{mod.description}</p>
        </div>
      </header>

      <div className="lesson-card-list">
        {lessons.map((lesson, i) => (
          <LessonCard
            key={lesson.id}
            mod={mod}
            lesson={lesson}
            index={i + 1}
            state={lessonState(progress, lesson)}
          />
        ))}
      </div>

      <section className="panel exam-panel">
        <div>
          <h2>Module exam</h2>
          <p className="muted">
            {examUnlocked
              ? examDone
                ? "You've attempted this exam. Retake it to improve your score."
                : "Every lesson is done. Test yourself on the whole module."
              : `Complete every lesson to unlock it (${completedCount}/${lessons.length} so far).`}
          </p>
        </div>
        {examUnlocked ? (
          <Link to={`/module/${moduleSlug}/exam`} className="btn-primary">
            {examDone ? "Retake exam" : "Take exam"}
          </Link>
        ) : (
          <span className="tag">Locked</span>
        )}
      </section>
    </div>
  );
}
