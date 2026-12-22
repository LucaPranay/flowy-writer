import type { FontStyle } from "@darkwrite/common";

import { useEditorActions } from "./store/editor-actions";

export default function useStylePopover(noteId: string) {
  const { setEditorCustomizations } = useEditorActions();
  const setFont = (fontStyle: FontStyle, customFont?: string) => {
    if (!noteId) return;
    setEditorCustomizations(noteId, {
      font: fontStyle,
      ...(customFont && { customFont }),
    });
  };

  const setColor = (
    type: "backgroundColor" | "textColor",
    value: string | null,
  ) => {
    if (!noteId) return;
    setEditorCustomizations(noteId, {
      [type]: value,
    });
  };

  const setWide = (widePage: boolean) => {
    if (!noteId) return;
    setEditorCustomizations(noteId, { widePage });
  };

  return { setFont, setColor, setWide };
}
