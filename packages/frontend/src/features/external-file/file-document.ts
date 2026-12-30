// custom: turns the content of a file into a page. A .txt file is plain text:
// nothing in it is read as Markdown and every line stays on its own line.
import type { EditorContent } from "@/features/editor/types";
import {
  htmlToDocument,
  markdownToDocument,
} from "@/features/export/serializers";

export const isTextFile = (path: string) => /\.txt$/i.test(path);

export function textToDocument(text: string) {
  // empty lines separate paragraphs; one more empty line is one empty paragraph
  const blocks = text.replace(/\r\n?/g, "\n").trimEnd().split("\n\n");
  return {
    type: "doc",
    content: blocks.map((block) => ({
      type: "paragraph",
      content: block
        .split("\n")
        .flatMap((line, index) => [
          ...(index > 0 ? [{ type: "hardBreak" }] : []),
          ...(line ? [{ type: "text", text: line }] : []),
        ]),
    })),
  };
}

export function fileToDocument(path: string, content: string) {
  if (isTextFile(path)) return textToDocument(content) as EditorContent;
  if (/\.html?$/i.test(path)) return htmlToDocument(content);
  return markdownToDocument(content);
}
