import { decodeCampaignInLocator } from "../../../columnar/decodeCampaignInLocator";
import {
  getLatestCampaignVersionNumber,
  loadCampaignFromDb,
  saveCampaignToDb,
  saveFailureFromThrown,
} from "../../../db/campaign";
import { importCampaignDbClient } from "../../../db/campaignDbClient.import";
import { getAllUsersLatestCampaigns } from "../../../db/getAllUsersLatestCampaigns";
import { getCampaignVersions } from "../../../db/getCampaignVersions";
import { getUsername } from "../../../db/getUsername";
import {
  campaignFormatVersion,
  type CampaignLocator,
  type DbCampaignLocator,
  latestCampaignVersion,
} from "../../../model/modelTypes";
import { loadOriginalCampaign } from "../../../originalCampaign/loadOriginalCampaign";
import { clearAllReducer } from "../../../utils/redux/api/clearAllReducer";
import { createApi } from "../../../utils/redux/api/createApi";
import type {
  EntriesByArgs,
  LoadOptions,
  WriteToCache,
} from "../../../utils/redux/api/types";
import { clearAllData } from "../clearAllData";
import type { CampaignInStore } from "./CampaignInStore";
import { stableCampaignPromise } from "./stableCampaignPromise";

export type CampaignDirectoryArgs = {
  /**
   * if false, also lists campaigns not published to the community
   */
  publishedOnly: boolean;
};

// for when requesting the latest of a campaign, not knowing the version:
export type VersionlessDbCampaignLocator = Pick<
  DbCampaignLocator,
  "campaignName" | "userId"
>;

/**
 * a new version of a campaign, to save to the db
 */
export type CampaignPostBody = {
  /**
   * @see CampaignDbRowDao.data
   */
  data: string;
  /**
   * @see CampaignDbRowDao.published
   */
  published: boolean;
  /**
   * the version it was made from: the save is refused if the db has a newer
   * one. Not checked if null
   */
  baseVersion: null | number;
  /**
   * save even if the db has a newer version
   */
  force: boolean;
};

/**
 * the latest version the db holds for a (user, campaign) - 0 if it has never
 * been saved
 */
const latestCampaignVersionNumberEndpoint = {
  load: async (args: VersionlessDbCampaignLocator) =>
    getLatestCampaignVersionNumber(await importCampaignDbClient(), args),
};

/**
 * loads a campaign from wherever its locator says it is, ie over network+db,
 * from url param, from local import etc
 */
const loadCampaignFromSource = async (
  campaignLocator: CampaignLocator,
): Promise<CampaignInStore> => {
  switch (campaignLocator.type) {
    case "bundled":
      return { type: "campaign", campaign: await loadOriginalCampaign() };
    case "data":
      // the campaign is encoded in its own locator, like a data: url
      return {
        type: "campaign",
        campaign: await decodeCampaignInLocator(campaignLocator),
      };
    case "db":
      return {
        type: "campaignDbRowDao",
        campaignDbRowDao: await loadCampaignFromDb(
          await importCampaignDbClient(),
          campaignLocator,
        ),
      };
    default:
      return campaignLocator satisfies never;
  }
};

/**
 * the newest version kept of a db campaign in this build's format, if there is
 * one
 */
const newestDbCampaignInStore = (
  campaignsInStore: EntriesByArgs<CampaignInStore>,
  { userId, campaignName }: VersionlessDbCampaignLocator,
): CampaignInStore | undefined => {
  let maybeNewest: CampaignInStore | undefined;
  let newestVersion = -1;
  for (const key in campaignsInStore) {
    const campaignInStore = campaignsInStore[key];
    if (campaignInStore?.type !== "campaignDbRowDao") {
      // only db campaigns have versions
      continue;
    }
    const { campaignDbRowDao } = campaignInStore;
    if (
      campaignDbRowDao.created_by === userId &&
      campaignDbRowDao.name === campaignName &&
      campaignDbRowDao.format_version === campaignFormatVersion &&
      campaignDbRowDao.version > newestVersion
    ) {
      maybeNewest = campaignInStore;
      newestVersion = campaignDbRowDao.version;
    }
  }
  return maybeNewest;
};

/**
 * a campaign from any source
 */
