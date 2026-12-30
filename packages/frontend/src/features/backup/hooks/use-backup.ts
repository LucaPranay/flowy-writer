import { useState } from "react";
import { DarkwriteAPIClient } from "@/api/api-client";
import { flushPendingEditorSaves } from "@/features/editor/store/editor-middleware";

export default function useBackup() {
  const [isWorking, setIsWorking] = useState(false);

  const startBackup = () => {
    setIsWorking(true);
    DarkwriteAPIClient.backup.performBackup().then(() => setIsWorking(false));
  };

  // custom
  const startDriveBackup = () => {
    flushPendingEditorSaves();
    DarkwriteAPIClient.backup.backupToDrive();
  };

  const startDriveRestore = () => {
    flushPendingEditorSaves();
    DarkwriteAPIClient.backup.restoreFromDrive();
  };

  return {
    startDriveRestore,
    startDriveBackup,
    startBackup,
    isWorking,
  };
}
