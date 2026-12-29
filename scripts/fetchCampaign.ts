#!/usr/bin/env -S node --import ./buildTools/registerNodeImportHooks.ts

import { createClient } from "@supabase/supabase-js";

import { decodeCampaignDbRowDao } from "../src/db/decodeCampaignDbRowDao";
import { jimAtBlockstackingUserId } from "../src/gameInfo";

const [, , campaignName] = process.argv;
if (!campaignName) {
  console.error("usage: ./scripts/fetchCampaign.ts <campaignName> [userId]");
  process.exit(1);
}

const defaultUserId = jimAtBlockstackingUserId;
const [, , , userId = defaultUserId] = process.argv;

const supabase = createClient(
  "https://pkswdnpftrundnewgnya.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrc3dkbnBmdHJ1bmRuZXdnbnlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2ODI2MzIsImV4cCI6MjA2ODI1ODYzMn0.r_Y1RLOGJ55C0De5SBTVXqO09SMDqgV38sQuE-oDxXE",
);

const res = await supabase.rpc("get_latest_campaign", {
  p_campaign_name: campaignName,
  p_user_id: userId,
  // the newest version, whichever format it was saved in:
  p_any_format: true,
});

if (res.error) {
  console.error("error fetching campaign:", res.error);
  process.exit(1);
}

console.log(JSON.stringify(await decodeCampaignDbRowDao(res.data), null, 2));
