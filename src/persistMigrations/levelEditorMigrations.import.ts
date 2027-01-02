import { importOnce } from "../utils/importOnce";

export const importLevelEditorMigrations = importOnce(
  async () =>
    (await import("./levelEditorMigrations.ts")).levelEditorMigrations,
);
