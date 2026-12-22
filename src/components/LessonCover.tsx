import type { CSSProperties } from "react";

export function LessonCover({
  tint,
  label,
  caption,
  duration,
  size = "sm",
}: {
  tint: string;
  label: string;
  caption?: string;
  duration?: string;
  size?: "sm" | "lg";
}) {
  return (
    <span
      className={`lesson-cover lesson-cover-${size}`}
      style={{ "--tint": tint } as CSSProperties}
      aria-hidden="true"
    >
      <span className="lesson-cover-label">{label}</span>
      {caption && <span className="lesson-cover-caption">{caption}</span>}
      {duration && <span className="lesson-cover-duration">{duration}</span>}
    </span>
  );
}
