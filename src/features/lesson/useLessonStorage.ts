/**
 * Persistência de posição por aula (localStorage). Frontend-only.
 * Chave: lesson-progress-{videoId}
 */

const KEY_PREFIX = "lesson-progress-";

export function getStoredPosition(videoId: string): number | null {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + videoId);
    if (raw == null) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export function setStoredPosition(videoId: string, positionSeconds: number): void {
  try {
    localStorage.setItem(KEY_PREFIX + videoId, String(Math.floor(positionSeconds)));
  } catch {
    // ignore
  }
}

export function clearStoredPosition(videoId: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + videoId);
  } catch {
    // ignore
  }
}
