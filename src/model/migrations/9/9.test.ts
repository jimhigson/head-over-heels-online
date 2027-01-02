import { expect, test } from "vitest";

import { originXyz } from "../../../utils/vectors/vectors";
import type { RoomToMigrate } from "../RoomToMigrate";
import { migrateScrollsInPlace } from "./9";

test.for([
  {
    scroll: "in parts has them joined as paragraphs",
    config: {
      gives: "scroll",
      source: "inline",
      markdown: ["## Notice", "To all minions", "* one\n* two"],
    },
    expectedConfig: {
      gives: "scroll",
      source: "inline",
      markdown: "## Notice\n\nTo all minions\n\n* one\n* two",
    },
  },
  {
    scroll: "written as one string is unchanged",
    config: { gives: "scroll", source: "inline", markdown: "## Notice\ntext" },
    expectedConfig: {
      gives: "scroll",
      source: "inline",
      markdown: "## Notice\ntext",
    },
  },
  {
    scroll: "showing a page of the manual is unchanged",
    config: { gives: "scroll", source: "manual", page: "theGame" },
    expectedConfig: { gives: "scroll", source: "manual", page: "theGame" },
  },
])("a scroll $scroll", ({ config, expectedConfig }) => {
  const room: RoomToMigrate = {
    items: { scroll: { type: "pickup", position: originXyz, config } },
  };

  migrateScrollsInPlace(room);

  expect(room.items.scroll).toEqual({
    type: "pickup",
    position: originXyz,
    config: expectedConfig,
  });
});
