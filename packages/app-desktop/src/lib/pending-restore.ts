// custom: the second half of a restore. Windows keeps the database locked while
// the program runs, so the restored folder waits beside the data and takes its
// place at the next start, before anything is opened. No imports of Electron, so
// that it can be tested alone.
import { existsSync, renameSync } from "node:fs";

const two = (n: number) => String(n).padStart(2, "0");
/** local time, as the backup names are */
const stamp = (d: Date) =>
  `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`;

/**
 * @param dataDir the notes folder in use
 * @param pendingDir a restored copy waiting to be used, if any
 * @returns where the replaced notes were kept, or null if nothing was waiting
 * @throws when the folders could not be swapped; the notes then stay in place
 */
export function applyPendingRestore(
  dataDir: string,
  pendingDir: string,
  now = new Date(),
): string | null {
  if (!existsSync(pendingDir)) return null;
  const data = dataDir.replace(/[\\/]+$/, "");
  const kept = `${data}-before-restore ${stamp(now)}`;
  const failed = `${pendingDir.replace(/[\\/]+$/, "")}-failed ${stamp(now)}`;
  const hadData = existsSync(data);
  try {
    if (hadData) renameSync(data, kept);
    try {
      renameSync(pendingDir, data);
    } catch (error) {
      if (hadData) renameSync(kept, data);
      throw error;
    }
  } catch (error) {
    // set it aside, so that the next start does not try again by surprise
    renameSync(pendingDir, failed);
    throw error;
  }
  return hadData ? kept : null;
}
