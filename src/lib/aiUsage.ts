export const DAILY_AI_CHECKS = 20;

const KEY = "system-design-mastery-ai-usage";

type Usage = { uid: string; day: string; count: number };

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function read(uid: string): Usage {
  try {
    const u = JSON.parse(localStorage.getItem(KEY) ?? "null") as Usage | null;
    if (u && u.uid === uid && u.day === today()) return u;
  } catch {
    // Fall through to a fresh count.
  }
  return { uid, day: today(), count: 0 };
}

export function aiChecksLeft(uid: string): number {
  return Math.max(0, DAILY_AI_CHECKS - read(uid).count);
}

export function recordAiCheck(uid: string): void {
  const u = read(uid);
  localStorage.setItem(KEY, JSON.stringify({ ...u, count: u.count + 1 }));
}
