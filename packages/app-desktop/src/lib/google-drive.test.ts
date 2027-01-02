// custom: the Drive backup against a stand-in for Google (no network)
import { createHash } from "node:crypto";
import {
  backupFileName,
  downloadBackup,
  getAccessToken,
  listBackups,
  parseClientFile,
  signIn,
  signInIsOutdated,
  uploadBackup,
} from "./google-drive";

const client = { clientId: "id-1", clientSecret: "secret-1" };
const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers });

describe("google drive backup", () => {
  it("reads only a desktop client file", () => {
    expect(
      parseClientFile('{"installed":{"client_id":"a","client_secret":"b"}}'),
    ).toEqual({ clientId: "a", clientSecret: "b" });
    expect(parseClientFile('{"web":{"client_id":"a"}}')).toBeNull();
    expect(parseClientFile("not json")).toBeNull();
  });

  it("signs in through the local address and ignores a wrong state", async () => {
    let sent: URLSearchParams | undefined;
    let challenge = "";
    let wrongStatus = 0;
    const token = await signIn(
      client,
      async (url) => {
        const asked = new URL(url).searchParams;
        challenge = asked.get("code_challenge") ?? "";
        const back = asked.get("redirect_uri");
        wrongStatus = (await fetch(`${back}/?code=bad&state=wrong`)).status;
        await fetch(`${back}/?code=good&state=${asked.get("state")}`);
      },
      async (_url, init) => {
        sent = init?.body as URLSearchParams;
        return json({ refresh_token: "lasting" });
      },
    );
    expect(token).toBe("lasting");
    expect(wrongStatus).toBe(404);
    expect(sent?.get("code")).toBe("good");
    expect(
      createHash("sha256")
        .update(sent?.get("code_verifier") ?? "")
        .digest("base64url"),
    ).toBe(challenge);
  });

  it("can be given up while the browser does not answer", async () => {
    const stop = new AbortController();
    const waiting = signIn(
      client,
      () => stop.abort(),
      fetch,
      undefined,
      stop.signal,
    );
    await expect(waiting).rejects.toMatchObject({ code: "cancelled" });
  });

  it("passes on Google's error name", async () => {
    await expect(
      getAccessToken(client, "old", async () =>
        json({ error: "invalid_grant" }, 400),
      ),
    ).rejects.toMatchObject({ code: "invalid_grant" });
  });

  it("makes the folder once and uploads into it", async () => {
    const calls: string[] = [];
    const data = new Uint8Array([1, 2, 3]);
    await uploadBackup("access", "b.zip", data, async (url, init) => {
      const address = String(url);
      calls.push(`${init?.method ?? "GET"} ${address.split("?")[0]}`);
      if (address.includes("uploadType=resumable")) {
        expect(JSON.parse(init?.body as string).parents).toEqual(["folder-1"]);
        return json({}, 200, { location: "https://upload.test/session" });
      }
      if (address === "https://upload.test/session") {
        expect(init?.body).toBe(data);
        return json({ id: "file-1" });
      }
      return init?.method === "POST"
        ? json({ id: "folder-1" })
        : json({ files: [] });
    });
    expect(calls).toEqual([
      "GET https://www.googleapis.com/drive/v3/files",
      "POST https://www.googleapis.com/drive/v3/files",
      "POST https://www.googleapis.com/upload/drive/v3/files",
      "PUT https://upload.test/session",
    ]);
  });

  it("uses the folder it made before", async () => {
    const calls: string[] = [];
    await uploadBackup("a", "b.zip", new Uint8Array([1]), async (url, init) => {
      const address = String(url);
      calls.push(`${init?.method ?? "GET"} ${address}`);
      if (address.includes("uploadType=resumable")) {
        expect(JSON.parse(init?.body as string).parents).toEqual(["old"]);
        return json({}, 200, { location: "https://upload.test/s" });
      }
      return address === "https://upload.test/s"
        ? json({ id: "f" })
        : json({ files: [{ id: "old" }] });
    });
    expect(calls).toHaveLength(3);
  });

  it("lists the copies and downloads one", async () => {
    const found = await listBackups("a", async () =>
      json({ files: [{ id: "f1", name: "Flowy backup x.zip" }] }),
    );
    expect(found).toEqual([{ id: "f1", name: "Flowy backup x.zip" }]);
    const data = await downloadBackup("a", "f1", async (url) => {
      expect(String(url)).toContain("/files/f1?alt=media");
      return new Response(new Uint8Array([7, 8]));
    });
    expect([...data]).toEqual([7, 8]);
  });

  it("names the file by date and time", () => {
    expect(backupFileName(new Date(2026, 11, 30, 9, 5, 7))).toBe(
      "Flowy backup 2026-12-30 09-05-07.zip",
    );
  });
});

describe("signInIsOutdated", () => {
  const built = { clientId: "built", clientSecret: "s" };
  const other = { client: { clientId: "other", clientSecret: "s" } };

  it("keeps everything when the program has no registration of its own", () => {
    expect(signInIsOutdated(other, null)).toBe(false);
  });

  it("has nothing to set aside before the first sign-in", () => {
    expect(signInIsOutdated(null, built)).toBe(false);
  });

  it("keeps a sign-in made with the built-in registration", () => {
    expect(signInIsOutdated({ client: built }, built)).toBe(false);
  });

  it("sets aside a sign-in made with another registration", () => {
    expect(signInIsOutdated(other, built)).toBe(true);
  });
});
