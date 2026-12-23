import { useEffect, useMemo, useState, type MutableRefObject } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getLessonMarkdown,
  getModuleBySlug,
  getTranscript,
} from "../lib/content";
import { parseLessonMarkdown } from "../lib/parseLesson";
import {
  LessonToc,
  MarkdownRenderer,
  extractH2Headings,
  stripLeadingH1,
} from "../components/MarkdownRenderer";
import { VideoPlayer, type PlayerHandle } from "../components/VideoPlayer";
import { Arrow } from "../components/Arrow";
import { TranscriptPanel } from "../components/TranscriptPanel";
import { LessonCover } from "../components/LessonCover";
import { useProgress } from "../hooks/useProgress";
import { getLessonProgress } from "../lib/progress";
import { isModuleExamUnlocked } from "../lib/stats";
import {
  clipTitle,
  formatDuration,
  lessonState,
  lessonVideoSec,
  moduleTint,
  quizQuestionCount,
  sortedLessons,
} from "../lib/lessonMeta";
import type { ClipProgress, LessonProgress } from "../types";

type Tab = "notes" | "transcript";

export function LessonPage() {
  const { moduleSlug, lessonSlug } = useParams<{
    moduleSlug: string;
    lessonSlug: string;
  }>();

  if (!moduleSlug || !lessonSlug) {
    return <p>Missing lesson.</p>;
  }

  return (
    <LessonPageBody
      key={`${moduleSlug}/${lessonSlug}`}
      moduleSlug={moduleSlug}
      lessonSlug={lessonSlug}
    />
  );
}

