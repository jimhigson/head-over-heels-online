import { expect, test } from "vitest";

import { listedValueAllows } from "./ConfigFromEnumerableValues";

test.for([
  { listedValue: "clockwise", value: "clockwise", allows: true },
  { listedValue: "clockwise", value: "anticlockwise", allows: false },
  { listedValue: undefined, value: undefined, allows: true },
  { listedValue: null, value: null, allows: true },
  { listedValue: "$number", value: 500, allows: true },
  { listedValue: "$number", value: "500", allows: false },
  {
    listedValue: { type: "player-near", radius: "$number" },
    value: { type: "player-near", radius: 3 },
    allows: true,
  },
  {
    listedValue: { type: "player-near", radius: "$number" },
    value: { type: "player-near" },
    allows: true,
  },
  {
    listedValue: { type: "player-near", radius: "$number" },
    value: { type: "stand", radius: 3 },
    allows: false,
  },
  {
    listedValue: { type: "player-near", radius: "$number" },
    value: { type: "player-near", radius: 3, extra: 1 },
    allows: false,
  },
  {
    listedValue: { type: "player-near", radius: "$number" },
    value: "player-near",
    allows: false,
  },
])(
  "listed $listedValue allows $value: $allows",
  ({ listedValue, value, allows }) => {
    expect(listedValueAllows(listedValue, value)).toBe(allows);
  },
);
