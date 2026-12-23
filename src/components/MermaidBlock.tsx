import { useEffect, useId, useState } from "react";
import mermaid from "mermaid";
import { useTheme, type Theme } from "../hooks/useTheme";

let configuredFor: Theme | null = null;

function ensureMermaid(theme: Theme) {
  if (configuredFor === theme) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: theme === "dark" ? "dark" : "neutral",
    securityLevel: "loose",
    fontFamily: '"Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif',
  });
  configuredFor = theme;
}

/** Removes the temporary nodes Mermaid appends to <body> while rendering. */
function removeLeftovers(renderId: string) {
  for (const id of [renderId, `${renderId}-retry`]) {
    document.getElementById(`d${id}`)?.remove();
    // A failed render can leave the svg itself outside the page container.
    const stray = document.getElementById(id);
    if (stray && stray.parentElement === document.body) stray.remove();
  }
}

export function MermaidBlock({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const { theme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureMermaid(theme);
    let cancelled = false;
    const renderId = `mmd-${id}-${theme}`;
    (async () => {
      let lastError: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const { svg: rendered } = await mermaid.render(
            attempt === 0 ? renderId : `${renderId}-retry`,
            chart
          );
          if (!cancelled) {
            setSvg(rendered);
            setError(null);
          }
          return;
        } catch (e) {
          lastError = e;
          // Mermaid leaves its error graphic in <body> when a render fails.
          removeLeftovers(renderId);
          if (cancelled) return;
        }
      }
      if (!cancelled) {
        setError(lastError instanceof Error ? lastError.message : "Diagram render failed");
      }
    })();
    return () => {
      cancelled = true;
      removeLeftovers(renderId);
    };
  }, [chart, id, theme]);

  if (error) {
    return <pre className="mermaid-error">{error}</pre>;
  }

  return (
    <div
      className="mermaid-wrap"
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
