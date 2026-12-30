// custom: the .md file that is being shown read only, and which notes were
// copied from a .md file
import type { ExternalFile } from "@darkwrite/common";
import { create } from "zustand";

export const useExternalFile = create<{
  file: ExternalFile | null;
  /** notes copied from a file: note id to the file's extension */
  copies: Map<string, string>;
  setFile: (file: ExternalFile) => void;
  setCopies: (copies: { id: string; extension: string }[]) => void;
  addCopy: (id: string, extension: string) => void;
}>((set) => ({
  file: null,
  copies: new Map(),
  setFile: (file) => set({ file }),
  setCopies: (copies) =>
    set({ copies: new Map(copies.map((c) => [c.id, c.extension])) }),
  addCopy: (id, extension) =>
    set((state) => ({ copies: new Map([...state.copies, [id, extension]]) })),
}));

export const extensionOf = (path: string) =>
  /\.[^.\\/]+$/.exec(path)?.[0].toLowerCase() ?? "";

/** The extension of the file a note was copied from, if it was. */
export const useCopyExtension = (noteId: string) =>
  useExternalFile((state) => state.copies.get(noteId));

export const EXTERNAL_FILE_ROUTE = "/file";

let listener: (() => void) | null = null;
let subscribed = false;

/** Calls the given function each time a file is opened while the program runs. */
export function onExternalFile(callback: () => void) {
  listener = callback;
  if (!subscribed) {
    subscribed = true;
    window.events?.onExternalFile?.(() => listener?.());
  }
  return () => {
    listener = null;
  };
}
