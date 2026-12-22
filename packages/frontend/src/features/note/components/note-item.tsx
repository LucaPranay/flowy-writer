import { ChevronRight, Plus } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { TextTooltip } from "@/components/ui/tooltip";
import { DropPosition } from "@/features/dnd/proximity-dnd";
import { MdMark } from "@/features/external-file/md-mark";
import { navigateToNote } from "@/features/navigation/navigator";
import { appSessionSlice } from "@/features/session/session-slice";
import { useAppDispatch, useAppSelector } from "@/features/store/hooks";
import { cn, getNoteIcon } from "@/lib/utils";
import { useNoteById } from "../hooks/use-note-by-id";
import { useNoteFromURL } from "../hooks/use-note-from-url";
import { useNoteItemDnD } from "../hooks/use-note-item-drag";
import { NoteContextMenuContainer } from "../note-context-menu";
import { createNote } from "../store/note.thunk";
import { selectSubpageCount } from "../store/note-selectors";
import type { NoteTreeItem } from "../store/notes-ui-selectors";
import { notesUiSlice } from "../store/notes-ui-slice";
import { NoteTitle } from "./note-title";

export type NoteItemProps = {
  item: NoteTreeItem;
} & React.ComponentProps<"div">;

function HeadingItem({ item, className, ...props }: NoteItemProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  // custom: "All notes" has a + button that creates a page at the top level
  const isAllNotes = item.type === "allNotesHeading";

  const handleClick = () => {
    const action =
      item.type === "allNotesHeading"
        ? appSessionSlice.actions.setAllNotesViewOpen
        : appSessionSlice.actions.setFavoritesViewOpen;
    dispatch(action(!item.expanded));
  };

  return (
    <div
      tabIndex={0}
      onClick={handleClick}
      className={cn(
        "group flex justify-start text-start place-items-start select-none w-full items-center gap-2 rounded-md text-sm hover:hover-default p-1.5 pl-2  hover:opacity-100 opacity-75 duration-75 transition-opacity active:pushdown-98% active:opacity-90",
        className,
      )}
      {...props}
    >
      <span>
        {t(
          item.type === "allNotesHeading"
            ? "sidebar.title.allNotes"
            : "sidebar.title.favorites",
        )}
      </span>
      <ChevronRight
        className={cn(
          "size-4 transition-transform duration-100 place-self-center",
          item.expanded && "rotate-90",
        )}
      />
      {isAllNotes && (
        <TextTooltip text="New page">
          <button
            type="button"
            aria-label="New page"
            onClick={(e) => {
              e.stopPropagation();
              dispatch(appSessionSlice.actions.setAllNotesViewOpen(true));
              dispatch(createNote({ parentId: null, navigateAfter: true }));
            }}
            onKeyDown={(e) => e.stopPropagation()}
            className="ml-auto hover:bg-secondary/50 size-5 rounded-[6px] hidden group-hover:flex group-focus-within:flex justify-center items-center"
          >
            <Plus className="size-4" />
          </button>
        </TextTooltip>
      )}
    </div>
  );
}

function CreateNew({ item, className, ...props }: NoteItemProps) {
  const { t } = useTranslation();

  return (
    <div
      // custom: the extra 18 px is the column of the arrow
      style={{ paddingLeft: `${24 + item.depth * 6}px` }}
      className={cn(
        "text-start select-none active:pushdown-99% w-full items-center gap-2 rounded-md text-sm p-1.5 opacity-50",
        className,
      )}
      {...props}
    >
      <span>{t("sidebar.notes.noPages")}</span>
    </div>
  );
}

const positionToClassName: Record<DropPosition, string> = {
  [DropPosition.Top]: "dnd-top-edge",
  [DropPosition.Center]: "bg-primary/10",
  [DropPosition.Bottom]: "dnd-bottom-edge",
};

