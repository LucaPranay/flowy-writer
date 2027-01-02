// custom: the few Google Drive calls the backup button needs. No imports of
// Electron here, so that it can be tested alone.
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

/** the narrowest access Google offers: only files this program made itself */
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
export const BACKUP_FOLDER_NAME = "Flowy backup";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FILES_URL = "https://www.googleapis.com/drive/v3/files";
const UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";
const FOLDER_TYPE = "application/vnd.google-apps.folder";

export type GoogleClient = { clientId: string; clientSecret: string };

export class GoogleError extends Error {
  constructor(
    message: string,
    /** Google's short error name, such as invalid_grant */
    readonly code?: string,
  ) {
    super(message);
  }
}

/** reads the file Google gives for a "Desktop app" client */
export function parseClientFile(text: string): GoogleClient | null {
  try {
    const installed = JSON.parse(text)?.installed;
    const clientId = installed?.client_id;
    const clientSecret = installed?.client_secret;
    if (typeof clientId !== "string" || typeof clientSecret !== "string") {
      return null;
    }
    return { clientId, clientSecret };
  } catch {
    return null;
  }
}

/**
 * Whether a remembered sign-in belongs to another registration than the one
 * built into this program, so it can no longer be used.
 */
export function signInIsOutdated(
  saved: { client: GoogleClient } | null,
  builtIn: GoogleClient | null,
): boolean {
  return !!saved && !!builtIn && saved.client.clientId !== builtIn.clientId;
}

async function readJson(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (response.ok) return body;
  const code = typeof body.error === "string" ? body.error : body.error?.status;
  const message =
    body.error_description ?? body.error?.message ?? response.statusText;
  throw new GoogleError(`Google answered ${response.status}: ${message}`, code);
}

/**
 * Opens Google's sign-in page in the browser and waits for the answer on an
 * address only this computer can reach.
 */
export async function signIn(
  client: GoogleClient,
  openBrowser: (url: string) => unknown,
  fetcher: typeof fetch = fetch,
  timeoutMs = 5 * 60_000,
  /** gives the waiting up, when the user starts over */
  signal?: AbortSignal,
): Promise<string> {
  const verifier = randomBytes(48).toString("base64url");
  const state = randomBytes(24).toString("base64url");
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const redirectUri = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  let timer: NodeJS.Timeout | undefined;

  try {
    const code = await new Promise<string>((resolve, reject) => {
      timer = setTimeout(
        () => reject(new GoogleError("No answer from the sign-in page.")),
        timeoutMs,
      );
      signal?.addEventListener("abort", () =>
        reject(new GoogleError("Sign-in was given up.", "cancelled")),
      );
      server.on("request", (request, response) => {
        const query = new URL(request.url ?? "/", redirectUri).searchParams;
        // anything without our own random word is not Google's answer
        if (query.get("state") !== state) {
          response.writeHead(404).end();
          return;
        }
        const answer = query.get("code");
        response.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          Connection: "close",
        });
        response.end(
          `<!doctype html><title>Flowy Writer</title><p>${
            answer ? "Done." : "Sign-in was not completed."
          } You can close this tab and return to Flowy Writer.</p>`,
        );
        if (answer) resolve(answer);
        else reject(new GoogleError("Sign-in was not completed."));
      });
      const url = new URL(AUTH_URL);
      url.search = new URLSearchParams({
        client_id: client.clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: DRIVE_SCOPE,
        state,
        code_challenge: createHash("sha256")
          .update(verifier)
          .digest("base64url"),
        code_challenge_method: "S256",
        access_type: "offline",
        // always ask which account: the browser may be in another one
        prompt: "select_account consent",
      }).toString();
      openBrowser(url.toString());
    });

    const tokens = await readJson(
      await fetcher(TOKEN_URL, {
        method: "POST",
        body: new URLSearchParams({
          client_id: client.clientId,
          client_secret: client.clientSecret,
          code,
          code_verifier: verifier,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        }),
      }),
    );
    if (!tokens.refresh_token) {
      throw new GoogleError("Google did not give a lasting permission.");
    }
    return tokens.refresh_token as string;
  } finally {
    clearTimeout(timer);
    server.closeAllConnections();
    server.close();
  }
}

/** a short-lived key for the next few calls */
export async function getAccessToken(
  client: GoogleClient,
  refreshToken: string,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const tokens = await readJson(
    await fetcher(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({
        client_id: client.clientId,
        client_secret: client.clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    }),
  );
  return tokens.access_token as string;
}

async function findOrCreateFolder(
  auth: { Authorization: string },
  fetcher: typeof fetch,
): Promise<string> {
  const search = new URLSearchParams({
    q: `name = '${BACKUP_FOLDER_NAME}' and mimeType = '${FOLDER_TYPE}' and trashed = false`,
    fields: "files(id)",
  });
  const found = await readJson(
    await fetcher(`${FILES_URL}?${search}`, { headers: auth }),
  );
  if (found.files?.length) return found.files[0].id as string;

  const made = await readJson(
    await fetcher(`${FILES_URL}?fields=id`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        name: BACKUP_FOLDER_NAME,
        mimeType: FOLDER_TYPE,
      }),
    }),
  );
  return made.id as string;
}

/** Puts a new file in the backup folder. Older files are never touched. */
export async function uploadBackup(
  accessToken: string,
  name: string,
  data: Uint8Array<ArrayBuffer>,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const auth = { Authorization: `Bearer ${accessToken}` };
  const folderId = await findOrCreateFolder(auth, fetcher);

  const start = await fetcher(`${UPLOAD_URL}?uploadType=resumable`, {
    method: "POST",
    headers: {
      ...auth,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": "application/zip",
      "X-Upload-Content-Length": String(data.byteLength),
    },
    body: JSON.stringify({ name, parents: [folderId] }),
  });
  const session = start.headers.get("location");
  if (!start.ok || !session) {
    await readJson(start);
    throw new GoogleError("Google did not accept the upload.");
  }

  const saved = await readJson(
    await fetcher(session, {
      method: "PUT",
      headers: { "Content-Type": "application/zip" },
      body: data,
    }),
  );
  if (!saved.id) throw new GoogleError("The upload was not finished.");
}

export type DriveBackup = { id: string; name: string };

/** the newest copies this program has put in the Drive, newest first */
export async function listBackups(
  accessToken: string,
  fetcher: typeof fetch = fetch,
): Promise<DriveBackup[]> {
  const search = new URLSearchParams({
    q: `name contains '${BACKUP_FOLDER_NAME}' and mimeType != '${FOLDER_TYPE}' and trashed = false`,
    orderBy: "createdTime desc",
    pageSize: "6",
    fields: "files(id,name)",
  });
  const found = await readJson(
    await fetcher(`${FILES_URL}?${search}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
  );
  return found.files ?? [];
}

export async function downloadBackup(
  accessToken: string,
  id: string,
  fetcher: typeof fetch = fetch,
): Promise<Uint8Array> {
  const response = await fetcher(
    `${FILES_URL}/${encodeURIComponent(id)}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!response.ok) await readJson(response);
  return new Uint8Array(await response.arrayBuffer());
}

/** "Flowy backup 2026-12-30 14-05-09.zip", in the computer's own time */
export function backupFileName(now = new Date()) {
  const two = (n: number) => String(n).padStart(2, "0");
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const time = `${two(now.getHours())}-${two(now.getMinutes())}-${two(now.getSeconds())}`;
  return `${BACKUP_FOLDER_NAME} ${day} ${time}.zip`;
}
