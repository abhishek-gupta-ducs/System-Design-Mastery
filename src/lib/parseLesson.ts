const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

// Supports only flat `key: value` front matter. gray-matter is not usable
// here because it needs Node's Buffer, which browsers lack.
export function parseLessonMarkdown(raw: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  const match = raw.match(FRONTMATTER);
  if (!match) return { frontmatter: {}, body: raw.trim() };

  const frontmatter: Record<string, unknown> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    frontmatter[key] = parseValue(line.slice(idx + 1).trim());
  }
  return { frontmatter, body: raw.slice(match[0].length).trim() };
}

function parseValue(value: string): unknown {
  if (/^[[{"]/.test(value) || /^-?\d+(\.\d+)?$/.test(value)) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  if (value === "true" || value === "false") return value === "true";
  return value.replace(/^'(.*)'$/, "$1");
}
