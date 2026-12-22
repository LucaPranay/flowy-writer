import type {
  NoteContent,
  NoteCustomization,
  NoteStyle,
} from "@darkwrite/common";
import type { RootState } from "@/features/store/types";

// custom: the same pair of note settings and default style gives the same object
const merged = new WeakMap<
  NoteCustomization,
  { style: NoteStyle; result: NoteCustomization }
>();

/** custom: what a note has of its own, completed by the default style */
function withDefaultStyle(
  own: NoteCustomization,
  style: NoteStyle | null | undefined,
): NoteCustomization {
  if (!style) return own;
  const known = merged.get(own);
  if (known?.style === style) return known.result;
  const result: NoteCustomization = {
    ...own,
    font: own.font ?? style.font,
    customFont: own.customFont ?? style.customFont ?? undefined,
    // null means "the reader chose no colour", so it stays
    textColor: own.textColor === undefined ? style.textColor : own.textColor,
    backgroundColor:
      own.backgroundColor === undefined
        ? style.backgroundColor
        : own.backgroundColor,
    widePage: own.widePage ?? style.widePage,
  };
  merged.set(own, { style, result });
  return result;
}

// custom: stands in for a note id on the screen of a read only .md file, so the
// brush menu works there. Its look is kept in the settings, not in the file.
export const MARKDOWN_STYLE_ID = "@md-file";
const PLAIN: NoteCustomization = {};

export const selectEditorCustomizations = (
  state: RootState,
  noteId: string,
) => {
  const own =
    noteId === MARKDOWN_STYLE_ID
      ? ((state.settings.editor.markdownStyle as NoteCustomization | null) ??
        PLAIN)
      : state.editor.docs[noteId]?.customizations;
  return own && withDefaultStyle(own, state.settings.editor.defaultStyle);
};

export const selectEditorContent = (state: RootState, noteId: string) =>
  state.editor.docs[noteId]?.contents;

export const selectCoverImageSource = (state: RootState, noteId: string) =>
  state.editor.docs[noteId]?.customizations.coverImageSource;

export const selectIsWidePage = (state: RootState, noteId: string) =>
  selectEditorCustomizations(state, noteId)?.widePage ?? false;

export const selectWordCount = (state: RootState, noteId: string) =>
  state.editor.wordCount[noteId] ?? 0;

export const selectCharacterCount = (state: RootState, noteId: string) =>
  state.editor.characterCount[noteId] ?? 0;

export const selectCanUndo = (state: RootState, noteId: string) =>
  state.editor.canUndo[noteId] ?? false;

export const selectCanRedo = (state: RootState, noteId: string) =>
  state.editor.canRedo[noteId] ?? false;

export const selectFormattingState = (state: RootState, noteId: string) =>
  state.editor.formattingState[noteId] ?? null;

export const selectCenterViewState = (state: RootState) =>
  state.editor.centerView;

export const selectEditorEditable = (state: RootState) => state.editor.editable;

export const selectContentLoaded = (state: RootState, noteId: string) =>
  !!state.editor.docs[noteId];

export const selectFullNoteContent: (
  state: RootState,
  noteId: string,
) => NoteContent | undefined = (state, noteId) => state.editor.docs[noteId];

export const selectPropertyVisibility = (state: RootState) =>
  state.session.propertiesOpen;
