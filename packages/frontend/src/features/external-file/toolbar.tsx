// custom: top bar buttons for a file shown read only
import {
  IconBook,
  IconFileArrowLeft,
  IconFileExport,
} from "@tabler/icons-react";
import { HeaderbarButton } from "@/components/headerbar-button";
import { TextTooltip } from "@/components/ui/tooltip";
import { MARKDOWN_STYLE_ID } from "../editor/store/editor-selectors";
import StylePopover from "../editor/style-popover";
import FocusModeToggle from "../layout/focus-mode";
import { exportShownFile, useEditCopy } from "./actions";
import { extensionOf, useExternalFile } from "./store";

const EDIT_LABEL = "Read only. Click to edit a copy in Flowy Writer";
const EXPORT_LABEL = "Export as .md file";
const IMPORT_LABEL = "Import into Flowy Writer";
const EXPORT_FILE =
  "Writes a copy of this file to another place on your disk. Nothing else changes.";

export function ExternalFileToolbar() {
  const editCopy = useEditCopy();
  const path = useExternalFile((s) => s.file?.path ?? "");
  const extension = extensionOf(path);
  let exportLabel = EXPORT_LABEL;
  if (extension === ".txt") exportLabel = "Export as .md or .txt file";
  if (/^\.html?$/.test(extension)) exportLabel = "Export as .html file";
  return (
    <div className="flex gap-1">
      <TextTooltip text={`${EDIT_LABEL} (the file stays as it is)`}>
        <HeaderbarButton aria-label={EDIT_LABEL} onClick={editCopy}>
          <IconBook size={20} className="text-primary" />
        </HeaderbarButton>
      </TextTooltip>
      <TextTooltip text={`${IMPORT_LABEL} (the file stays as it is)`}>
        <HeaderbarButton aria-label={IMPORT_LABEL} onClick={editCopy}>
          <IconFileArrowLeft size={20} />
        </HeaderbarButton>
      </TextTooltip>
      <TextTooltip text={EXPORT_FILE}>
        <HeaderbarButton aria-label={exportLabel} onClick={exportShownFile}>
          <IconFileExport size={20} />
        </HeaderbarButton>
      </TextTooltip>
      <FocusModeToggle />
      <StylePopover id={MARKDOWN_STYLE_ID} />
    </div>
  );
}
