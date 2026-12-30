// custom
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyPendingRestore } from "./pending-restore";

const folder = (path: string, note: string) => {
  mkdirSync(path);
  writeFileSync(join(path, "note"), note);
};

describe("pending restore", () => {
  it("does nothing when no restore is waiting", () => {
    const root = mkdtempSync(join(tmpdir(), "restore-"));
    folder(join(root, "data"), "now");
    expect(applyPendingRestore(join(root, "data"), join(root, "p"))).toBeNull();
    expect(readFileSync(join(root, "data", "note"), "utf-8")).toBe("now");
  });

  it("swaps the folders and keeps the replaced notes", () => {
    const root = mkdtempSync(join(tmpdir(), "restore-"));
    folder(join(root, "data"), "now");
    folder(join(root, "p"), "backup");
    const kept = applyPendingRestore(`${join(root, "data")}/`, join(root, "p"));
    expect(readFileSync(join(root, "data", "note"), "utf-8")).toBe("backup");
    expect(readFileSync(join(kept as string, "note"), "utf-8")).toBe("now");
    expect(existsSync(join(root, "p"))).toBe(false);
  });
});
