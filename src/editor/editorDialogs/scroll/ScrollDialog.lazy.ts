import { lazy } from "preact/compat";

import { importScrollDialog } from "./ScrollDialog.import.ts";

export const LazyScrollDialog = lazy(importScrollDialog);
