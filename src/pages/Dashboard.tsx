import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllModules, getModuleBySlug, totalLessonCount } from "../lib/content";
import { useProgress } from "../hooks/useProgress";
import { useAuth } from "../hooks/useAuth";
import { isFinalExamUnlocked, isModuleExamUnlocked, weakAreas } from "../lib/stats";
import { getLessonProgress } from "../lib/progress";
import { writeAllReviews } from "../lib/aiReview";
import { clearAllExamAttempts } from "../lib/examAttempt";
import {
  COURSE_INSTRUCTOR,
  clipTitle,
  courseVideoSec,
  formatClock,
  formatDuration,
  lessonState,
  lessonVideoSec,
  moduleTint,
  nextUpLesson,
  sortedLessons,
} from "../lib/lessonMeta";
import { LessonCard } from "../components/LessonCard";
import { Arrow } from "../components/Arrow";
import { LessonCover } from "../components/LessonCover";
import { SignInBanner } from "../components/SignInBanner";
import type { CourseProgress, ModuleMeta } from "../types";

function moduleDone(progress: CourseProgress, mod: ModuleMeta): number {
  return mod.lessons.filter((l) => getLessonProgress(progress, l.id).completed).length;
}

export function Dashboard() {
  const { progress, setUnlockOverride, resetAllProgress } = useProgress();
  const auth = useAuth();
  const modules = getAllModules();
  const totalLessons = totalLessonCount();
  const doneLessons = modules.reduce((n, m) => n + moduleDone(progress, m), 0);
  const finalUnlocked = isFinalExamUnlocked(progress);
  const weak = weakAreas(progress);

  const visit = progress.lastVisited;
  const visitMod = visit ? getModuleBySlug(visit.moduleSlug) : undefined;
  const visitLesson = visitMod?.lessons.find((l) => l.id === visit?.lessonId);
  const upNext = nextUpLesson(progress);
  const continueMod = visitLesson ? visitMod! : upNext?.mod;
  const continueLesson = visitLesson ?? upNext?.lesson;

  const [selectedSlug, setSelectedSlug] = useState(
    continueMod?.slug ?? modules[0]?.slug
  );
  const selected = modules.find((m) => m.slug === selectedSlug) ?? modules[0];
  const selectedLessons = selected ? sortedLessons(selected) : [];
  const selectedMinutes = selectedLessons.reduce((s, l) => s + lessonVideoSec(l), 0);

  const handleReset = () => {
    const where =
      auth.status === "signedIn" ? " This clears it from your account on every device too." : "";
    if (
      window.confirm(
        `Reset all course progress? Quiz scores, video positions, and exam results will be cleared.${where} This cannot be undone.`
      )
    ) {
      resetAllProgress();
      writeAllReviews({});
      clearAllExamAttempts();
    }
  };

  return (
    <div className="page dashboard">
      <header className="course-hero">
        <p className="meta-pill">
          {COURSE_INSTRUCTOR} · {formatDuration(courseVideoSec())} · {totalLessons} lessons
        </p>
        <h1 className="course-title">System Design Mastery</h1>
        <p className="course-subtitle">
          From your first server to distributed systems: video lessons, study
          notes, quizzes, and exams in nine modules.
        </p>
      </header>

      <SignInBanner />

      {continueLesson && continueMod && (
        <Link
          to={`/module/${continueMod.slug}/lesson/${continueLesson.slug}`}
          className="continue-card"
        >
          <LessonCover
            tint={moduleTint(continueMod)}
            label={`${String(continueMod.order).padStart(2, "0")}.${continueLesson.order}`}
            caption={continueMod.title}
            size="lg"
          />
          <span className="continue-body">
            <span className="continue-kicker">
              {visitLesson ? "Continue where you left off" : "Start here"}
            </span>
            <span className="continue-title">{continueLesson.title}</span>
            <span className="continue-meta">
              {continueMod.title}
              {visitLesson && visit?.positionSec != null && visit.positionSec > 0 && (
                <>
                  {" · "}
                  {clipTitle(visit.clipSlug) ?? "Video"} at {formatClock(visit.positionSec)}
                </>
              )}
            </span>
          </span>
          <span className="btn-primary continue-cta">
            {visitLesson ? "Resume" : "Start"}
          </span>
        </Link>
      )}

      <section className="plan" aria-labelledby="plan-heading">
        <div className="plan-head">
          <h2 id="plan-heading">Your plan</h2>
          <p className="plan-count">
            {doneLessons} / {totalLessons} lessons done
          </p>
        </div>

        <div className="plan-progress" aria-hidden="true">
          <div
            className="plan-progress-fill"
            style={{ width: `${totalLessons ? (doneLessons / totalLessons) * 100 : 0}%` }}
          />
        </div>

        <div className="module-pills" role="tablist" aria-label="Modules">
          {modules.map((mod) => {
            const done = moduleDone(progress, mod);
            const complete = done === mod.lessons.length;
            return (
              <button
                key={mod.slug}
                type="button"
                role="tab"
                aria-selected={mod.slug === selected?.slug}
                className={`module-pill${mod.slug === selected?.slug ? " active" : ""}`}
                onClick={() => setSelectedSlug(mod.slug)}
              >
                <span className="mono">{String(mod.order).padStart(2, "0")}</span>
                {mod.title}
                {complete && <span aria-label="complete"> ✓</span>}
              </button>
            );
          })}
        </div>

        {selected && (
          <div role="tabpanel">
            <div className="plan-module-head">
              <h3>{selected.title}</h3>
              <span className="mono muted">
                {selectedLessons.length} lessons · {formatDuration(selectedMinutes)}
              </span>
              <span className="tag">
                {moduleDone(progress, selected)}/{selected.lessons.length} done
              </span>
              <Link to={`/module/${selected.slug}`} className="plan-module-link">
                Module overview <Arrow dir="right" />
              </Link>
            </div>
            <p className="plan-module-desc">{selected.description}</p>
            <div className="lesson-card-list">
              {selectedLessons.map((lesson, i) => (
                <LessonCard
                  key={lesson.id}
                  mod={selected}
                  lesson={lesson}
                  index={i + 1}
                  state={lessonState(progress, lesson)}
                />
              ))}
              <Link
                to={`/module/${selected.slug}/exam`}
                className={`lesson-card exam-card${
                  isModuleExamUnlocked(progress, selected.id) ? "" : " locked"
                }`}
              >
                <span className="lesson-card-index" aria-hidden="true">★</span>
                <span className="lesson-card-body">
                  <span className="lesson-card-title">Module exam</span>
                  <span className="lesson-card-summary">
                    {isModuleExamUnlocked(progress, selected.id)
                      ? progress.moduleExams[selected.id]
                        ? "Attempted. Retake it any time."
                        : "Ready when you are."
                      : "Unlocks when every lesson in this module is complete."}
                  </span>
                </span>
              </Link>
            </div>
          </div>
        )}
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <h2>Weak areas</h2>
          {weak.length === 0 ? (
            <p className="muted">
              Your lowest quiz scores will show up here once you take a few quizzes.
            </p>
          ) : (
            <ul className="weak-list">
              {weak.map((w) => (
                <li key={`${w.lessonId}-${w.kind}-${w.difficulty}`}>
                  <span>{Math.round(w.pct * 100)}%</span>
                  {w.lessonTitle}
                  <em className="muted">
                    {" "}
                    · {w.kind}, {w.difficulty}
                  </em>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Final exam</h2>
          {finalUnlocked ? (
            <>
              <p className="muted">Covers all nine modules.</p>
              <Link to="/final-exam" className="btn-primary">
                Take final exam
              </Link>
            </>
          ) : (
            <p className="muted">
              Locked until every lesson is complete ({doneLessons}/{totalLessons}).
            </p>
          )}
        </section>
      </div>

      <section className="panel disclaimer" aria-labelledby="disclaimer-heading">
        <h2 id="disclaimer-heading">About this course</h2>
        <p>
          The video lessons are sections of{" "}
          <a
            href="https://www.youtube.com/watch?v=Vnm-ycSfJx4"
            target="_blank"
            rel="noreferrer"
          >
            Telusko's free System Design course on YouTube
          </a>
          , played through YouTube's own embedded player. All rights to the
          videos belong to Telusko. Please watch, like and subscribe on the
          original channel.
        </p>
        <p className="muted">
          This site is a personal study aid, made only for educational
          purposes. It is not monetized and nothing here is sold. The notes,
          quizzes and exams are my own study material built around the videos.
          If you are the rights holder and want anything removed, please open an
          issue on the{" "}
          <a
            href="https://github.com/abhishek-gupta-ducs/System-Design-Mastery/issues"
            target="_blank"
            rel="noreferrer"
          >
            GitHub repository
          </a>{" "}
          and it will be taken down.
        </p>
        <p className="muted">
          See the <Link to="/privacy">privacy policy</Link> for what is stored when you sign in.
        </p>
      </section>

      <details className="panel settings-panel">
        <summary>Settings</summary>
        {import.meta.env.DEV && (
          <>
            <p className="muted settings-hint">
              The unlock override is for local testing. It opens every module exam
              and the final exam without completing lessons.
            </p>
            <label className="unlock-override">
              <input
                type="checkbox"
                checked={!!progress.unlockOverride}
                onChange={(e) => setUnlockOverride(e.target.checked)}
              />
              Unlock all exams
            </label>
          </>
        )}
        <button type="button" className="btn-secondary" onClick={handleReset}>
          Reset progress
        </button>
      </details>
    </div>
  );
}
