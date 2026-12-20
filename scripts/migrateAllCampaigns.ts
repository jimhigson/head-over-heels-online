#!/usr/bin/env -S node --import ./buildTools/registerNodeImportHooks.ts

/**
 * migrates every campaign whose latest version is in an older format, saving
 * each migration as a new version of the campaign by its owner. The release
 * job runs it, so every campaign has a version the release reads.
 *
 * usage: scripts/migrateAllCampaigns.ts [--to-format <n>] [--dry-run]
 *   --to-format  migrate to an earlier format than this build's
 *   --dry-run    write the inserts' sql to a file, without running it
 *
 * needs SUPABASE_PROJECT_ID, and SUPABASE_ACCESS_TOKEN unless logged in to the
 * supabase cli
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

import type { Tables } from "../src/_generated/db";
import { campaignToDbCampaign, dbCampaignToCampaign } from "../src/db/campaign";
import {
  compressCampaignObject,
  decompressCampaignObject,
} from "../src/db/compressCampaignObject";
import { migrateCampaignInPlace } from "../src/model/migrations/migrateCampaignInPlace";
import {
  campaignFormatVersion,
  type DbCampaign,
} from "../src/model/modelTypes";

type LatestCampaignRow = Pick<
  Tables<"campaigns">,
  "created_by" | "data" | "format_version" | "name" | "published" | "version"
>;

const {
  values: { "dry-run": dryRun, "to-format": toFormatArg },
} = parseArgs({
  options: {
    "dry-run": { type: "boolean", default: false },
    "to-format": { type: "string" },
  },
});
const toFormatVersion =
  toFormatArg === undefined ? campaignFormatVersion : Number(toFormatArg);

const projectId = process.env["SUPABASE_PROJECT_ID"];
if (projectId === undefined) {
  console.error("SUPABASE_PROJECT_ID must name the db's project");
  process.exit(1);
}

const queryDb = (args: string[]): { rows: unknown[] } =>
  JSON.parse(
    execFileSync(
      "supabase",
      [
        "db",
        "query",
        `--remote=${projectId}`,
        "--output-format",
        "json",
        ...args,
      ],
      { encoding: "utf8", maxBuffer: 1_024 * 1_024 * 1_024 },
    ),
  ) as { rows: unknown[] };

const sqlString = (value: string) => `'${value.replaceAll("'", "''")}'`;

const { rows } = queryDb([
  "--read-only",
  `select distinct on (created_by, name)
    name, created_by, version, published, format_version, data
  from public.campaigns
  order by created_by, name, version desc`,
]) as { rows: LatestCampaignRow[] };

const inserts: string[] = [];
const failures: string[] = [];

for (const row of rows) {
  if (row.format_version !== null && row.format_version >= toFormatVersion) {
    continue;
  }
  const label = `${row.created_by}/${row.name} v${row.version} (format ${row.format_version ?? "none"})`;
  try {
    const campaign = dbCampaignToCampaign(
      await decompressCampaignObject<DbCampaign<string>>(row.data),
      row,
    );
    migrateCampaignInPlace(campaign, toFormatVersion);
    const data = await compressCampaignObject(campaignToDbCampaign(campaign));
    const owner = `${sqlString(row.created_by)}::uuid`;
    inserts.push(
      `insert into public.campaigns (name, data, version, created_by, published, format_version)
select ${sqlString(row.name)}, ${sqlString(data)}, ${row.version + 1}, ${owner}, ${row.published}, ${toFormatVersion}
-- only if the owner saved no version since it was read:
where (select max(version) from public.campaigns where name = ${sqlString(row.name)} and created_by = ${owner}) = ${row.version};`,
    );
    console.info(`migrating ${label} to format ${toFormatVersion}`);
  } catch (e) {
    failures.push(label);
    console.error(`could not migrate ${label}`, e);
  }
}

if (inserts.length > 0) {
  const sqlFile = join(
    mkdtempSync(join(tmpdir(), "migrateAllCampaigns-")),
    "inserts.sql",
  );
  writeFileSync(sqlFile, inserts.join("\n\n"));
  if (dryRun) {
    console.info(`dry run - the inserts are in ${sqlFile}`);
  } else {
    queryDb(["--yes", "--file", sqlFile]);
  }
}

console.info(
  `${inserts.length} of ${rows.length} campaigns migrated to format ${toFormatVersion}${dryRun ? " (dry run)" : ""}, ${failures.length} failed`,
);
if (failures.length > 0) {
  process.exit(1);
}
