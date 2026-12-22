import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MutableRefObject,
} from "react";
import { useProgress } from "../hooks/useProgress";
import {
  loadYouTubeApi,
  YT_STATE,
  YT_VIDEO_ID,
  youtubeClip,
  type YTPlayer,
} from "../lib/youtube";

const SPEEDS = [1, 1.25, 1.5, 2] as const;
const SAVE_EVERY_SEC = 5;
const YT_READY_TIMEOUT_MS = 15_000;
const END_MARGIN_SEC = 0.5;
const RESTART_WITHIN_SEC = 5;

export type PlayerHandle = {
  /** Jump to a clip-relative time and start playing. */
  seek: (sec: number) => void;
};

type Engine = {
  getTime: () => number;
  setTime: (sec: number) => void;
  play: () => void;
  pause: () => void;
  setRate: (rate: number) => void;
  setMuted: (muted: boolean) => void;
  setCaptions?: (on: boolean) => void;
};

type Props = {
  slug: string;
  title: string;
  positionSec: number;
  watched: boolean;
  playerRef: MutableRefObject<PlayerHandle | null>;
  onPosition: (sec: number) => void;
  onWatched: (watched: boolean) => void;
  onTime?: (sec: number) => void;
  showTitle?: boolean;
};

function formatTime(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = (total % 60).toString().padStart(2, "0");
  return h > 0 ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function nearestSpeed(rate: number): number {
  let best: number = SPEEDS[0];
  for (const s of SPEEDS) {
    if (Math.abs(s - rate) < Math.abs(best - rate)) best = s;
  }
  return best;
}

const ICONS = {
  play: "M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z",
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  replay: "M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8Z",
  volume:
    "M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2.5-4.03v8.06A4.5 4.5 0 0 0 16.5 12ZM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54Z",
  muted:
    "M4 9v6h4l5 4V5L8 9H4Zm12.59 3L14 9.41 15.41 8 18 10.59 20.59 8 22 9.41 19.41 12 22 14.59 20.59 16 18 13.41 15.41 16 14 14.59 16.59 12Z",
  captions:
    "M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1Zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1Z",
  watched:
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7Z",
  fullscreen: "M5 5h5v2H7v3H5V5Zm9 0h5v5h-2V7h-3V5ZM5 14h2v3h3v2H5v-5Zm12 3v-3h2v5h-5v-2h3Z",
  exitFullscreen: "M8 5h2v5H5V8h3V5Zm6 0h2v3h3v2h-5V5ZM5 14h5v5H8v-3H5v-2Zm9 0h5v2h-3v3h-2v-5Z",
} as const;

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d={ICONS[name]} />
    </svg>
  );
}

function SkipIcon({ dir }: { dir: "back" | "forward" }) {
  const arrow =
    dir === "back"
      ? "M12 3.5V1L7.5 4.5 12 8V5.5a7 7 0 1 1-7 7H3a9 9 0 1 0 9-9Z"
      : "M12 3.5V1l4.5 3.5L12 8V5.5a7 7 0 1 0 7 7h2a9 9 0 1 1-9-9Z";
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
      <path d={arrow} />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        10
      </text>
    </svg>
  );
}

