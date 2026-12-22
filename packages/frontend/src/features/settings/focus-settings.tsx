// custom: Settings > Appearance: focus mode (blurred screen behind the window)
import { Label, Switch } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { SliderRow } from "@/features/editor/page-spacing-sliders";
import { useFocusMode, useToggleFocusMode } from "@/features/layout/focus-mode";
import { cn } from "@/lib/utils";
import { useEditorSettings } from "./hooks/use-settings";
import SettingsCard from "./settings-card";
import { useSettingsActions } from "./store/settings-actions";

export function FocusModeSettings() {
  const active = useFocusMode();
  const toggle = useToggleFocusMode();
  const settings = useEditorSettings();
  const { updateSettingsDebounced } = useSettingsActions();
  return (
    <SettingsCard>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <Label htmlFor="switch-focus-mode">Focus mode</Label>
          <p className="text-sm text-foreground/70">
            Blurs and darkens everything on the screen except this window.
            Switch it off with the Windows key or with the square button with
            the wave in the top bar. A click on the blur, leaving this window or
            Ctrl+Shift+F also end it.
          </p>
        </div>
        <Switch
          id="switch-focus-mode"
          checked={active}
          onCheckedChange={toggle}
        />
      </div>
      <div className="flex gap-2">
        {[false, true].map((live) => (
          <Button
            key={String(live)}
            variant="outline"
            aria-pressed={(settings.focusLive ?? false) === live}
            className={cn(
              "flex-1",
              (settings.focusLive ?? false) === live &&
                "border-primary text-primary-text",
            )}
            onClick={() =>
              updateSettingsDebounced({ editor: { focusLive: live } })
            }
          >
            {live ? "Live blur" : "Still picture"}
          </Button>
        ))}
      </div>
      <p className="text-sm text-foreground/70">
        {settings.focusLive
          ? "What moves behind the window keeps moving. Windows controls this blur, so its strength cannot be set here. Still picture lets you set it. It needs the Transparency effects of Windows to be on."
          : "A picture taken when you switch it on, so what moves behind the window stands still. You choose how strong the blur is."}
      </p>
      {settings.focusLive ? (
        <SliderRow
          id="focus-see-slider"
          label="Transparency"
          value={settings.focusSee ?? 0}
          min={0}
          max={50}
          unit="%"
          onChange={(value) =>
            updateSettingsDebounced({ editor: { focusSee: value } })
          }
        />
      ) : (
        <SliderRow
          id="focus-blur-slider"
          label="Blur"
          value={settings.focusBlur ?? 20}
          min={0}
          max={60}
          unit=" px"
          onChange={(value) =>
            updateSettingsDebounced({ editor: { focusBlur: value } })
          }
        />
      )}
      <SliderRow
        id="focus-dim-slider"
        label="Darkness"
        value={settings.focusDim ?? 40}
        min={0}
        max={100}
        unit="%"
        onChange={(value) =>
          updateSettingsDebounced({ editor: { focusDim: value } })
        }
      />
    </SettingsCard>
  );
}
