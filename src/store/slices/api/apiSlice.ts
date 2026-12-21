import type { components } from "@octokit/openapi-types";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Provider, User } from "@supabase/supabase-js";

import type { Tables } from "../../../_generated/db";
import type { CampaignGetLocator } from "../../../db/campaign";
import type { CampaignDirectory } from "../../../db/getAllUsersLatestCampaigns";
import type { Campaign, CampaignLocator } from "../../../model/modelTypes";
import { keysIter, valuesIter } from "../../../utils/entries";
import type { SerialisableError } from "../../../utils/redux/createSerialisableErrors";
import { clearAllData } from "../clearAllData";

export type Release = components["schemas"]["release"];

/**
 * which campaigns a campaign directory lists
 */
export type CampaignDirectoryScope = "all" | "published";

/**
 * a campaign, as it was asked for: by whom, which version, and its name
 */
export type CampaignKey = `${string}/${"" | number}/${string}`;

/**
 * a campaign by owner and name, regardless of version
 */
export type CampaignNameKey = `${string}/${string}`;

const campaignRequestKeyPrefix = "campaign/";

/**
 * one request to an api, made at most once at a time
 */
export type RequestKey =
  | "authProviders"
  | "latestRelease"
  | "saveCampaign"
  | "supabaseUser"
  | `${typeof campaignRequestKeyPrefix}${CampaignKey}`
  | `directory/${CampaignDirectoryScope}`
  | `latestCampaignVersion/${CampaignNameKey}`
  | `username/${string}`;

export type RequestStatus =
  | { errors: SerialisableError[]; type: "rejected" }
  | { type: "fulfilled" }
  | { type: "pending" };

export type ApiState = {
  /**
   * campaign rows exactly as the db gave them, kept between sessions so
   * campaigns can be played offline
   */
  campaignRows: Partial<Record<CampaignKey, Tables<"campaigns">>>;
  /**
   * kept between sessions so the campaigns can be listed offline
   */
  campaignDirectories: Partial<
    Record<CampaignDirectoryScope, CampaignDirectory>
  >;
  /**
   * campaigns ready to play or edit, from wherever they were loaded
   */
  campaigns: Partial<Record<CampaignKey, Campaign<string>>>;
  latestRelease: Release | undefined;
  /**
   * null for users without a username
   */
  usernames: Partial<Record<string, null | string>>;
  /**
   * null when not logged in
   */
  supabaseUser: null | undefined | User;
  authProviders: Array<Provider> | undefined;
  latestCampaignVersions: Partial<Record<CampaignNameKey, number>>;
  /**
   * how each request made this session went - never kept between sessions,
   * so anything kept is requested again once per session
   */
  requests: Partial<Record<RequestKey, RequestStatus>>;
};

const initialState: ApiState = {
  campaignRows: {},
  campaignDirectories: {},
  campaigns: {},
  latestRelease: undefined,
  usernames: {},
  supabaseUser: undefined,
  authProviders: undefined,
  latestCampaignVersions: {},
  requests: {},
};

export const campaignKey = ({
  userId,
  version,
  campaignName,
}: CampaignGetLocator): CampaignKey =>
  `${userId ?? ""}/${version ?? ""}/${campaignName}`;

export const campaignRequestKey = (
  campaignLocator: CampaignGetLocator,
): RequestKey => `${campaignRequestKeyPrefix}${campaignKey(campaignLocator)}`;

export const campaignNameKey = ({
  userId,
  campaignName,
}: Pick<CampaignLocator, "campaignName" | "userId">): CampaignNameKey =>
  `${userId}/${campaignName}`;

/**
 * everything loaded from, or saved to, the apis the game and editor use
 */
