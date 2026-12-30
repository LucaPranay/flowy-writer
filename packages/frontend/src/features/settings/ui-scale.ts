// custom: size of the interface text (sidebar, menus, buttons, settings). The
// note text has its own zoom (features/editor/text-zoom.ts) and stays as it is:
// its sizes divide by --dw-ui-scale. Remembered between starts.
import { useSyncExternalStore } from "react";

export const UI_SCALE_MIN = 80;
export const UI_SCALE_MAX = 150;
export const UI_SCALE_STEP = 10;
export const UI_SCALE_DEFAULT = 100;

const STORAGE_KEY = "dw-ui-scale";

const clamp = (value: number) =>
  Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, Math.round(value)));

function load(): number {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(saved) && saved > 0
      ? clamp(saved)
      : UI_SCALE_DEFAULT;
  } catch {
    return UI_SCALE_DEFAULT;
  }
}

let percent = load();
const listeners = new Set<() => void>();

function apply() {
  const root = document.documentElement;
  // every size written in rem follows the root size
  root.style.fontSize = percent === UI_SCALE_DEFAULT ? "" : `${percent}%`;
  root.style.setProperty("--dw-ui-scale", String(percent / 100));
}

export function setUiScale(value: number) {
  const next = clamp(value);
  if (next === percent) return;
  percent = next;
  apply();
  try {
    localStorage.setItem(STORAGE_KEY, String(percent));
  } catch {
    // not remembered, still works for this session
  }
  for (const listener of listeners) listener();
  requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
}

export function useUiScale() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => percent,
  );
}

apply();
