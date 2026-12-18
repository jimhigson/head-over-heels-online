import { expect } from "@playwright/test";

import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import {
  campaignRow,
  fakeUser,
  jsonResponse,
  mockSupabase,
  storeSessionFor,
} from "./testUtils/editorSupabaseMock";
import { test } from "./testUtils/test";

const loggedInUser = fakeUser({
  id: "6f1d9c0e-3b7a-4c1e-9f55-0a2b3c4d5e6f",
  email: "tester@example.com",
});

const aliceUserId = "a11ce000-0000-4000-8000-000000000001";

test("when the db has a newer version of the campaign being edited, the editor warns, and keeps flagging it after the warning is dismissed", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      async get_latest_campaign() {
        const loadedRow = await campaignRow({
          locator: {
            userId: loggedInUser.id,
            campaignName: "my-campaign",
            version: latestVersionInDb,
          },
          rooms: { skiHeadsMeetingRoom },
        });
        // saved twice elsewhere, just after this load:
        latestVersionInDb = 5;
        return jsonResponse(loadedRow);
      },
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const staleDialog = page.getByRole("dialog", {
    name: "A newer version exists in the database",
  });
  await expect(staleDialog).toContainText(
    "A newer version of this campaign (v5) is in the database — you are editing v3.",
  );

  await staleDialog
    .getByRole("button", { name: "Keep editing this version" })
    .click();

  await expect(staleDialog).toHaveCount(0);
  await expect(page.getByRole("group", { name: "toolbar" })).toContainText(
    "Your campaign: ‘my-campaign’ v3 v5 latest",
  );
});

test("loading the latest from the newer-version warning opens that version", async ({
  page,
}) => {
  await storeSessionFor(page, loggedInUser);
  let latestVersionInDb = 3;
  await mockSupabase(page, {
    authUser: () => jsonResponse(loggedInUser),
    rpc: {
      get_username: () => jsonResponse("e2e-tester"),
      async get_latest_campaign() {
        const loadedRow = await campaignRow({
          locator: {
            userId: loggedInUser.id,
            campaignName: "my-campaign",
            version: latestVersionInDb,
          },
          rooms: { skiHeadsMeetingRoom },
        });
        // saved twice elsewhere, just after the first load:
        latestVersionInDb = 5;
        return jsonResponse(loadedRow);
      },
      get_latest_campaign_version: () => jsonResponse(latestVersionInDb),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "my-campaign", campaignAuthorUserId: loggedInUser.id })}`,
  );
  const staleDialog = page.getByRole("dialog", {
    name: "A newer version exists in the database",
  });

  await staleDialog
    .getByRole("button", { name: "Load the latest version" })
    .click();

  const toolbar = page.getByRole("group", { name: "toolbar" });
  await expect(toolbar).toContainText("Your campaign: ‘my-campaign’ v5");
  await expect(toolbar.getByText(/v\d+ latest/)).toHaveCount(0);
});

test("a campaign owned by someone else shows its owner’s username", async ({
  page,
}) => {
  await mockSupabase(page, {
    rpc: {
      get_username: ({ p_user_id }) =>
        jsonResponse(p_user_id === aliceUserId ? "alice" : null),
      get_latest_campaign: async () =>
        jsonResponse(
          await campaignRow({
            locator: {
              userId: aliceUserId,
              campaignName: "alices-campaign",
              version: 2,
            },
            rooms: { skiHeadsMeetingRoom },
          }),
        ),
      get_latest_campaign_version: () => jsonResponse(2),
    },
  });
  await page.goto(
    `./?${new URLSearchParams({ campaignName: "alices-campaign", campaignAuthorUserId: aliceUserId })}`,
  );

  await expect(page.getByRole("group", { name: "toolbar" })).toContainText(
    "Campaign: ‘alices-campaign’ v2 by alice",
  );
});
