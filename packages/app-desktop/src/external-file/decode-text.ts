// custom: old .txt files are not always UTF-8 (Notepad wrote ANSI or UTF-16),
// so the letters are worked out from the file itself

/** The text of a file: UTF-16 by its mark, else UTF-8, else Central European. */
export function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes);
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // windows-1250 holds the Romanian letters of old files
    return new TextDecoder("windows-1250").decode(bytes);
  }
}
