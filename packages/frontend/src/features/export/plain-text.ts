// custom: a note as a .txt file: the words and the lines, without any styling.
// The other way round from textToDocument, so an imported file comes out the same.
import type { EditorContent } from "@/features/editor/types";

type Node = EditorContent;

const inline = (node: Node): string => {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(inline).join("");
};

function block(node: Node): string {
  const children = node.content ?? [];
  if (/list$/i.test(node.type ?? "")) {
    const start = Number(node.attrs?.start ?? 1);
    return children
      .map((item, i) => {
        let mark = "- ";
        if (node.type === "orderedList") mark = `${start + i}. `;
        if (item.type === "taskItem") {
          mark = item.attrs?.checked ? "[x] " : "[ ] ";
        }
        const text = (item.content ?? []).map(block).join("\n");
        return mark + text.replace(/\n/g, `\n${" ".repeat(mark.length)}`);
      })
      .join("\n");
  }
  if (node.type === "tableRow") {
    return children.map((cell) => inline(cell)).join("\t");
  }
  if (node.type === "table") return children.map(block).join("\n");
  const nested = children.some(
    (c) => c.type !== "text" && c.type !== "hardBreak" && c.content,
  );
  return nested ? children.map(block).join("\n\n") : inline(node);
}

export const documentToText = (doc: EditorContent) =>
  `${(doc.content ?? []).map(block).join("\n\n").trimEnd()}\n`;
