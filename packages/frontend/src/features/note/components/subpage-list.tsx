// custom: under the title of a page, the list of its subpages
import { ChevronRight } from "lucide-react";
import { use, useState } from "react";
import { useTranslation } from "react-i18next";
import { EditorContext } from "@/features/editor/store/editor-context";
import { useAppSelector } from "@/features/store/hooks";
import { cn, getNoteIcon } from "@/lib/utils";
import { navigateToNote } from "../../navigation/navigator";
import { NoteContextMenuContainer } from "../note-context-menu";
import { selectNotesByParentId } from "../store/note-selectors";

// custom: the list is closed until it is opened; each page remembers its state
const OPEN_KEY = "dw-subpages-open";

function readOpen(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(OPEN_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function SubpageList() {
  const { noteId } = use(EditorContext);
  const { t } = useTranslation();
  const workspaceId = useAppSelector((s) => s.session.workspaceId);
  const subpages = useAppSelector((s) =>
    selectNotesByParentId(s, workspaceId ?? "", noteId),
  );
  // the pages opened or closed since this list appeared
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  if (!noteId || subpages.length === 0) return null;
  const open = changed[noteId] ?? readOpen().includes(noteId);
  const toggle = () => {
    const rest = readOpen().filter((id) => id !== noteId);
    localStorage.setItem(
      OPEN_KEY,
      JSON.stringify(open ? rest : [...rest, noteId]),
    );
    setChanged({ ...changed, [noteId]: !open });
  };
  return (
    <nav aria-label="Subpages" className="flex flex-col gap-0.5 select-none">
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className="flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 -mx-1.5 text-xs opacity-60 hover:opacity-100 hover:hover-default cursor-pointer"
      >
        <ChevronRight
          className={cn("size-3.5 transition-transform", open && "rotate-90")}
        />
        Subpages ({subpages.length})
      </button>
      {(open ? subpages : []).map((note) => (
        <NoteContextMenuContainer key={note.id} noteId={note.id}>
          <button
            type="button"
            onClick={() => navigateToNote(note.id)}
            className="flex items-center gap-2 rounded-md px-1.5 py-1 -mx-1.5 text-start text-sm hover:hover-default cursor-pointer"
          >
            <span className="flex shrink-0">{getNoteIcon(note.icon)}</span>
            <span className="truncate font-medium underline-offset-2">
              {note.title || t("defaults.pageTitle")}
            </span>
          </button>
        </NoteContextMenuContainer>
      ))}
    </nav>
  );
}
