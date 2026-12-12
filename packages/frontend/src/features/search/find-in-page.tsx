// custom: Ctrl+F, find text in the open page (notes and read-only files).
// It only reads what is on screen and paints the matches with the CSS Custom
// Highlight API, so the note itself is never changed. A closed toggle that holds
// the current match is opened on screen only and closed again afterwards.
import { useCallback, useEffect, useRef, useState } from "react";

const BLOCKS = "p, h1, h2, h3, h4, h5, h6, pre, summary, td, th, li, div";

/** Lower case without accents, so "sters" finds "șters"; keeps a map back. */
function fold(text: string) {
  let folded = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i].normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    for (let j = 0; j < c.length; j++) at.push(i);
    folded += c;
  }
  return { folded, at };
}

function findRanges(query: string): Range[] {
  const needle = fold(query).folded;
  if (!needle) return [];
  const ranges: Range[] = [];
  for (const root of document.querySelectorAll(".ProseMirror")) {
    // an editor that is not on screen is not searched
    if (!root.getClientRects().length) continue;
    // text is joined per line, so a word with one bold letter is still found
    const lines = new Map<Element, Text[]>();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const parent = node.parentElement;
      if (!parent) continue;
      // buttons and menus drawn inside the page are not part of the text
      const skip = parent.closest("button, select, [contenteditable='false']");
      if (skip && skip !== root && root.contains(skip)) continue;
      const line = parent.closest(BLOCKS) ?? root;
      const nodes = lines.get(line);
      if (nodes) nodes.push(node);
      else lines.set(line, [node]);
    }
    for (const nodes of lines.values()) {
      const { folded, at } = fold(nodes.map((n) => n.data).join(""));
      const locate = (offset: number): [Text, number] => {
        let rest = offset;
        for (const n of nodes) {
          if (rest < n.length) return [n, rest];
          rest -= n.length;
        }
        const last = nodes[nodes.length - 1];
        return [last, last.length];
      };
      for (
        let i = folded.indexOf(needle);
        i !== -1;
        i = folded.indexOf(needle, i + needle.length)
      ) {
        const range = document.createRange();
        range.setStart(...locate(at[i]));
        const [node, offset] = locate(at[i + needle.length - 1]);
        range.setEnd(node, offset + 1);
        ranges.push(range);
      }
    }
  }
  return ranges;
}

const sameRanges = (a: Range[], b: Range[]) =>
  a.length === b.length &&
  a.every(
    (r, i) =>
      r.startContainer === b[i].startContainer &&
      r.startOffset === b[i].startOffset &&
      r.endOffset === b[i].endOffset,
  );

/**
 * Shows the content of closed toggles around the range; returns the undo. The
 * toggle itself stays closed in the note: only its look is changed. The inline
 * style is needed because Tailwind hides [hidden] with an !important rule that
 * no rule of ours can beat.
 */
function reveal(range: Range) {
  const undo: (() => void)[] = [];
  let el = range.startContainer.parentElement;
  while (el) {
    const node = el;
    const type = node.getAttribute("data-type");
    if (type === "detailsContent" && node.hasAttribute("hidden")) {
      (node as HTMLElement).style.setProperty("display", "block", "important");
      undo.push(() => (node as HTMLElement).style.removeProperty("display"));
    } else if (type === "details") {
      // turns the arrow down
      node.setAttribute("data-dw-found", "");
      undo.push(() => node.removeAttribute("data-dw-found"));
    }
    el = node.parentElement;
  }
  return () => {
    for (const u of undo) u();
  };
}

export function FindInPage() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [ranges, setRanges] = useState<Range[]>([]);
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const scrolled = useRef("");

  const close = useCallback(() => {
    setOpen(false);
    setRanges([]);
    scrolled.current = "";
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const cmd = e.ctrlKey || e.metaKey;
      if (cmd && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "f") {
        // a pop-up window keeps the typing inside itself, so no bar there
        if (document.querySelector("[role=dialog]")) return;
        if (!document.querySelector(".ProseMirror")) return;
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.select());
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  // search again when the words change, and when the page itself changes
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const search = () => {
      frame = 0;
      const next = findRanges(query);
      setRanges((old) => (sameRanges(old, next) ? old : next));
    };
    setIndex(0);
    search();
    const observer = new MutationObserver(() => {
      frame ||= requestAnimationFrame(search);
    });
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [open, query]);

  const current = ranges.length ? Math.min(index, ranges.length - 1) : -1;

  useEffect(() => {
    const range = ranges[current];
    if (!range) return;
    const undo = reveal(range);
    CSS.highlights.set("dw-find", new Highlight(...ranges));
    const active = new Highlight(range);
    active.priority = 1;
    CSS.highlights.set("dw-find-current", active);
    // jump only for new words or a step, not while the page is being edited
    const key = `${query}\n${current}`;
    if (scrolled.current !== key) {
      scrolled.current = key;
      range.startContainer.parentElement?.scrollIntoView({ block: "center" });
    }
    return () => {
      CSS.highlights.delete("dw-find");
      CSS.highlights.delete("dw-find-current");
      undo();
    };
  }, [ranges, current, query]);

  if (!open) return null;

  const step = (by: number) => {
    if (ranges.length) setIndex((current + by + ranges.length) % ranges.length);
  };
  const button =
    "rounded px-2 py-1 hover:bg-foreground/10 disabled:opacity-40 cursor-pointer";

  return (
    <search className="fixed top-14 right-6 z-50 flex items-center gap-1 rounded-lg border bg-(--view-2) text-foreground p-1.5 text-sm shadow-lg">
      <style>{`::highlight(dw-find){background-color:#ffd54a;color:#111}
::highlight(dw-find-current){background-color:#ff8a1f;color:#111}
.ProseMirror [data-type="details"][data-dw-found] > button::before{transform:rotate(45deg)}`}</style>
      <input
        ref={input}
        aria-label="Find in page"
        placeholder="Find in page"
        className="w-52 bg-transparent px-2 py-1 outline-none"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            step(e.shiftKey ? -1 : 1);
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        }}
      />
      <output className="min-w-14 text-center tabular-nums opacity-70">
        {query ? `${current + 1} of ${ranges.length}` : ""}
      </output>
      <button
        type="button"
        className={button}
        aria-label="Previous match"
        title="Previous (Shift+Enter)"
        disabled={!ranges.length}
        onClick={() => step(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        className={button}
        aria-label="Next match"
        title="Next (Enter)"
        disabled={!ranges.length}
        onClick={() => step(1)}
      >
        ↓
      </button>
      <button
        type="button"
        className={button}
        aria-label="Close"
        title="Close (Esc)"
        onClick={close}
      >
        ✕
      </button>
    </search>
  );
}
