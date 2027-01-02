/* eslint-disable @typescript-eslint/no-unused-vars */
type Disappear = { on: "stand" | "touch"; byType?: string[] };

// narrows `on`, which both sides of the intersection declare:
type Test = Disappear & { on: "touch" };
