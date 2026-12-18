import useSWRImmutable from "swr/immutable";

import { importCampaignDbClient } from "../../db/campaignDbClient.import";
import { getUsername } from "../../db/getUsername";
import { useFetcherCountedAsLoading } from "../../store/slices/assetsLoading/useFetcherCountedAsLoading";

type UsernameSwrKey = readonly ["username", userId: string];

const fetchUsername = async ([, userId]: UsernameSwrKey) =>
  await getUsername(await importCampaignDbClient(), userId);

/**
 * a user's username: null if they have none, undefined until it is known (or
 * while there is no user to ask about)
 */
export const useUsername = (userId: string | undefined) =>
  useSWRImmutable(
    userId === undefined ? null : (["username", userId] as UsernameSwrKey),
    useFetcherCountedAsLoading(fetchUsername),
  ).data;
