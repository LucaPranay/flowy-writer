import { cleanNoteTitle } from "@darkwrite/common";
import { use, useState } from "react";
import { useTranslation } from "react-i18next";
import DynamicTextarea from "@/components/dynamic-textarea";
import { EditorContext } from "@/features/editor/store/editor-context";
import { selectNoteTitle } from "@/features/note/store/note-selectors";
import { useTitleUpdater } from "@/features/note/store/update-note";
import { useAppSelector } from "@/features/store/hooks";
import { emitEditorEvent } from "../event/editor-bus";
import { EditorEventType } from "../event/types";
import { hasSavedScroll } from "../hooks/use-scroll-memory";
import { UtilityNodes } from "../node-types";

export function TitleEditField() {
  const { noteId, instanceId } = use(EditorContext);
  const titleUpdater = useTitleUpdater(noteId);
  const title = useAppSelector((s) => selectNoteTitle(s, noteId));
  const { t } = useTranslation();
  // custom: a page that reopens further down is not pulled back to its title.
  // Decided once, when the page opens: the saved place disappears as soon as the
  // page is back at the top, and asking again moved the cursor to the title in
  // the middle of typing.
  const [focusOnOpen] = useState(() => !hasSavedScroll(noteId));

  return (
    <DynamicTextarea
      className="text-[length:calc(2.25rem*var(--dw-text-zoom,1)/var(--dw-ui-scale,1))] leading-[1.1111111] font-semibold box-border h-auto overflow-hidden resize-none grow outline-hidden block"
      defaultValue={title}
      preventNewline
      placeholder={t("defaults.pageTitle")}
      autoFocus={focusOnOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          emitEditorEvent({
            noteId,
            type: EditorEventType.INSERT_CONTENT,
            payload: {
              position: 0,
              content: UtilityNodes.EmptyParagraph,
            },
            targetInstanceId: instanceId,
          });
          emitEditorEvent({
            noteId,
            type: EditorEventType.FOCUS,
            targetInstanceId: instanceId,
          });
        }
      }}
      onValueChange={(val) => titleUpdater.update(cleanNoteTitle(val))}
    />
  );
}
