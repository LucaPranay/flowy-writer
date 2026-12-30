// custom: the interface text size card in Settings > Appearance
import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import SettingsCard from "./settings-card";
import {
  setUiScale,
  UI_SCALE_DEFAULT,
  UI_SCALE_MAX,
  UI_SCALE_MIN,
  UI_SCALE_STEP,
  useUiScale,
} from "./ui-scale";

export function UiScaleSettings() {
  const { t } = useTranslation();
  const scale = useUiScale();
  return (
    <SettingsCard>
      <div className="flex justify-between items-center gap-4">
        <span className="font-medium">{t("settings.appearance.uiSize")}</span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            aria-label={t("settings.appearance.uiSizeSmaller")}
            disabled={scale <= UI_SCALE_MIN}
            onClick={() => setUiScale(scale - UI_SCALE_STEP)}
          >
            <Minus size={18} />
          </Button>
          <Button
            variant="secondary"
            className="min-w-18 tabular-nums"
            title={t("settings.appearance.uiSizeReset")}
            onClick={() => setUiScale(UI_SCALE_DEFAULT)}
          >
            {scale}%
          </Button>
          <Button
            variant="secondary"
            aria-label={t("settings.appearance.uiSizeLarger")}
            disabled={scale >= UI_SCALE_MAX}
            onClick={() => setUiScale(scale + UI_SCALE_STEP)}
          >
            <Plus size={18} />
          </Button>
        </div>
      </div>
    </SettingsCard>
  );
}
