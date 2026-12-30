// custom: a small ".md" or ".txt" mark next to a note copied from a file
import { useCopyExtension } from "./store";

export function MdMark({ noteId }: { noteId: string }) {
  const extension = useCopyExtension(noteId);
  if (!extension) return null;
  return (
    <span
      title={`Copy of a ${extension} file`}
      className="shrink-0 rounded border border-current px-1 text-[10px] leading-4 opacity-60 select-none"
    >
      {extension}
    </span>
  );
}
