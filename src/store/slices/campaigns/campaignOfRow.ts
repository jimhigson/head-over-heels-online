import { weakMapMemoize } from "@reduxjs/toolkit";

import { campaignFromRow } from "../../../db/campaign";

/**
 * decoded once per row, so the same row always gives the same promise
 */
export const campaignOfRow = weakMapMemoize(campaignFromRow);
