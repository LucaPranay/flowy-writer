// custom: three saved looks at the top of the brush menu. Holding a button saves
// everything in the menu into it; a click brings that look back, on the open
// note and as the default for notes that have no own font or colours.
import { FONT_VARS, FontStyle, type StylePreset } from "@darkwrite/common";
import { useEffect, useRef, useState } from "react";
import { useEditorSettings } from "@/features/settings/hooks/use-settings";
import { useSettingsActions } from "@/features/settings/store/settings-actions";
import { useAppStore } from "@/features/store/hooks";
import { cn } from "@/lib/utils";
import { useEditorActions } from "./store/editor-actions";
import { selectEditorCustomizations } from "./store/editor-selectors";
import { getTextZoom, setTextZoom } from "./text-zoom";

const HOLD_MS = 700;
const SLOTS = [0, 1, 2];

/** the font of a saved look, so its button is written in it */
function fontOf({ font, customFont }: StylePreset) {
  if (font === FontStyle.CUSTOM && customFont) return customFont;
  return `var(${FONT_VARS[font]})`;
}

export function StylePresets({ noteId }: { noteId: string }) {
  const store = useAppStore();
  const presets = useEditorSettings().stylePresets ?? [];
  const { updateSettings } = useSettingsActions();
  const { setEditorCustomizations } = useEditorActions();
  const [holding, setHolding] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const timer = useRef(0);
  const savedTimer = useRef(0);
  // a long press that saved must not apply on release
  const didSave = useRef(false);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(savedTimer.current);
    },
    [],
  );

  const save = (slot: number) => {
    const state = store.getState();
    const note = selectEditorCustomizations(state, noteId);
    const settings = state.settings.editor;
    if (!note) return;
    const preset: StylePreset = {
      font: note.font ?? FontStyle.SANS,
      customFont: note.customFont ?? null,
      textColor: note.textColor ?? null,
      backgroundColor: note.backgroundColor ?? null,
      widePage: note.widePage ?? false,
      windowOpacity: settings.windowOpacity ?? 100,
      textZoom: getTextZoom(),
      pageMargin: settings.pageMargin,
      paragraphSpacing: settings.paragraphSpacing,
      lineSpacing: settings.lineSpacing,
      characterSpacing: settings.characterSpacing,
    };
    updateSettings({
      editor: {
        stylePresets: SLOTS.map((i) =>
          i === slot ? preset : (presets[i] ?? null),
        ),
      },
    });
    setSaved(slot);
    clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 1500);
  };

  const apply = (slot: number) => {
    const preset = presets[slot];
    if (!preset) return;
    const {
      windowOpacity,
      textZoom,
      pageMargin,
      paragraphSpacing,
      lineSpacing,
      characterSpacing,
      ...style
    } = preset;
    updateSettings({
      editor: {
        windowOpacity,
        pageMargin,
        paragraphSpacing,
        lineSpacing,
        characterSpacing,
        defaultStyle: style,
      },
    });
    setTextZoom(textZoom);
    setEditorCustomizations(noteId, {
      ...style,
      customFont: style.customFont ?? undefined,
    });
  };

  const press = (slot: number) => {
    didSave.current = false;
    setHolding(slot);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      didSave.current = true;
      setHolding(null);
      save(slot);
    }, HOLD_MS);
  };

  const release = () => {
    clearTimeout(timer.current);
    setHolding(null);
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-3 gap-1">
        {SLOTS.map((slot) => {
          const preset = presets[slot];
          return (
            <button
              key={slot}
              type="button"
              data-testid={`style-preset-${slot + 1}`}
              onPointerDown={(e) => {
                if (e.button === 0) press(slot);
              }}
              onPointerUp={release}
              onPointerLeave={release}
              onPointerCancel={release}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                if (!didSave.current) apply(slot);
                didSave.current = false;
              }}
              style={{
                background: preset?.backgroundColor ?? undefined,
                color: preset?.textColor ?? undefined,
              }}
              className={cn(
                // a clear outline, also for the buttons still empty
                // fixed height: an unusual font must not stretch the button
                "h-9 leading-none relative overflow-hidden rounded-lg border border-foreground/35 bg-foreground/5 px-2 py-1.5 text-sm font-medium select-none hover:border-primary cursor-pointer",
                !preset && "border-dashed",
              )}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-primary/30"
                style={{
                  width: holding === slot ? "100%" : "0%",
                  transition:
                    holding === slot ? `width ${HOLD_MS}ms linear` : "none",
                }}
              />
              <span
                className={cn(
                  "relative block truncate py-1",
                  !preset && "opacity-75",
                )}
                // every font gets the same height of small letters
                style={
                  preset
                    ? { fontFamily: fontOf(preset), fontSizeAdjust: "0.52" }
                    : undefined
                }
              >
                {saved === slot ? "Saved ✓" : `Style ${slot + 1}`}
              </span>
            </button>
          );
        })}
      </div>
      <span className="pl-2 text-xs opacity-60">
        Click to apply · hold to save the current look
      </span>
      <hr className="opacity-50 mt-1" />
    </div>
  );
}
