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

export function MermaidBlock({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const { theme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureMermaid(theme);
    let cancelled = false;
    (async () => {
      try {
        const { svg: rendered } = await mermaid.render(`mmd-${id}-${theme}`, chart);
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Diagram render failed");
        }
      }
    })();
    return () => {
      cancelled = true;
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
