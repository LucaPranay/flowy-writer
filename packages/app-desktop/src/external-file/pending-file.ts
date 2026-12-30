// custom: the .md or .txt file Windows handed to the program, waiting for the page to ask
// for it. This file must not import Electron, so that it can be tested.
import { existsSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";

const OPENABLE_EXTENSIONS = [".md", ".markdown", ".txt", ".html", ".htm"];

/** The first existing Markdown or text file among the start arguments, as a full path. */
export function findFileArg(argv: string[], cwd: string): string | null {
  // argv[0] is the program itself
  for (const arg of argv.slice(1)) {
    if (arg.startsWith("-")) continue;
    if (!OPENABLE_EXTENSIONS.includes(extname(arg).toLowerCase())) continue;
    const full = resolve(cwd, arg);
    if (existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

let pending: string | null = null;

export function setPendingFile(path: string | null | undefined) {
  if (path) pending = path;
}

export function takePendingFile() {
  const path = pending;
  pending = null;
  return path;
}
