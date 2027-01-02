import { useState } from "react";
import { DarkwriteAPIClient } from "@/api/api-client";
import { flushPendingEditorSaves } from "@/features/editor/store/editor-middleware";

export default function useBackup() {
  const [isWorking, setIsWorking] = useState(false);

  const startBackup = () => {
    setIsWorking(true);
    DarkwriteAPIClient.backup.performBackup().then(() => setIsWorking(false));
  };

  // custom: the buttons show that work is going on. Counted, because a click
  // while a job runs (to start a stuck sign-in over) answers at once.
  const [driveBackups, setDriveBackups] = useState(0);
  const [driveRestores, setDriveRestores] = useState(0);

  const startDriveBackup = async () => {
    flushPendingEditorSaves();
    setDriveBackups((n) => n + 1);
    await DarkwriteAPIClient.backup.backupToDrive();
    setDriveBackups((n) => n - 1);
  };

  const startDriveRestore = async () => {
    flushPendingEditorSaves();
    setDriveRestores((n) => n + 1);
    await DarkwriteAPIClient.backup.restoreFromDrive();
    setDriveRestores((n) => n - 1);
  };

  return {
    startDriveRestore,
    startDriveBackup,
    isBackingUpToDrive: driveBackups > 0,
    isRestoringFromDrive: driveRestores > 0,
    startBackup,
    isWorking,
  };
}