export function VideoPlayer({
  slug,
  title,
  positionSec,
  watched,
  playerRef,
  onPosition,
  onWatched,
  onTime,
  showTitle = true,
}: Props) {
  const { progress, setVideoSpeed } = useProgress();
  const speed = nearestSpeed(progress.videoSpeed ?? 1);
  const range = youtubeClip(slug);
  const clipLength = range ? range.end - range.start : 0;
  // A finished clip starts over rather than resuming in its last seconds.
  const [resumeFrom] = useState(() =>
    clipLength > 0 && positionSec >= clipLength - RESTART_WITHIN_SEC ? 0 : positionSec
  );
  const [showResumeToast, setShowResumeToast] = useState(resumeFrom > 5);

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(resumeFrom);
  const [duration, setDuration] = useState(clipLength);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(!range);

  const blockRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const ytHostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const lastSaved = useRef(resumeFrom);
  const currentPos = useRef(resumeFrom);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const captionsRef = useRef(captions);
  captionsRef.current = captions;

  const latest = useRef({ onTime, onPosition, onWatched, watched });
  latest.current = { onTime, onPosition, onWatched, watched };

  const report = useCallback((t: number, dur: number) => {
    const { onTime: tick, onPosition: save, onWatched: markWatched, watched: isWatched } =
      latest.current;
    currentPos.current = t;
    setTime(t);
    tick?.(t);
    const sec = Math.floor(t);
    if (Math.abs(sec - lastSaved.current) >= SAVE_EVERY_SEC) {
      lastSaved.current = sec;
      save(sec);
    }
    if (!isWatched && dur > 0 && t / dur >= 0.9) markWatched(true);
  }, []);

  const savePosition = useCallback(() => {
    const sec = Math.floor(currentPos.current);
    lastSaved.current = sec;
    latest.current.onPosition(sec);
  }, []);

  useEffect(() => {
    if (!range) return;
    const host = ytHostRef.current;
    if (!host) return;

    let cancelled = false;
    let player: YTPlayer | null = null;
    let poll = 0;
    const clipDuration = range.end - range.start;
    const mount = document.createElement("div");
    host.appendChild(mount);
    setDuration(clipDuration);
    setReady(false);

    const fail = () => {
      if (!cancelled) setUnavailable(true);
    };
    const readyTimer = window.setTimeout(fail, YT_READY_TIMEOUT_MS);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        const resumeAt = Math.min(Math.max(currentPos.current, 0), clipDuration - 1);
        const p = new YT.Player(mount, {
          host: "https://www.youtube-nocookie.com",
          videoId: YT_VIDEO_ID,
          playerVars: {
            start: Math.floor(range.start + resumeAt),
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            cc_load_policy: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              window.clearTimeout(readyTimer);
              if (cancelled) return;
              p.setPlaybackRate(speedRef.current);
              if (mutedRef.current) p.mute();
              engineRef.current = {
                getTime: () => p.getCurrentTime() - range.start,
                setTime: (sec) =>
                  p.seekTo(
                    range.start + Math.min(Math.max(sec, 0), clipDuration - END_MARGIN_SEC),
                    true
                  ),
                play: () => p.playVideo(),
                pause: () => p.pauseVideo(),
                setRate: (rate) => p.setPlaybackRate(rate),
                setMuted: (m) => (m ? p.mute() : p.unMute()),
                setCaptions: (on) => {
                  if (on) {
                    p.loadModule?.("captions");
                    p.setOption?.("captions", "track", { languageCode: "en" });
                  } else {
                    p.unloadModule?.("captions");
                  }
                },
              };
              setReady(true);
            },
            onError: fail,
            onStateChange: (e) => {
              setPlaying(e.data === YT_STATE.PLAYING || e.data === YT_STATE.BUFFERING);
              if (e.data === YT_STATE.PLAYING) {
                setEnded(false);
                // YouTube may restore the viewer's own caption preference; keep the CC button authoritative.
                if (!captionsRef.current) p.unloadModule?.("captions");
              }
              if (e.data === YT_STATE.PAUSED) savePosition();
              if (e.data === YT_STATE.ENDED) {
                p.seekTo(range.end - 1, true);
                p.pauseVideo();
                setEnded(true);
                report(clipDuration, clipDuration);
                savePosition();
              }
            },
          },
        });
        player = p;
        // controls=0 hides YouTube's seek bar; this keeps playback inside the clip.
        // No `end` playerVar: reaching it shows YouTube's "More videos" end screen.
        poll = window.setInterval(() => {
          if (p.getPlayerState?.() !== YT_STATE.PLAYING) return;
          const t = p.getCurrentTime() - range.start;
          if (t < -1) {
            p.seekTo(range.start, true);
            return;
          }
          if (t >= clipDuration - END_MARGIN_SEC) {
            p.pauseVideo();
            setEnded(true);
            report(clipDuration, clipDuration);
            savePosition();
            return;
          }
          report(Math.max(0, t), clipDuration);
        }, 200);
      })
      .catch(fail);

    return () => {
      cancelled = true;
      window.clearTimeout(readyTimer);
      window.clearInterval(poll);
      engineRef.current = null;
      try {
        player?.destroy();
      } catch {
        // Player may already be gone if the iframe failed to initialise.
      }
      mount.remove();
    };
    // Recreate only when the clip changes; progress lives in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const seekTo = useCallback(
    (sec: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const clamped = Math.max(0, Math.min(sec, duration || sec));
      engine.setTime(clamped);
      currentPos.current = clamped;
      setTime(clamped);
      setEnded(false);
      latest.current.onTime?.(clamped);
    },
    [duration]
  );

  useEffect(() => {
    playerRef.current = {
      seek: (sec) => {
        seekTo(sec);
        blockRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        engineRef.current?.play();
      },
    };
    return () => {
      playerRef.current = null;
    };
  }, [playerRef, seekTo]);

  useEffect(() => {
    engineRef.current?.setRate(speed);
  }, [speed, ready]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === cardRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!speedMenuOpen) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".player-speed")) setSpeedMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [speedMenuOpen]);

  const applySpeed = useCallback(
    (next: number) => {
      setVideoSpeed(next);
      engineRef.current?.setRate(next);
    },
    [setVideoSpeed]
  );

  const stepSpeed = useCallback(
    (dir: -1 | 1) => {
      const idx = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
      const base = idx >= 0 ? idx : SPEEDS.indexOf(nearestSpeed(speed) as (typeof SPEEDS)[number]);
      const nextIdx = Math.min(SPEEDS.length - 1, Math.max(0, base + dir));
      applySpeed(SPEEDS[nextIdx]);
    },
    [applySpeed, speed]
  );

  const togglePlay = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (playing) {
      engine.pause();
      return;
    }
    if (ended) seekTo(0);
    engine.play();
  };

  const seekRelative = (delta: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    seekTo(engine.getTime() + delta);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    engineRef.current?.setMuted(next);
  };

  const toggleCaptions = () => {
    const next = !captions;
    setCaptions(next);
    engineRef.current?.setCaptions?.(next);
  };

  const toggleFullscreen = () => {
    const card = cardRef.current;
    if (!card) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void card.requestFullscreen?.().catch(() => undefined);
  };

  const startOver = () => {
    seekTo(0);
    lastSaved.current = 0;
    onPosition(0);
    setShowResumeToast(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "SELECT" || target.tagName === "TEXTAREA") return;
    if (target.tagName === "INPUT" && e.key !== " ") return;

    switch (e.key) {
      case " ":
      case "k":
      case "K":
        if (target.tagName === "BUTTON" && e.key === " ") return;
        e.preventDefault();
        togglePlay();
        break;
      case "j":
      case "J":
      case "ArrowLeft":
        e.preventDefault();
        seekRelative(-10);
        break;
      case "l":
      case "L":
      case "ArrowRight":
        e.preventDefault();
        seekRelative(10);
        break;
      case "[":
        e.preventDefault();
        stepSpeed(-1);
        break;
      case "]":
        e.preventDefault();
        stepSpeed(1);
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "m":
      case "M":
        e.preventDefault();
        toggleMute();
        break;
      default:
        break;
    }
  };

  const shown = Math.min(time, duration || time);
  const pct = duration > 0 ? (shown / duration) * 100 : 0;

  return (
    <div
      className="video-block"
      ref={blockRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label={`Video: ${title}`}
      aria-keyshortcuts="Space K J L ArrowLeft ArrowRight [ ] F M"
    >
      {showResumeToast && (
        <div className="resume-toast" role="status">
          <span>
            Resumed at {formatTime(resumeFrom)} ·{" "}
            <button type="button" className="resume-toast-action" onClick={startOver}>
              Start over
            </button>
          </span>
          <button
            type="button"
            className="resume-toast-dismiss"
            aria-label="Dismiss"
            onClick={() => setShowResumeToast(false)}
          >
            ×
          </button>
        </div>
      )}
      {showTitle && <h3 className="clip-title">{title}</h3>}

      <div className={fullscreen ? "player-card is-fullscreen" : "player-card"} ref={cardRef}>
        <div className="player-stage">
          <div className="yt-frame" ref={ytHostRef} />
          {unavailable && (
            <div className="player-unavailable" role="status">
              <p>This video can't be played right now.</p>
              <p>
                <a
                  href={
                    range
                      ? `https://www.youtube.com/watch?v=${YT_VIDEO_ID}&t=${Math.floor(range.start)}s`
                      : `https://www.youtube.com/watch?v=${YT_VIDEO_ID}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Open it on YouTube
                </a>{" "}
                or keep going with the study notes and quiz below.
              </p>
            </div>
          )}
        </div>

        <div className="player-bar">
          <input
            className="player-seek"
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            step={1}
            value={Math.floor(shown)}
            disabled={!ready}
            style={{ "--pct": `${pct}%` } as CSSProperties}
            aria-label="Position in this lesson"
            aria-valuetext={`${formatTime(shown)} of ${formatTime(duration)}`}
            onChange={(e) => seekTo(Number(e.target.value))}
          />
          <div className="player-controls">
            <button
              type="button"
              className="player-btn"
              aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}
              onClick={togglePlay}
              disabled={!ready}
            >
              <Icon name={playing ? "pause" : ended ? "replay" : "play"} />
            </button>
            <button
              type="button"
              className="player-btn"
              aria-label="Back 10 seconds"
              onClick={() => seekRelative(-10)}
              disabled={!ready}
            >
              <SkipIcon dir="back" />
            </button>
            <button
              type="button"
              className="player-btn"
              aria-label="Forward 10 seconds"
              onClick={() => seekRelative(10)}
              disabled={!ready}
            >
              <SkipIcon dir="forward" />
            </button>
            <span className="player-time">
              {formatTime(shown)} / {formatTime(duration)}
            </span>

            <span className="player-controls-end">
              <button
                type="button"
                className={watched ? "player-btn player-btn-text player-watched is-on" : "player-btn player-btn-text player-watched"}
                aria-pressed={watched}
                title={watched ? "Watched" : "Mark as watched"}
                onClick={() => onWatched(!watched)}
              >
                <Icon name="watched" />
                <span className="player-watched-label">{watched ? "Watched" : "Mark watched"}</span>
              </button>
              <button
                type="button"
                className={captions ? "player-btn is-on" : "player-btn"}
                aria-label="Captions"
                aria-pressed={captions}
                onClick={toggleCaptions}
                disabled={!ready}
              >
                <Icon name="captions" />
              </button>
              <span className="player-speed">
                <button
                  type="button"
                  className="player-btn player-btn-text"
                  aria-label={`Playback speed ${speed}x`}
                  aria-haspopup="menu"
                  aria-expanded={speedMenuOpen}
                  onClick={() => setSpeedMenuOpen((o) => !o)}
                >
                  {speed}x
                </button>
                {speedMenuOpen && (
                  <span className="player-speed-menu" role="menu">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        role="menuitemradio"
                        aria-checked={s === speed}
                        className={s === speed ? "is-on" : undefined}
                        onClick={() => {
                          applySpeed(s);
                          setSpeedMenuOpen(false);
                        }}
                      >
                        {s}x
                      </button>
                    ))}
                  </span>
                )}
              </span>
              <button
                type="button"
                className="player-btn"
                aria-label={muted ? "Unmute" : "Mute"}
                onClick={toggleMute}
              >
                <Icon name={muted ? "muted" : "volume"} />
              </button>
              <button
                type="button"
                className="player-btn"
                aria-label={fullscreen ? "Exit full screen" : "Full screen"}
                onClick={toggleFullscreen}
              >
                <Icon name={fullscreen ? "exitFullscreen" : "fullscreen"} />
              </button>
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
