import { createMigrate } from "redux-persist";

import { migrateSavedGamesTo23 } from "./savedGames/23";
import { migrateSavedGamesTo28 } from "./savedGames/28";

/**
 * the savedGames slice's schema migrations, by the persist version that
 * introduced each
 */
export const savedGamesMigrations = createMigrate({
  23: migrateSavedGamesTo23,
  28: migrateSavedGamesTo28,
});
