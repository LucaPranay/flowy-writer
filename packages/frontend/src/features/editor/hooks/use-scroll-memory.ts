// custom: each page (and each .md file shown read only) opens where it was left
import { type RefObject, useLayoutEffect } from "react";

const KEY = "dw-scroll-positions";
/** the oldest positions are dropped after this many pages */
const LIMIT = 500;
/** how long to wait for pictures and other content that makes the page taller */
const SETTLE_MS = 1500;

type Positions = [string, number][];

function read(): Positions {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function write(id: string, top: number) {
  const rest = read().filter(([other]) => other !== id);
  if (top > 0) rest.push([id, top]);
  try {
    localStorage.setItem(KEY, JSON.stringify(rest.slice(-LIMIT)));
  } catch {
    // not remembered, the page still works
  }
}

/** True when the page will open somewhere below its top. */
export const hasSavedScroll = (id: string) =>
  read().some(([other]) => other === id);

export function useScrollMemory(
  id: string,
  content: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const element = content.current;
    const view = element?.closest<HTMLElement>(".scroll-view");
    if (!element || !view) return;
    const target = read().find(([other]) => other === id)?.[1] ?? 0;
    let restoring = true;
    let top = target;
    let saving = 0;
    let timer = 0;
    // the reader moving the page ends the restoring at once
    const events = ["wheel", "pointerdown", "keydown", "touchstart"] as const;
    const observer = new ResizeObserver(() => {
      if (restoring) jump();
    });

    function finish() {
      if (!restoring) return;
      restoring = false;
      observer.disconnect();
      clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, finish, true);
    }
    function jump() {
      view?.scrollTo({ top: target, behavior: "instant" });
    }
    function onScroll() {
      if (restoring || !view) return;
      top = view.scrollTop;
      clearTimeout(saving);
      saving = window.setTimeout(() => write(id, top), 200);
    }

    // the last word after everything settled, so the place does not creep
    timer = window.setTimeout(() => {
      jump();
      finish();
    }, SETTLE_MS);
    for (const name of events) window.addEventListener(name, finish, true);
    view.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(element);
    jump();

    return () => {
      finish();
      view.removeEventListener("scroll", onScroll);
      clearTimeout(saving);
      write(id, top);
    };
  }, [id, content]);
}