const campaignEndpoint = {
  async load(campaignLocator: CampaignLocator) {
    const campaignInStore = await loadCampaignFromSource(campaignLocator);
    // decoded before keeping, so one that can't be decoded is never kept:
    await stableCampaignPromise(campaignInStore);
    return campaignInStore;
  },
  lookupInCache(
    campaignsInStore: EntriesByArgs<CampaignInStore>,
    campaignLocator: CampaignLocator,
  ) {
    if (
      campaignLocator.type !== "db" ||
      campaignLocator.version !== latestCampaignVersion
    ) {
      return undefined;
    }
    return newestDbCampaignInStore(campaignsInStore, campaignLocator);
  },
  // for playing offline, persist db campaigns only
  // the other sources don't need the network since they are loaded from local
  // data only. Only db campaigns are kept compressed:
  // only the newest version of each, or local storage fills up as new versions
  // are saved:
  persist: (
    campaignInStore: CampaignInStore,
    campaignsInStore: EntriesByArgs<CampaignInStore>,
  ) =>
    campaignInStore.type === "campaignDbRowDao" &&
    campaignInStore ===
      newestDbCampaignInStore(campaignsInStore, {
        userId: campaignInStore.campaignDbRowDao.created_by,
        campaignName: campaignInStore.campaignDbRowDao.name,
      }),
  fallbackToPreviousOnFailure: true,
  /**
   * saves a new version to the db, which decides its version number
   */
  async post(
    { userId, campaignName }: CampaignLocator,
    { data, published, baseVersion, force }: CampaignPostBody,
  ) {
    const version = await saveCampaignToDb(
      await importCampaignDbClient(),
      { created_by: userId, name: campaignName, data, published },
      { baseVersion, force },
    );
    return {
      type: "campaignDbRowDao",
      campaignDbRowDao: {
        created_by: userId,
        data,
        format_version: campaignFormatVersion,
        name: campaignName,
        published,
        version,
      },
    } satisfies CampaignInStore;
  },
  postError: saveFailureFromThrown,
  addToCache(
    writeToCache: WriteToCache,
    campaignInStore: CampaignInStore,
    requestedLocator: CampaignLocator,
  ) {
    if (campaignInStore.type !== "campaignDbRowDao") {
      writeToCache(this, requestedLocator, campaignInStore);
      return;
    }
    // the latest version can be requested, but db campaigns are kept in the
    // cache under the actual version number that comes back
    const {
      created_by: userId,
      name: campaignName,
      version,
    } = campaignInStore.campaignDbRowDao;
    writeToCache(
      this,
      { type: "db", userId, campaignName, version },
      campaignInStore,
    );
    if (
      requestedLocator.type === "db" &&
      requestedLocator.version === latestCampaignVersion
    ) {
      writeToCache(
        latestCampaignVersionNumberEndpoint,
        { userId, campaignName },
        version,
      );
    }
  },
};

/**
 * campaigns, and what is known about them and their owners
 */
export const campaignsApi = createApi({
  name: "campaigns",
  endpoints: {
    byLocator: campaignEndpoint,
    latestVersionNumber: latestCampaignVersionNumberEndpoint,
    /**
     * every version saved of a campaign, newest first, without the campaigns
     */
    versions: {
      load: async (campaignNameLocator: VersionlessDbCampaignLocator) =>
        getCampaignVersions(
          await importCampaignDbClient(),
          campaignNameLocator,
        ),
    },
    /**
     * every user's latest campaigns
     */
    directory: {
      load: async (
        { publishedOnly }: CampaignDirectoryArgs,
        { background }: LoadOptions,
      ) =>
        getAllUsersLatestCampaigns(await importCampaignDbClient(), {
          publishedOnly,
          background,
        }),
      // for choosing a campaign offline:
      persist: true,
      fallbackToPreviousOnFailure: true,
    },
    /**
     * a user's display name by their user id - null if they have none
     */
    username: {
      load: async ({ userId }: { userId: string }) =>
        getUsername(await importCampaignDbClient(), userId),
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, clearAllReducer);
  },
});

export const {
  useCampaignsByLocatorRequest,
  useCampaignsDirectoryRequest,
  useCampaignsLatestVersionNumberRequest,
  useCampaignsUsernameRequest,
  useCampaignsVersionsRequest,
  loadCampaignsDirectory,
  postCampaignsByLocator,
  loadCampaignsByLocator,
  loadCampaignsLatestVersionNumber,
  selectCampaignsByLocator,
} = campaignsApi;

const { selectIsAnyRequestInProgressAt } = campaignsApi.slice.selectors;

export type StateWithCampaigns = Parameters<
  typeof campaignsApi.selectApiData
>[0];

const loadingAnyCampaign = {
  endpoint: "byLocator",
  method: "get",
  ignoreBackground: true,
} as const;

export const selectIsAnyCampaignRequestInProgress = (
  state: StateWithCampaigns,
) => selectIsAnyRequestInProgressAt(state, loadingAnyCampaign);