function LessonPageBody({
  moduleSlug,
  lessonSlug,
}: {
  moduleSlug: string;
  lessonSlug: string;
}) {
  const { progress, patchLesson, updateLesson, recordVisit } = useProgress();
  const [tab, setTab] = useState<Tab>("notes");
  const [times, setTimes] = useState<Record<string, number>>({});

  const mod = getModuleBySlug(moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  const raw = getLessonMarkdown(moduleSlug, lessonSlug);

  const playerRefs = useMemo(() => {
    const refs: Record<string, MutableRefObject<PlayerHandle | null>> = {};
    for (const slug of lesson?.clips ?? []) refs[slug] = { current: null };
    return refs;
  }, [lesson]);

  const body = useMemo(
    () => (raw ? stripLeadingH1(parseLessonMarkdown(raw).body) : ""),
    [raw]
  );
  const toc = useMemo(() => extractH2Headings(body), [body]);

  useEffect(() => {
    if (!lesson) return;
    const firstClip = lesson.clips[0];
    const lp = getLessonProgress(progress, lesson.id);
    const positionSec =
      firstClip != null
        ? (lp.clips?.[firstClip]?.positionSec ??
          (lesson.clips.length === 1 ? lp.videoPositionSec : 0))
        : 0;
    recordVisit({
      moduleSlug,
      lessonSlug,
      lessonId: lesson.id,
      clipSlug: firstClip,
      positionSec,
      at: new Date().toISOString(),
    });
    // Record visit when navigating to this lesson only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleSlug, lessonSlug, lesson?.id]);

  if (!mod || !lesson || !raw) {
    return <p>Lesson not found.</p>;
  }

  const lessons = sortedLessons(mod);
  const lessonIndex = lessons.findIndex((l) => l.slug === lessonSlug);
  const prevLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : undefined;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex < lessons.length - 1
      ? lessons[lessonIndex + 1]
      : undefined;
  const doneInModule = lessons.filter(
    (l) => getLessonProgress(progress, l.id).completed
  ).length;

  const lp = getLessonProgress(progress, lesson.id);
  const quizAttempted = Object.keys(lp.quizScores).length > 0;
  const suggestComplete = lp.watched && quizAttempted && !lp.completed;
  const quizCount = quizQuestionCount(moduleSlug, lessonSlug);
  const videoSec = lessonVideoSec(lesson);
  const examUnlocked = isModuleExamUnlocked(progress, mod.id);
  const hasTranscript = lesson.clips.some((s) => getTranscript(s));

  const clipProgressIn = (from: LessonProgress, slug: string): ClipProgress => {
    const saved = from.clips?.[slug];
    if (saved) return saved;
    if (lesson.clips.length === 1) {
      return { positionSec: from.videoPositionSec, watched: from.watched };
    }
    return { positionSec: 0, watched: false };
  };
  const clipProgress = (slug: string) => clipProgressIn(lp, slug);

  const patchClip = (slug: string, patch: Partial<ClipProgress>) => {
    updateLesson(lesson.id, (current) => {
      const clips = {
        ...current.clips,
        [slug]: { ...clipProgressIn(current, slug), ...patch },
      };
      const lessonPatch: Partial<LessonProgress> = { clips };
      if (patch.watched !== undefined) {
        lessonPatch.watched = lesson.clips.every(
          (s) => (clips[s] ?? clipProgressIn(current, s)).watched
        );
      }
      if (patch.positionSec !== undefined) {
        lessonPatch.videoPositionSec = patch.positionSec;
      }
      return lessonPatch;
    });
  };

  const seek = (slug: string, sec: number) => {
    playerRefs[slug]?.current?.seek(sec);
    setTimes((t) => ({ ...t, [slug]: sec }));
  };

  const quizPath = `/module/${moduleSlug}/lesson/${lessonSlug}/quiz`;
  const lessonUrl = (slug: string) => `/module/${moduleSlug}/lesson/${slug}`;

  return (
    <div className="page lesson-page">
      <div className="lesson-topline">
        <Link to={`/module/${moduleSlug}`} className="back-link">
          <Arrow dir="left" /> {mod.title}
        </Link>
        <button
          type="button"
          className={lp.completed ? "btn-pill-done" : "btn-primary"}
          onClick={() => patchLesson(lesson.id, { completed: !lp.completed })}
          aria-pressed={lp.completed}
        >
          {lp.completed ? "✓ Completed" : "✓ Mark as completed"}
        </button>
      </div>

      <div className="lesson-layout">
        <div className="lesson-main">
          {lesson.clips.map((slug) => (
            <section key={slug} className="clip-section">
              <VideoPlayer
                slug={slug}
                title={clipTitle(slug) ?? slug}
                showTitle={lesson.clips.length > 1}
                positionSec={clipProgress(slug).positionSec}
                watched={clipProgress(slug).watched}
                playerRef={playerRefs[slug]}
                onPosition={(sec) => patchClip(slug, { positionSec: sec })}
                onWatched={(watched) => patchClip(slug, { watched })}
                onTime={(sec) => setTimes((t) => ({ ...t, [slug]: sec }))}
              />
            </section>
          ))}

          <header className="lesson-header">
            <h1>{lesson.title}</h1>
            <p className="lesson-meta">
              <span className="mono">Lesson {lessonIndex + 1} of {lessons.length}</span>
              {videoSec > 0 && <span className="mono">{formatDuration(videoSec)} video</span>}
              <span className="mono">~{lesson.estimatedMinutes} min read</span>
            </p>
          </header>

          {suggestComplete && (
            <div className="completion-suggestion banner" role="status">
              <p>You've watched the video and tried the quiz. Mark this lesson complete?</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => patchLesson(lesson.id, { completed: true })}
              >
                Mark complete
              </button>
            </div>
          )}

          <div className="tabs" role="tablist" aria-label="Lesson content">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "notes"}
              className={tab === "notes" ? "tab active" : "tab"}
              onClick={() => setTab("notes")}
            >
              Study notes
            </button>
            {hasTranscript && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === "transcript"}
                className={tab === "transcript" ? "tab active" : "tab"}
                onClick={() => setTab("transcript")}
              >
                Transcript
              </button>
            )}
          </div>

          <div role="tabpanel">
            {tab === "notes" ? (
              <MarkdownRenderer markdown={body} showToc={false} />
            ) : (
              <div className="transcript-tab">
                <p className="muted">Click any line to jump the video to that moment.</p>
                {lesson.clips.map((slug) => (
                  <TranscriptPanel
                    key={slug}
                    transcript={getTranscript(slug)}
                    open
                    currentTime={times[slug] ?? clipProgress(slug).positionSec}
                    onSeek={(sec) => seek(slug, sec)}
                  />
                ))}
              </div>
            )}
          </div>

          <footer className="lesson-footer-nav">
            <nav className="lesson-nav" aria-label="Lesson navigation">
              {prevLesson ? (
                <Link to={lessonUrl(prevLesson.slug)} className="nav-card">
                  <span className="nav-card-label">Previous</span>
                  <span className="nav-card-title"><Arrow dir="left" /> {prevLesson.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {nextLesson ? (
                <Link to={lessonUrl(nextLesson.slug)} className="nav-card next">
                  <span className="nav-card-label">Next</span>
                  <span className="nav-card-title">{nextLesson.title} <Arrow dir="right" /></span>
                </Link>
              ) : (
                <Link to={`/module/${moduleSlug}/exam`} className="nav-card next">
                  <span className="nav-card-label">Finish the module</span>
                  <span className="nav-card-title">Module exam <Arrow dir="right" /></span>
                </Link>
              )}
            </nav>
          </footer>
        </div>

        <aside className="lesson-rail">
          <section className="rail-card">
            <div className="rail-card-head">
              <p className="rail-title">{mod.title}</p>
              <p className="rail-sub">
                Lesson {lessonIndex + 1} of {lessons.length} · {doneInModule} done
              </p>
            </div>
            <ol className="playlist">
              {lessons.map((l, i) => {
                const state = lessonState(progress, l);
                const current = l.slug === lessonSlug;
                const sec = lessonVideoSec(l);
                return (
                  <li key={l.id}>
                    <Link
                      to={lessonUrl(l.slug)}
                      className={`playlist-item${current ? " current" : ""}`}
                      aria-current={current ? "page" : undefined}
                    >
                      <span className="playlist-marker" aria-hidden="true">
                        {current ? "▶" : state === "done" ? "✓" : i + 1}
                      </span>
                      <LessonCover
                        tint={moduleTint(mod)}
                        label={`${mod.order}.${i + 1}`}
                        duration={sec > 0 ? formatDuration(sec) : undefined}
                      />
                      <span className="playlist-title">{l.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rail-card">
            <p className="rail-title">Study tools</p>
            <div className="tool-grid">
              <Link to={quizPath} className="tool-tile accent">
                <span className="tool-icon" aria-hidden="true">✎</span>
                <span className="tool-name">Quiz</span>
                <span className="tool-sub">
                  {quizAttempted ? "Attempted · retake" : `${quizCount} questions`}
                </span>
              </Link>
              <Link
                to={`/module/${moduleSlug}/exam`}
                className={`tool-tile${examUnlocked ? "" : " locked"}`}
              >
                <span className="tool-icon" aria-hidden="true">★</span>
                <span className="tool-name">Module exam</span>
                <span className="tool-sub">{examUnlocked ? "The whole module" : "Locked"}</span>
              </Link>
            </div>
          </section>

          {tab === "notes" && toc.length > 0 && (
            <section className="rail-card rail-toc">
              <LessonToc items={toc} />
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