export function NoteItem({ item, className, ...props }: NoteItemProps) {
  const { note } = useNoteById(item.id);
  const activeNoteId = useNoteFromURL();
  const dispatch = useAppDispatch();
  const {
    onDragLeave,
    onDragEnter,
    onDragOver,
    isDraggingOver,
    position,
    onDrag,
    onDrop,
  } = useNoteItemDnD(item);
  const { t } = useTranslation();
  const subpages = useAppSelector((s) => selectSubpageCount(s, item.id));
  if (item.type === "allNotesHeading" || item.type === "favoriteHeading")
    return <HeadingItem {...{ item, className, ...props }} />;
  if (item.type === "spacer") return <div className="h-2" />;
  if (item.type === "createNew")
    return <CreateNew {...{ item, className, ...props }} />;

  if (!note) return null;
  // custom: an open note keeps its arrow, so it can be closed even when empty
  const hasArrow = subpages > 0 || !!item.expanded;

  const toggleCollapsed = () => {
    const action =
      item.type === "favorite"
        ? item.expanded
          ? notesUiSlice.actions.collapseFavorite
          : notesUiSlice.actions.expandFavorite
        : item.expanded
          ? notesUiSlice.actions.collapseNote
          : notesUiSlice.actions.expandNote;

    dispatch(action(item.id));
  };

  return (
    <NoteContextMenuContainer noteId={item.id}>
      <div
        draggable
        onDrop={onDrop}
        onDragStart={onDrag}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        tabIndex={0}
        style={{ paddingLeft: `${6 + item.depth * 6}px` }}
        onClick={() => navigateToNote(item.id)}
        className={cn(
          // custom: arrow, icon, title, then the count or the + button
          "group grid grid-cols-[12px_20px_1fr_20px] select-none active:pushdown-99% w-full items-center gap-1.5 rounded-md text-sm hover:hover-default p-1.5 focus:outline-0 focus-visible:active-default",
          activeNoteId === item.id && "active-default",
          isDraggingOver && position ? positionToClassName[position] : null,
          className,
        )}
        {...props}
      >
        {/* custom: always visible, and only on notes that have subpages */}
        {hasArrow ? (
          <button
            type="button"
            aria-label={item.expanded ? "Hide subpages" : "Show subpages"}
            aria-expanded={!!item.expanded}
            onClick={(e) => {
              e.stopPropagation();
              toggleCollapsed();
            }}
            onKeyDown={(e) => e.stopPropagation()}
            className="flex h-5 w-3 items-center justify-center rounded-[4px] opacity-75 hover:opacity-100 hover:hover-default"
          >
            <ChevronRight
              className={cn(
                "size-3.5 shrink-0 transition-transform duration-100",
                item.expanded && "rotate-90",
              )}
            />
          </button>
        ) : (
          <span />
        )}
        <span className="flex size-5 items-center justify-center">
          {getNoteIcon(note.icon, "size-4")}
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <NoteTitle className="flex-1 truncate text-left select-none opacity-75 group-hover:opacity-100">
            {note.title}
          </NoteTitle>
          {/* custom: marks a note that was copied from a .md file */}
          <MdMark noteId={item.id} />
        </span>
        <span className="flex size-5 items-center justify-center">
          {subpages > 0 && (
            <span
              data-testid="subpage-count"
              className="text-xs tabular-nums opacity-50 group-hover:hidden"
            >
              {subpages}
            </span>
          )}
          <TextTooltip text={t("sidebar.notes.contextmenu.newSubpage")}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                dispatch(
                  createNote({ parentId: item.id, navigateAfter: true }),
                );
                dispatch(notesUiSlice.actions.expandNote(item.id));
              }}
              className={cn(
                "hover:bg-secondary/50 size-5 rounded-[6px] group-hover:flex hidden justify-center items-center",
                isDraggingOver && "hidden",
              )}
            >
              <Plus className="size-4" />
            </button>
          </TextTooltip>
        </span>
      </div>
    </NoteContextMenuContainer>
  );
}
