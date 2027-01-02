// custom: "Back up to Google Drive" and "Restore from Google Drive". The sign-in details are kept beside the data
// folder, not inside it, so they are never part of a backup or lost by a restore.
import { dialog, safeStorage, shell } from "electron";
import fse from "fs-extra";
import { zip } from "zip-a-folder";
import {
  BACKUP_FOLDER_NAME,
  backupFileName,
  downloadBackup,
  type GoogleClient,
  GoogleError,
  getAccessToken,
  listBackups,
  parseClientFile,
  signIn,
  signInIsOutdated,
  uploadBackup,
} from "../lib/google-drive";
import { logError } from "../lib/log";
import { DATA_DIR, Paths } from "../lib/paths";

type Saved = { client: GoogleClient; refreshToken?: string };

const SAVED_PATH = Paths.inRoot("google-drive.bin");
/** the registration built into the program, if this build has one */
declare const __GOOGLE_CLIENT_FILE__: string;
const BUILT_IN = parseClientFile(__GOOGLE_CLIENT_FILE__);
/** set while the browser's answer is awaited */
let waiting: AbortController | undefined;

async function load(): Promise<Saved | null> {
  try {
    const encrypted = await fse.readFile(SAVED_PATH);
    return JSON.parse(safeStorage.decryptString(encrypted));
  } catch {
    return null;
  }
}

async function save(saved: Saved) {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error("This computer cannot store the sign-in safely.");
  }
  await fse.writeFile(
    SAVED_PATH,
    safeStorage.encryptString(JSON.stringify(saved)),
  );
}

async function chooseClient(): Promise<GoogleClient | null> {
  const chosen = await dialog.showOpenDialog({
    title: "Choose the file you downloaded from Google (client_secret….json)",
    filters: [{ extensions: ["json"], name: "Google client file" }],
    properties: ["openFile", "dontAddToRecent"],
  });
  if (chosen.canceled || !chosen.filePaths[0]) return null;
  const client = parseClientFile(
    await fse.readFile(chosen.filePaths[0], "utf-8"),
  );
  if (!client) {
    throw new Error(
      'This is not a Google client file for a "Desktop app" client.',
    );
  }
  return client;
}

async function zipData(): Promise<Uint8Array<ArrayBuffer>> {
  const work = await fse.mkdtemp(Paths.inCache("flowy-drive-"));
  try {
    await fse.copy(DATA_DIR, `${work}/data`);
    await zip(`${work}/data`, `${work}/backup.zip`);
    return new Uint8Array(await fse.readFile(`${work}/backup.zip`));
  } finally {
    await fse.rm(work, { recursive: true, force: true });
  }
}

/** a key to the Drive, signing in first when needed; null when given up */
async function openDrive(): Promise<string | null> {
  let saved = await load();
  // a sign-in made with another registration is set aside, not deleted
  if (signInIsOutdated(saved, BUILT_IN)) {
    await fse.move(SAVED_PATH, `${SAVED_PATH}.old`, { overwrite: true });
    saved = null;
  }
  if (!saved) {
    const client = BUILT_IN ?? (await chooseClient());
    if (!client) return null;
    saved = { client };
    await save(saved);
  }

  const { client } = saved;
  const connect = async () => {
    waiting = new AbortController();
    let refreshToken: string;
    try {
      refreshToken = await signIn(
        client,
        (url) => shell.openExternal(url),
        fetch,
        undefined,
        waiting.signal,
      );
    } finally {
      waiting = undefined;
    }
    await save({ client, refreshToken });
    return refreshToken;
  };

  const refreshToken = saved.refreshToken ?? (await connect());
  try {
    return await getAccessToken(client, refreshToken);
  } catch (error) {
    // the permission was withdrawn or ran out: ask for it again, once
    if (!(error instanceof GoogleError) || error.code !== "invalid_grant") {
      throw error;
    }
    return getAccessToken(client, await connect());
  }
}

let current: Promise<void> | undefined;

/** one Drive job at a time, with the error shown to the user */
async function guarded(failure: string, job: () => Promise<void>) {
  if (current) {
    // a click while the browser never answered (Google showed an error page,
    // or the tab was closed) starts over; a copy on its way is left alone
    if (!waiting) return;
    waiting.abort();
    await current;
    // another click got there first
    if (current !== undefined) return;
  }
  current = attempt(failure, job).finally(() => {
    current = undefined;
  });
  await current;
}

async function attempt(failure: string, job: () => Promise<void>) {
  try {
    await job();
  } catch (error) {
    if (error instanceof GoogleError && error.code === "cancelled") return;
    logError(error);
    // a client that Google no longer knows must be chosen again
    if (error instanceof GoogleError && error.code === "invalid_client") {
      await fse.rm(SAVED_PATH, { force: true });
    }
    void dialog.showMessageBox({
      type: "error",
      message: failure,
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}

export const backupToDrive = () =>
  guarded("The backup to Google Drive did not work.", async () => {
    const accessToken = await openDrive();
    if (!accessToken) return;
    const name = backupFileName();
    await uploadBackup(accessToken, name, await zipData());
    void dialog.showMessageBox({
      message: "The backup is in Google Drive.",
      detail: `Folder "${BACKUP_FOLDER_NAME}", file "${name}".`,
    });
  });

/** the chosen copy is downloaded and handed to the ordinary restore */
export const restoreFromDrive = (
  restore: (archivePath: string) => Promise<void>,
) =>
  guarded("The restore from Google Drive did not work.", async () => {
    const accessToken = await openDrive();
    if (!accessToken) return;
    const backups = await listBackups(accessToken);
    if (!backups.length) {
      void dialog.showMessageBox({
        message: "There is no backup in Google Drive yet.",
      });
      return;
    }
    const cancel = backups.length;
    const { response } = await dialog.showMessageBox({
      type: "warning",
      message: "Which copy do you want to restore?",
      detail:
        "Your current notes will be REPLACED by the copy you choose. They are not merged.",
      buttons: [
        ...backups.map((backup) => backup.name.replace(/\.zip$/, "")),
        "Cancel",
      ],
      defaultId: cancel,
      cancelId: cancel,
      noLink: true,
    });
    const chosen = backups[response];
    if (!chosen) return;
    const work = await fse.mkdtemp(Paths.inCache("flowy-drive-"));
    const archive = `${work}/backup.zip`;
    await fse.writeFile(archive, await downloadBackup(accessToken, chosen.id));
    await restore(archive);
  });
