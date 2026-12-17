import { emptyProgress, hasGuestWork, normalizeProgress, type ProgressData } from "@shared/progress.ts";

const KEY = "harborline.guest.v1";

export function loadGuest(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function saveGuest(progress: ProgressData) {
  if (!hasGuestWork(progress)) {
    localStorage.removeItem(KEY);
    return;
  }
  localStorage.setItem(KEY, JSON.stringify(progress));
}

export function clearGuest() {
  localStorage.removeItem(KEY);
}
