import type { NoteCustomization, NoteStyle } from "@darkwrite/common";
import { useMemo } from "react";
import { settingsSlice } from "@/features/settings/store/settings-slice";
import { useAppDispatch } from "@/features/store/hooks";
import type { AppDispatch } from "@/features/store/types";
import type { EditorContent } from "../types";
import { MARKDOWN_STYLE_ID } from "./editor-selectors";
import { editorSlice, type FormattingState } from "./editor-slice";

/** @deprecated WHAT ABOUT JUST USING THE SLICE ACTIONS?? */
export const getEditorActions = (dispatch: AppDispatch) => ({
  setEditorCustomizations(
    noteId: string,
    customizations: Partial<NoteCustomization>,
  ) {
    // custom: a .md file shown read only has its look in the settings
    if (noteId === MARKDOWN_STYLE_ID) {
      dispatch(
        settingsSlice.actions.update({
          editor: { markdownStyle: customizations as NoteStyle },
        }),
      );
      return;
    }
    dispatch(
      editorSlice.actions.updateDocumentCustomizations({
        noteId,
        customizations,
      }),
    );
  },

  setEditorContent(noteId: string, content: EditorContent) {
    dispatch(
      editorSlice.actions.updateDocumentContent({
        noteId,
        content,
      }),
    );
  },

  setWordCount(noteId: string, wordCount: number) {
    dispatch(
      editorSlice.actions.setWordCount({
        noteId,
        wordCount,
      }),
    );
  },

  setCharacterCount(noteId: string, characterCount: number) {
    dispatch(
      editorSlice.actions.setCharacterCount({
        noteId,
        characterCount,
      }),
    );
  },

  setCanUndo(noteId: string, canUndo: boolean) {
    dispatch(
      editorSlice.actions.setCanUndo({
        noteId,
        canUndo,
      }),
    );
  },

  setCanRedo(noteId: string, canRedo: boolean) {
    dispatch(
      editorSlice.actions.setCanRedo({
        noteId,
        canRedo,
      }),
    );
  },

  setFormattingState(noteId: string, formattingState: FormattingState) {
    dispatch(
      editorSlice.actions.setFormattingState({
        noteId,
        formattingState,
      }),
    );
  },

  showCenterView(noteId: string) {
    dispatch(editorSlice.actions.showCenterView(noteId));
  },

  closeCenterView() {
    dispatch(editorSlice.actions.closeCenterView());
  },

  setEditable(editable: boolean) {
    dispatch(editorSlice.actions.setEditable(editable));
  },
});

/** @deprecated WHAT ABOUT JUST USING THE SLICE ACTIONS?? */
export function useEditorActions() {
  const dispatch = useAppDispatch();
  const actions = useMemo(() => getEditorActions(dispatch), [dispatch]);
  return actions;
}
