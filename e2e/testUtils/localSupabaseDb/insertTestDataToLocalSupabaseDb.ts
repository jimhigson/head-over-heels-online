import { randomUUID } from "node:crypto";

import { columnarEncode } from "../../../src/columnar/encoder";
import type {
  Campaign,
  DbCampaignLocator,
} from "../../../src/model/modelTypes";
import { compressObject } from "../../../src/utils/compressObject";
import { localSupabaseDbAdmin } from "./localSupabaseDbClient";

/**
 * The data a test starts with, written straight into the local db.
 *
 * The db is shared by every test running in parallel, and keeps its data
 * between runs, so a test only ever asserts on the users and campaigns it
 * made: names are made unique with `uniqueName`.
 */

/**
 * `stem`, made unique to this test
 */
export const uniqueName = (stem: string): string =>
  `${stem}-${randomUUID().slice(0, 8)}`;

export type LocalSupabaseDbUser = {
  id: string;
  email: string;
  password: string;
  /**
   * as the db lists it: "anon" for a user who never chose one
   */
  username: string;
};

const createUserInLocalSupabaseDb = async (): Promise<
  Omit<LocalSupabaseDbUser, "username">
> => {
  const email = `${randomUUID()}@e2e.test`;
  const password = randomUUID();
  const { data, error } = await localSupabaseDbAdmin().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error !== null) {
    throw new Error("couldn't create a user in the e2e supabase db", {
      cause: error,
    });
  }
  return { id: data.user.id, email, password };
};

/**
 * a new user in the local db, with a username unique to this test, starting
 * with `usernameStem`
 */
export const createLocalSupabaseDbUser = async (
  usernameStem: string,
): Promise<LocalSupabaseDbUser> => {
  const user = await createUserInLocalSupabaseDb();
  const username = uniqueName(usernameStem);
  const { error } = await localSupabaseDbAdmin()
    .from("user_details")
    .insert({ userId: user.id, username });
  if (error !== null) {
    throw new Error("couldn't give an e2e supabase db user a username", {
      cause: error,
    });
  }
  return { ...user, username };
};

/**
 * a new user in the local db, who never chose a username
 */
export const createAnonLocalSupabaseDbUser =
  async (): Promise<LocalSupabaseDbUser> => ({
    ...(await createUserInLocalSupabaseDb()),
    username: "anon",
  });

/**
 * write a version of a campaign straight into the local db, as its owner
 * (`campaign.locator.userId`) saving it would
 */
export const saveCampaignToLocalSupabaseDb = async <RoomId extends string>(
  campaign: Campaign<RoomId, DbCampaignLocator>,
  {
    savedAt,
  }: {
    /**
     * when it was saved, if not now
     */
    savedAt?: Date;
  } = {},
): Promise<void> => {
  const { error } = await localSupabaseDbAdmin()
    .from("campaigns")
    .insert({
      created_by: campaign.locator.userId,
      name: campaign.locator.campaignName,
      version: campaign.locator.version,
      published: campaign.meta?.published ?? false,
      format_version: campaign.formatVersion,
      data: await compressObject(columnarEncode(campaign.rooms)),
      // undefined leaves it to the db, which puts the time now
      created_at: savedAt?.toISOString(),
    });
  if (error !== null) {
    throw new Error("couldn't save a campaign to the e2e supabase db", {
      cause: error,
    });
  }
};
