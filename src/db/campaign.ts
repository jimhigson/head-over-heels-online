import type { Tables } from "../_generated/db";
import {
  campaignFormatVersion,
  type DbCampaignLocator,
  latestCampaignVersion,
} from "../model/modelTypes";
import { emptyObject } from "../utils/empty";
import type { CampaignDbClient, RpcError } from "./CampaignDbClient";
import { loadsAnyCampaignFormat } from "./loadsAnyCampaignFormat";

/**
 * a campaign as the db keeps it, with its rooms compressed in `data`
 */
export type CampaignDbRowDao = Omit<Tables<"campaigns">, "created_at" | "id">;

export type LoadCampaignFromDbArgs = {
  /**
   * @see CampaignLocator.campaignName
   */
  campaignName: string;
  /**
   * will use the current user if not given
   *
   * @see CampaignLocator.userId
   */
  userId?: string;
  /**
   * will get the latest if not given
   *
   * @see DbCampaignLocator.version
   */
  version?: number;
};

export type SaveFailureType = "auth" | "conflict" | "network" | "other";

export type SaveFailure = {
  type: SaveFailureType;
  /** for a conflict, the newer version now in the db (when the error reveals it) */
  latest?: number;
  message: string;
};

/** map a db / transport error from a save into a category the editor can act on */
export const classifySaveError = (error: {
  code?: null | string;
  message?: string;
}): SaveFailure => {
  const message = error.message ?? "save failed";
  const { code } = error;

  // explicit force-with-lease rejection, or a unique (user, name, version) race -
  // both mean someone saved underneath us
  if (code === "P0001" || message.includes("stale_base_version")) {
    const [, found] = /found (\d+)/.exec(message) ?? [];
    return {
      type: "conflict",
      latest: found === undefined ? undefined : Number(found),
      message,
    };
  }
  if (code === "23505") {
    return { type: "conflict", message };
  }
  // anon / no auth.uid() (created_by null), or a rejected / expired jwt
  if (code === "23502" || code === "PGRST301" || code === "42501") {
    return { type: "auth", message };
  }
  // no postgres error code -> a transport / network failure
  if (code === null || code === undefined) {
    return { type: "network", message };
  }
  return { type: "other", message };
};

/**
 * saves a new version of a campaign, and gives the version number the db gave
 * it. Throws if it can't be saved, or the db refuses it
 */
export const saveCampaignToDb = async (
  /**
   * client for the rpc call - saving requires a logged-in user, so this
   * should be the authed (editor) client
   */
  db: CampaignDbClient,
  /**
   * the new version's row, less the version, which the db decides. The db
   * refuses it unless its owner is the logged-in user
   */
  {
    created_by: userId,
    name,
    data,
    published,
  }: Pick<CampaignDbRowDao, "created_by" | "data" | "name" | "published">,
  {
    baseVersion,
    force = false,
  }: {
    /** the version we believe is latest (like git force-with-lease); null skips the check */
    baseVersion: null | number;
    /** save regardless of the lease, overwriting any newer work */
    force?: boolean;
  },
): Promise<number> => {
  const res = await db.rpc("save_campaign_version", {
    p_created_by: userId,
    p_name: name,
    p_data: data,
    p_published: published,
    // undefined omits the arg, so the proc uses its NULL default (skip the lease)
    p_base_version: baseVersion ?? undefined,
    p_force: force,
    p_format_version: campaignFormatVersion,
  });

  if (res.error) {
    throw new Error("could not save campaign", { cause: res.error });
  }
  return res.data;
};

/**
 * why a save failed, from what `saveCampaignToDb` threw
 */
export const saveFailureFromThrown = (thrown: unknown): SaveFailure =>
  classifySaveError(
    thrown instanceof Error ?
      // the cause is the db's own error, if it was reached:
      ((thrown.cause as RpcError | undefined) ?? thrown)
    : emptyObject,
  );

/**
 * what `loadCampaignFromDb` fails with if asked for the latest version of a
 * campaign that has none in this build's format
 */
export const noVersionInFormatMessage = `the campaign has no version in format ${campaignFormatVersion}`;

/**
 * the campaign's row as the db gives it, with the campaign still encoded in
 * its blob. The latest version is the latest in this build's format
 */
export const loadCampaignFromDb = async (
  /** client for the rpc call */
  db: CampaignDbClient,
  locator: LoadCampaignFromDbArgs,
): Promise<CampaignDbRowDao> => {
  const isForLatest = locator.version === latestCampaignVersion;
  const res = await db.rpc("get_latest_campaign", {
    p_campaign_name: locator.campaignName,
    p_user_id: locator.userId,
    // the db doesn't recognise -1 - needs undefined
    p_version: isForLatest ? undefined : locator.version,
    p_format_version: campaignFormatVersion,
    p_any_format: loadsAnyCampaignFormat && !isForLatest,
  });

  if (res.error) {
    throw new Error("could not get campaign", { cause: res.error });
  }

  // the db gives a row of nulls if it has no such version:
  if (res.data.version === null) {
    throw new Error(
      isForLatest ?
        noVersionInFormatMessage
      : `the campaign has no version ${locator.version}`,
    );
  }

  return res.data;
};

/**
 * The latest version number the db holds for a (user, campaign), or 0 if it has
 * never been saved. Lightweight (no data blob) - used to detect that the db has
 * moved ahead of a loaded campaign. Deliberately NOT localStorage-cached: a stale
 * offline fallback would defeat the staleness check.
 */
export const getLatestCampaignVersionNumber = async (
  /** client for the rpc call */
  db: CampaignDbClient,
  locator: Pick<DbCampaignLocator, "campaignName" | "userId">,
): Promise<number> => {
  const res = await db.rpc("get_latest_campaign_version", {
    p_campaign_name: locator.campaignName,
    p_user_id: locator.userId,
  });

  if (res.error) {
    throw new Error("could not get latest campaign version", {
      cause: res.error,
    });
  }

  return res.data;
};
