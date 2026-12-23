const listeners = new Set<() => void>();
let muted = 0;

/** Called by every store that writes user data to localStorage. */
export function notifyLocalChange(): void {
  if (muted > 0) return;
  listeners.forEach((listener) => listener());
}

export function onLocalChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Runs writes that came from the cloud, so they aren't sent straight back. */
export function withoutNotify(write: () => void): void {
  muted += 1;
  try {
    write();
  } finally {
    muted -= 1;
  }
}
