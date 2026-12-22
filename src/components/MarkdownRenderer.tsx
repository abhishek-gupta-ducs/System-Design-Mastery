import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import type { ReactNode } from "react";
import { MermaidBlock } from "./MermaidBlock";

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[*_`]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function stripLeadingH1(markdown: string): string {
  const lines = markdown.split("\n");
  let i = 0;
  while (i < lines.length && lines[i].trim() === "") i += 1;
  if (/^#\s+/.test(lines[i] ?? "")) {
    i += 1;
    while (i < lines.length && lines[i].trim() === "") i += 1;
    return lines.slice(i).join("\n");
  }
  return markdown;
}

export function extractH2Headings(markdown: string): { text: string; id: string }[] {
  const used = new Map<string, number>();
  const headings: { text: string; id: string }[] = [];
  for (const line of markdown.split("\n")) {
    const m = /^##\s+(.+)$/.exec(line);
    if (!m) continue;
    const text = m[1].replace(/[*_`]/g, "").trim();
    let id = slugifyHeading(text);
    const n = used.get(id) ?? 0;
    if (n > 0) id = `${id}-${n}`;
    used.set(slugifyHeading(text), n + 1);
    headings.push({ text, id });
  }
  return headings;
}

function nodeText(children: ReactNode): string {
  if (children == null || typeof children === "boolean") return "";
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(nodeText).join("");
  }
  if (typeof children === "object" && "props" in children) {
    const el = children as { props: { children?: ReactNode } };
    return nodeText(el.props.children);
  }
  return "";
}

type CalloutKind = "note" | "video" | "tip" | "correction";

function calloutKind(text: string): CalloutKind | null {
  const t = text.trim();
  if (/^\*\*Note:\*\*/i.test(t) || /^Note:/i.test(t)) return "note";
  if (/^\*\*From the video\*\*/i.test(t)) return "video";
  if (/^\*\*Interview tip\*\*/i.test(t)) return "tip";
  if (/^\*\*Video correction\*\*/i.test(t)) return "correction";
  return null;
}

function useActiveHeading(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (ids.length === 0) return;
    const update = () => {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  return active;
}

export function LessonToc({ items }: { items: { text: string; id: string }[] }) {
  const ids = useMemo(() => items.map((h) => h.id), [items]);
  const active = useActiveHeading(ids);
  if (items.length === 0) return null;
  return (
    <nav className="lesson-toc" aria-label="On this page">
      <p className="lesson-toc-title">On this page</p>
      <ul>
        {items.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={h.id === active ? "active" : undefined}
              aria-current={h.id === active ? "location" : undefined}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MarkdownRenderer({
  markdown,
  showToc = true,
}: {
  markdown: string;
  showToc?: boolean;
}) {
  const processed = useMemo(() => stripLeadingH1(markdown), [markdown]);
  const toc = useMemo(() => extractH2Headings(processed), [processed]);

  const components = useMemo((): Components => {
    const idQueue = [...toc.map((h) => h.id)];
    return {
      code({ className, children, ...props }) {
        const match = /language-(\w+)/.exec(className ?? "");
        const lang = match?.[1];
        const text = String(children).replace(/\n$/, "");
        if (lang === "mermaid") {
          return <MermaidBlock chart={text} />;
        }
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      },
      table({ children }) {
        return (
          <div className="table-wrap">
            <table>{children}</table>
          </div>
        );
      },
      h2({ children }) {
        const id = idQueue.shift() ?? slugifyHeading(nodeText(children));
        return <h2 id={id}>{children}</h2>;
      },
      blockquote({ children }) {
        const kind = calloutKind(nodeText(children));
        if (kind) {
          return (
            <blockquote className={`callout callout-${kind}`}>
              {children}
            </blockquote>
          );
        }
        return <blockquote>{children}</blockquote>;
      },
    };
  }, [toc]);

  return (
    <div
      className={
        showToc && toc.length > 0 ? "lesson-content has-toc" : "lesson-content"
      }
    >
      {showToc && <LessonToc items={toc} />}
      <article className="prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {processed}
        </ReactMarkdown>
      </article>
    </div>
  );
}