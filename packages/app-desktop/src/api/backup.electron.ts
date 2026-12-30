import os from "node:os";
import { join } from "node:path";
import {
  buildDwError,
  type DwResultAsync,
  type IBackupAPI,
} from "@darkwrite/common";
import { app, dialog } from "electron";
import log from "electron-log";
import extract from "extract-zip";
import fse from "fs-extra";
import { okAsync, ResultAsync } from "neverthrow";
import { zip } from "zip-a-folder";
import { type HandlerImplements, handler } from "@/types";
import { rmIfExists } from "../lib/fs";
import { logError } from "../lib/log";
import {
  BACKUP_CACHE_DIR,
  DATA_DIR,
  EXPORTER_CACHE_DIR,
  RESTORE_CACHE_DIR,
  RESTORE_PENDING_DIR,
} from "../lib/paths";
import { saveFile } from "./dialog";
import { backupToDrive, restoreFromDrive } from "./drive-backup";

/**
 * APIs to perform a complete workspace export.
 * To export the entire workspace, a cache must be initialized first.
 * After the cache is ready, HTML documents sent from the renderer are stored in this cache directory.
 * When all documents are cached, `finishExport()` method compresses the cache directory and shows a save dialog.
 * Following the save operation, the cache directory gets cleared.
 */
export const HTMLExporterAPI = {
  async initializeExporterCache() {
    try {
      await rmIfExists(EXPORTER_CACHE_DIR);
      await fse.ensureDir(EXPORTER_CACHE_DIR);
    } catch (error) {
      logError(error);
    }
  },
  async pushToExporterCache(filename: string, content: string) {
    if (!(await fse.pathExists(EXPORTER_CACHE_DIR))) {
      throw new Error("Export cache was not initialized.");
    }
    await fse.writeFile(join(EXPORTER_CACHE_DIR, filename), content);
  },
  async finishExport() {
    try {
      if (!(await fse.pathExists(EXPORTER_CACHE_DIR))) {
        throw new Error("Export cache was not initialized.");
      }
      const { canceled, path } = await saveFile({
        buttonLabel: "Export",
        title: "Save your notes",
        defaultPath: "Workspace.zip",
      });
      if (canceled || !path) return;
      await zip(EXPORTER_CACHE_DIR, path);
      await fse.rm(EXPORTER_CACHE_DIR, { recursive: true, force: true });
    } catch (error) {
      logError(error);
    }
  },
};

export const BackupAPI = {
  async backup() {
    try {
      // initialize empty cache directory
      await rmIfExists(BACKUP_CACHE_DIR);
      await fse.ensureDir(BACKUP_CACHE_DIR);

      // copy user data
      await fse.copy(DATA_DIR, BACKUP_CACHE_DIR);

      const saveResult = await saveFile({
        buttonLabel: "Export",
        title: "Backup your data",
        defaultPath: `darkwrite-backup-${new Date().toDateString()}.zip`,
      });
      if (saveResult.canceled || !saveResult.path) return;
      await zip(BACKUP_CACHE_DIR, saveResult.path);
      await fse.rm(BACKUP_CACHE_DIR, { recursive: true, force: true });
    } catch (error) {
      logError(error);
    }
  },
  // custom: the data is not replaced here. Windows keeps the database locked
  // while the program runs, so the restored copy is set beside it and swapped
  // in at the next start (see lib/pending-restore.ts).
  async restore(archivePath: string) {
    try {
      await rmIfExists(RESTORE_CACHE_DIR);
      await extract(archivePath, { dir: RESTORE_CACHE_DIR });

      const isValidBackup =
        (await fse.exists(join(RESTORE_CACHE_DIR, "darkwrite.db"))) &&
        (await fse.exists(join(RESTORE_CACHE_DIR, "settings.json")));
      if (!isValidBackup)
        throw new Error(
          "This file does not appear to be a valid backup archive.",
        );

      // copied under another name first, so a copy cut short is never used
      const half = `${RESTORE_PENDING_DIR}-copying`;
      await rmIfExists(half);
      await rmIfExists(RESTORE_PENDING_DIR);
      await fse.copy(RESTORE_CACHE_DIR, half);
      await fse.rename(half, RESTORE_PENDING_DIR);

      dialog.showMessageBoxSync({
        message:
          os.type() === "Linux"
            ? "Your backup is ready. Flowy Writer needs to relaunch to finish restoring it."
            : "Your backup is ready. Flowy Writer will relaunch to finish restoring it.",
      });
      app.relaunch();
      app.exit();
    } catch (error) {
      log.error("!!! Restore failed.");
      logError(error);
      dialog.showMessageBoxSync({
        type: "error",
        message:
          "Something went wrong while restoring your backup. Your current data won't be affected.\n" +
          (error instanceof Error ? error.message : ""),
      });
    }
  },
};

function beginHtmlExport() {
  return ResultAsync.fromSafePromise(HTMLExporterAPI.initializeExporterCache());
}

function addHtml(filename: string, content: string): DwResultAsync<void> {
  return ResultAsync.fromPromise(
    HTMLExporterAPI.pushToExporterCache(filename, content),
    () => buildDwError("Not ready to export HTML files."),
  );
}

function finishHtmlExport() {
  return ResultAsync.fromSafePromise(HTMLExporterAPI.finishExport());
}

function createBackup() {
  return ResultAsync.fromSafePromise(BackupAPI.backup());
}

function restoreBackup(archivePath: string) {
  return ResultAsync.fromSafePromise(BackupAPI.restore(archivePath));
}

function chooseBackupArchive() {
  const result = dialog.showOpenDialogSync({
    title: "Choose a backup",
    filters: [{ extensions: ["zip"], name: "Zip archive" }],
    properties: ["openFile", "dontAddToRecent"],
  });
  if (!result) return okAsync(null);
  else return okAsync(result[0]);
}

export const BackupApiBridge: HandlerImplements<IBackupAPI> = {
  initCache: handler(beginHtmlExport),
  pushFile: handler(addHtml),
  finishExport: handler(finishHtmlExport),
  chooseArchive: handler(chooseBackupArchive),
  performBackup: handler(createBackup),
  // custom
  backupToDrive: handler(() => ResultAsync.fromSafePromise(backupToDrive())),
  restoreFromDrive: handler(() =>
    ResultAsync.fromSafePromise(
      restoreFromDrive((path) => BackupAPI.restore(path)),
    ),
  ),
  restoreBackup: handler(restoreBackup),
};
