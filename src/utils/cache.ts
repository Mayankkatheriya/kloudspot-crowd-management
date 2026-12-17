/**
 * Last good response per request, so revisiting a view shows data at once while it reloads.
 * Cleared on logout.
 */
const PREFIX = 'crowd.cache:';
const memory = new Map<string, unknown>();

// Visitor records contain names, so they stay in memory and are never written to storage.
const persistable = (key: string) => !key.startsWith('["entries"');

export function readCache<T>(key: string): T | undefined {
  if (memory.has(key)) return memory.get(key) as T;
  if (!persistable(key)) return undefined;
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

export function writeCache(key: string, value: unknown) {
  memory.set(key, value);
  if (!persistable(key)) return;
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the in-memory copy is enough.
  }
}

export function clearCache() {
  memory.clear();
  Object.keys(sessionStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => sessionStorage.removeItem(k));
}
