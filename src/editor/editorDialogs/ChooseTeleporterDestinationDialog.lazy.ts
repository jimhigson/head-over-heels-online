import { lazy } from "preact/compat";

import { importChooseTeleporterDestinationDialog } from "./ChooseTeleporterDestinationDialog.import.ts";

export const LazyChooseTeleporterDestinationDialog = lazy(
  importChooseTeleporterDestinationDialog,
);
