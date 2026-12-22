import { useEffect, useRef } from "react";
import type { ChapterTranscript } from "../types";

export function TranscriptPanel({
  transcript,
  open,
  onToggle,
  currentTime,
  onSeek,
}: {
  transcript: ChapterTranscript | undefined;
  open: boolean;
  /** Omit to render as an always-open panel with a heading. */
  onToggle?: () => void;
  currentTime: number;
  onSeek: (sec: number) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const segments = transcript?.segments ?? [];
  // Seeks can land slightly before the requested time.
  const activeIndex = findActiveSegment(segments, currentTime + 0.5);

  useEffect(() => {
    const list = listRef.current;
    if (!open || !list || activeIndex < 0) return;
    const item = list.children[activeIndex] as HTMLElement | undefined;
    if (!item) return;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      item.scrollIntoView({ block: "nearest", behavior: "instant" });
      return;
    }
    const target = item.offsetTop - list.clientHeight / 3;
    list.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  }, [activeIndex, open]);

  if (!transcript) return null;

  return (
    <aside className="transcript-panel">
      {onToggle ? (
        <button type="button" className="transcript-toggle" onClick={onToggle}>
          {open ? "Hide transcript" : "Show transcript"} — {transcript.title}
        </button>
      ) : (
        <h3 className="transcript-heading">{transcript.title}</h3>
      )}
      {open && (
        <ul className="transcript-list" ref={listRef}>
          {segments.map((seg, i) => (
            <li
              key={i}
              className={i === activeIndex ? "active" : undefined}
              onClick={() => onSeek(seg.start)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSeek(seg.start);
                }
              }}
              role="button"
              tabIndex={0}
              title="Jump to this point"
            >
              <span className="transcript-time">
                {formatTime(seg.start)}
              </span>
              {seg.text}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function findActiveSegment(
  segments: ChapterTranscript["segments"],
  t: number
): number {
  let lo = 0;
  let hi = segments.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (segments[mid].start <= t) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
