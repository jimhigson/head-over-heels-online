#!/usr/bin/env -S node --import ./buildTools/registerNodeImportHooks.ts
import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";

/**
 * checks that CI runs every one of the game's specs: each has to be named in a
 * group, in either of the workflows that run them. The editor's specs need no
 * groups, as they all run together
 */

/**
 * the workflows that run the game's specs, and the key that names a group's
 * specs in each
 */
const workflows = [
  { path: ".github/workflows/e2e.yml", specsKey: "pattern" },
  { path: ".github/workflows/visual-regression.yml", specsKey: "suite" },
];

/**
 * specs that CI doesn't run, as they aren't tests
 */
const specsNotForCi = new Set([
  // captures the fixtures that saveCompatLoad uses:
  "saveCompatCapture",
]);

const specs = new Set(
  globSync("e2e/**/*.spec.ts")
    .filter((path) => !path.endsWith(".editor.spec.ts"))
    // without .spec.ts or .localDb.spec.ts, as the groups name them:
    .map((path) => basename(path).split(".")[0]),
);

const problems: string[] = [];
const specsInGroups = new Set<string>();

for (const { path, specsKey } of workflows) {
  const groups = readFileSync(path, "utf-8").matchAll(
    // commented-out groups are left out:
    new RegExp(`^(?!\\s*#).*\\b${specsKey}: "?(?<specNames>\\w[\\w ]*)`, "gm"),
  );
  for (const { groups: captures } of groups) {
    for (const specName of captures!.specNames.trim().split(/ +/)) {
      specsInGroups.add(specName);
      if (!specs.has(specName)) {
        problems.push(`${path} names ${specName}, but there is no such spec`);
      }
    }
  }
}

for (const specName of specs.difference(specsInGroups)) {
  if (!specsNotForCi.has(specName)) {
    problems.push(
      `CI never runs e2e/${specName}: add it to a group in ${workflows.map(({ path }) => path).join(" or ")}`,
    );
  }
}

if (problems.length > 0) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
