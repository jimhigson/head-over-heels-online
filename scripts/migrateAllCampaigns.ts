#!/usr/bin/env -S node --import ./buildTools/registerNodeImportHooks.ts

/**
 * migrates every campaign whose latest version, or latest published version, is
 * in an older format, saving each as a new version of the campaign by its owner.
 * The latest is the highest version of those in the newest format, as a higher
 * one in an older format is a backport for older releases.
 *
 * Each keeps the time its version was saved, as campaigns are listed with when
 * they were last updated.
 *
 * The release job runs it, so the release can load every campaign, and lists the
 * same published versions as the release before it.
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

import { columnarEncode } from "../src/columnar/encoder";
import type { CampaignDbRowDao } from "../src/db/campaign";
import { decodeCampaignDbRowDao } from "../src/db/decodeCampaignDbRowDao";
import { migrateCampaignInPlace } from "../src/model/migrations/migrateCampaignInPlace";
import { campaignFormatVersion } from "../src/model/modelTypes";
import { compressObject } from "../src/utils/compressObject";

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

type CampaignToMigrateRow = CampaignDbRowDao & {
  created_at: string;
  /**
   * the highest version of the campaign, in any format
   */
  highest_version: number;
};

const sqlString = (value: string) => `'${value.replaceAll("'", "''")}'`;

// one row for a campaign whose latest version is published, else up to two: its
// latest published version, then its latest, a draft
const { rows } = queryDb([
  "--read-only",
  `select name, created_by, created_at, version, published, format_version, data, highest_version
  from (
    select *,
      max(version) over (partition by created_by, name) as highest_version,
      row_number() over (
        partition by created_by, name
        -- versions from before formats were recorded are in format 1, or older:
        order by coalesce(format_version, 1) desc, version desc
      ) as latest_rank,
      row_number() over (
        partition by created_by, name, published
        order by coalesce(format_version, 1) desc, version desc
      ) as rank_if_published
    from public.campaigns
  ) campaign_versions
  where latest_rank = 1 or (published and rank_if_published = 1)
  order by created_by, name, latest_rank desc`,
]) as { rows: CampaignToMigrateRow[] };
const rowsByCampaign = Map.groupBy(
  rows,
  (row) => `${row.created_by}/${row.name}`,
);

const inserts: string[] = [];
const failures: string[] = [];

/**
 * a version's data in the format migrated to, or as it is if already in that
 * format or a later one
 */
const migrateRow = async (
  row: CampaignDbRowDao,
): Promise<{ data: string; formatVersion: number }> => {
  if (row.format_version !== null && row.format_version >= toFormatVersion) {
    return { data: row.data, formatVersion: row.format_version };
  }
  const campaign = await decodeCampaignDbRowDao(row);
  migrateCampaignInPlace(campaign, toFormatVersion);
  return {
    data: await compressObject(columnarEncode(campaign.rooms)),
    formatVersion: toFormatVersion,
  };
};

for (const [campaignLabel, campaignRows] of rowsByCampaign) {
  if (
    campaignRows.every(
      ({ format_version }) =>
        format_version !== null && format_version >= toFormatVersion,
    )
  ) {
    continue;
  }
  const label = `${campaignLabel} ${campaignRows
    .map(
      ({ version, format_version, published }) =>
        `v${version} (format ${format_version ?? "none"}${published ? ", published" : ""})`,
    )
    .join(" and ")}`;
  try {
    const [{ name, created_by, highest_version: highestVersion }] =
      campaignRows;
    const owner = `${sqlString(created_by)}::uuid`;
    const newVersions: string[] = [];
    // all are saved again, in order, so the latest stays the latest:
    for (const row of campaignRows) {
      const { data, formatVersion } = await migrateRow(row);
      const version = highestVersion + newVersions.length + 1;
      newVersions.push(
        `(${sqlString(data)}, ${version}, ${row.published}, ${formatVersion}, ${sqlString(row.created_at)}::timestamptz)`,
      );
    }
    inserts.push(
      `insert into public.campaigns (name, created_by, data, version, published, format_version, created_at)
select ${sqlString(name)}, ${owner}, new_version.*
from (values ${newVersions.join(", ")}) as new_version
-- only if the owner saved no version since it was read:
where (select max(version) from public.campaigns where name = ${sqlString(name)} and created_by = ${owner}) = ${highestVersion};`,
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
  `${inserts.length} of ${rowsByCampaign.size} campaigns migrated to format ${toFormatVersion}${dryRun ? " (dry run)" : ""}, ${failures.length} failed`,
);
if (failures.length > 0) {
  process.exit(1);
}