export const apiSlice = createSlice({
  name: "api",
  initialState,
  reducers: {
    requestStarted(state, { payload: requestKey }: PayloadAction<RequestKey>) {
      state.requests[requestKey] = { type: "pending" };
    },
    requestFulfilled(
      state,
      { payload: requestKey }: PayloadAction<RequestKey>,
    ) {
      state.requests[requestKey] = { type: "fulfilled" };
    },
    requestRejected(
      state,
      {
        payload: { requestKey, errors },
      }: PayloadAction<{ requestKey: RequestKey; errors: SerialisableError[] }>,
    ) {
      state.requests[requestKey] = { type: "rejected", errors };
    },
    /**
     * a campaign that didn't come from the db, so isn't kept between sessions
     */
    campaignLoaded(
      state,
      {
        payload: { campaignLocator, campaign },
      }: PayloadAction<{
        campaignLocator: CampaignGetLocator;
        campaign: Campaign<string>;
      }>,
    ) {
      state.campaigns[campaignKey(campaignLocator)] = campaign;
    },
    campaignRowLoaded(
      state,
      {
        payload: { campaignLocator, campaignRow, campaign },
      }: PayloadAction<{
        campaignLocator: CampaignGetLocator;
        campaignRow: Tables<"campaigns">;
        /**
         * the campaign decoded from the row
         */
        campaign: Campaign<string>;
      }>,
    ) {
      const key = campaignKey(campaignLocator);
      state.campaignRows[key] = campaignRow;
      state.campaigns[key] = campaign;
    },
    campaignDirectoryLoaded(
      state,
      {
        payload: { scope, campaignDirectory },
      }: PayloadAction<{
        scope: CampaignDirectoryScope;
        campaignDirectory: CampaignDirectory;
      }>,
    ) {
      state.campaignDirectories[scope] = campaignDirectory;
    },
    latestReleaseLoaded(state, { payload: release }: PayloadAction<Release>) {
      state.latestRelease = release;
    },
    usernameLoaded(
      state,
      {
        payload: { userId, username },
      }: PayloadAction<{ userId: string; username: null | string }>,
    ) {
      state.usernames[userId] = username;
    },
    supabaseUserChanged(state, { payload: user }: PayloadAction<null | User>) {
      state.supabaseUser = user;
    },
    authProvidersLoaded(
      state,
      { payload: authProviders }: PayloadAction<Array<Provider>>,
    ) {
      state.authProviders = authProviders;
    },
    latestCampaignVersionLoaded(
      state,
      {
        payload: { campaignLocator, latestVersion },
      }: PayloadAction<{
        campaignLocator: Pick<CampaignLocator, "campaignName" | "userId">;
        latestVersion: number;
      }>,
    ) {
      state.latestCampaignVersions[campaignNameKey(campaignLocator)] =
        latestVersion;
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => initialState);
  },
  selectors: {
    selectIsAnyRequestPending({ requests }: ApiState): boolean {
      return valuesIter(requests).some(
        (requestStatus) => requestStatus?.type === "pending",
      );
    },
    selectIsAnyCampaignRequestPending({ requests }: ApiState): boolean {
      return keysIter(requests).some(
        (requestKey) =>
          requestKey.startsWith(campaignRequestKeyPrefix) &&
          requests[requestKey]?.type === "pending",
      );
    },
    selectRequestStatus(
      { requests }: ApiState,
      requestKey: RequestKey,
    ): RequestStatus | undefined {
      return requests[requestKey];
    },
    selectLatestRelease({ latestRelease }: ApiState) {
      return latestRelease;
    },
    selectSupabaseUser({ supabaseUser }: ApiState) {
      return supabaseUser;
    },
  },
});

export const {
  requestStarted,
  requestFulfilled,
  requestRejected,
  campaignLoaded,
  campaignRowLoaded,
  campaignDirectoryLoaded,
  latestReleaseLoaded,
  usernameLoaded,
  supabaseUserChanged,
  authProvidersLoaded,
  latestCampaignVersionLoaded,
} = apiSlice.actions;

export const {
  selectIsAnyRequestPending,
  selectIsAnyCampaignRequestPending,
  selectRequestStatus,
  selectLatestRelease,
  selectSupabaseUser,
} = apiSlice.selectors;

/**
 * the campaign, if it has been loaded
 */
export const selectMaybeLoadedCampaign = <RoomId extends string>(
  state: { [apiSlice.reducerPath]: ApiState },
  campaignLocator: CampaignGetLocator,
) =>
  state[apiSlice.reducerPath].campaigns[campaignKey(campaignLocator)] as
    Campaign<RoomId> | undefined;
