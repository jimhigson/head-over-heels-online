import type { Page, Request } from "@playwright/test";
import type { User } from "@supabase/supabase-js";

import type { Tables } from "../../src/_generated/db";
import { campaignToDbCampaign } from "../../src/db/campaign";
import type {
  DbFunctionArgs,
  DbFunctionName,
  RpcError,
} from "../../src/db/CampaignDbClient";
import { compressCampaignObject } from "../../src/db/compressCampaignObject";
import { supabaseUrl } from "../../src/db/supabaseEnvironmentVariables";
import type { Campaign } from "../../src/model/modelTypes";

/**
 * how a mocked supabase endpoint answers one request
 */
export type MockedResponse =
  | { type: "empty"; status: number }
  | { type: "json"; status: number; body: unknown }
  | { type: "networkFailure" };

type MockedAnswer = MockedResponse | Promise<MockedResponse>;

export const jsonResponse = (body: unknown, status = 200): MockedResponse => ({
  type: "json",
  status,
  body,
});

/**
 * the request never reaches a server, as when offline
 */
export const networkFailure: MockedResponse = { type: "networkFailure" };

/**
 * the error body postgrest answers a failed rpc with
 */
export const rpcErrorResponse = (
  { code, message }: Pick<RpcError, "code" | "message">,
  status = 400,
): MockedResponse =>
  jsonResponse({ code, message, details: null, hint: null }, status);

export type RpcHandlers = {
  [FunctionName in DbFunctionName]?: (
    args: DbFunctionArgs<FunctionName>,
  ) => MockedAnswer;
};

export type RpcArgsByFunction = {
  [FunctionName in DbFunctionName]: Array<DbFunctionArgs<FunctionName>>;
};

/**
 * the editor's supabase, answered from the test. Handlers can be replaced
 * mid-test, eg so a retry finds the server back
 */
export type SupabaseMock = {
  /**
   * GoTrue's settings, which say which ways of logging in are enabled
   */
  authSettings: () => MockedAnswer;
  /**
   * GoTrue's user endpoint, which confirms who a stored session is for
   */
  authUser: () => MockedAnswer;
  /**
   * postgrest's database functions, by name - calls to any without a handler
   * fail
   */
  rpc: RpcHandlers;
  /**
   * the args of every answered call to each database function, in the order
   * called
   */
  readonly rpcArgs: RpcArgsByFunction;
  /**
   * supabase requests with nothing to answer them, which were failed
   */
  readonly unmockedRequests: Array<string>;
};

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

// any supabase project, not only the one the editor is built against, so
// nothing can reach a real db:
const anySupabaseUrl = /^https:\/\/[^/]+\.supabase\.co\//;

// supabase-js keeps the session under a key named for the project:
const sessionStorageKey = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;

const rpcPathPrefix = "/rest/v1/rpc/";

/**
 * the user GoTrue would answer with for a logged-in account
 */
export const fakeUser = ({
  id,
  email,
}: {
  /**
   * the user's id, as campaigns record their author
   */
  id: string;
  email: string;
}): User => ({
  id,
  aud: "authenticated",
  role: "authenticated",
  email,
  app_metadata: { provider: "github", providers: ["github"] },
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
});

const base64UrlJson = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

/**
 * put a session for the user in the page's storage before any of its scripts
 * run, as logging in would have left it
 */
export const storeSessionFor = async (
  page: Page,
  user: User,
): Promise<void> => {
  // far enough ahead that the session is never refreshed during a test:
  const expiresAt = Math.floor(Date.now() / 1_000) + 24 * 60 * 60;
  const session = {
    access_token: [
      base64UrlJson({ alg: "HS256", typ: "JWT" }),
      base64UrlJson({
        sub: user.id,
        email: user.email,
        role: "authenticated",
        aud: "authenticated",
        exp: expiresAt,
      }),
      "e2e-signature",
    ].join("."),
    token_type: "bearer",
    expires_in: 24 * 60 * 60,
    expires_at: expiresAt,
    refresh_token: "e2e-refresh-token",
    user,
  };
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: sessionStorageKey, value: JSON.stringify(session) },
  );
};

/**
 * the row `get_latest_campaign` answers with, holding the campaign's rooms
 * encoded as the app encodes them for the db
 */
export const campaignRow = async <RoomId extends string>(
  campaign: Campaign<RoomId>,
): Promise<Tables<"campaigns">> => ({
  id: 1,
  created_at: "2026-12-01T12:00:00Z",
  created_by: campaign.locator.userId,
  name: campaign.locator.campaignName,
  version: campaign.locator.version,
  published: campaign.meta?.published ?? false,
  data: await compressCampaignObject(campaignToDbCampaign(campaign)),
});

/**
 * does a request call the named database function?
 */
export const isRpcRequest =
  (functionName: DbFunctionName) =>
  (request: Request): boolean =>
    anySupabaseUrl.test(request.url()) &&
    new URL(request.url()).pathname === `${rpcPathPrefix}${functionName}`;

const isDbFunctionName = (
  functionName: string,
  rpcArgs: RpcArgsByFunction,
): functionName is DbFunctionName => functionName in rpcArgs;

const answerRpc = <FunctionName extends DbFunctionName>(
  supabaseMock: SupabaseMock,
  functionName: FunctionName,
  request: Request,
): MockedAnswer | undefined => {
  const handler = supabaseMock.rpc[functionName];
  if (handler === undefined) {
    return undefined;
  }
  // postgrest's rpc bodies are the function's args, as json:
  const args = request.postDataJSON() as DbFunctionArgs<FunctionName>;
  supabaseMock.rpcArgs[functionName].push(args);
  return handler(args);
};

const answerFor = (
  supabaseMock: SupabaseMock,
  request: Request,
): MockedAnswer | undefined => {
  const { pathname } = new URL(request.url());
  switch (pathname) {
    case "/auth/v1/settings":
      return supabaseMock.authSettings();
    case "/auth/v1/user":
      return supabaseMock.authUser();
    case "/auth/v1/logout":
      return { type: "empty", status: 204 };
    case "/auth/v1/authorize":
      // a navigation answered with no content leaves the page where it was:
      return { type: "empty", status: 204 };
  }
  const functionName = pathname.substring(rpcPathPrefix.length);
  return (
      pathname.startsWith(rpcPathPrefix) &&
        isDbFunctionName(functionName, supabaseMock.rpcArgs)
    ) ?
      answerRpc(supabaseMock, functionName, request)
    : undefined;
};

/**
 * answer every supabase request the page makes from the test: auth from the
 * auth handlers, database functions from `rpc`. Anything else bound for
 * supabase is failed, so no test can reach - let alone write to - a real db
 */
export const mockSupabase = async (
  page: Page,
  handlers: Partial<Pick<SupabaseMock, "authSettings" | "authUser" | "rpc">>,
): Promise<SupabaseMock> => {
  const supabaseMock: SupabaseMock = {
    authSettings: () =>
      jsonResponse({
        external: { email: true, github: true, google: true, discord: false },
      }),
    // a stored session the test didn't vouch for isn't valid:
    authUser: () =>
      jsonResponse(
        { code: 401, error_code: "bad_jwt", msg: "invalid JWT" },
        401,
      ),
    rpc: {},
    rpcArgs: {
      get_all_users_latest_campaigns: [],
      get_latest_campaign: [],
      get_latest_campaign_version: [],
      get_username: [],
      save_campaign_version: [],
    },
    unmockedRequests: [],
    ...handlers,
  };

  await page.route(anySupabaseUrl, async (route) => {
    const request = route.request();
    const answer = answerFor(supabaseMock, request);
    if (answer === undefined) {
      const description = `${request.method()} ${request.url()}`;
      supabaseMock.unmockedRequests.push(description);
      console.warn(`[supabase mock] failed unmocked request: ${description}`);
      return route.abort();
    }
    const response = await answer;
    switch (response.type) {
      case "networkFailure":
        return route.abort("internetdisconnected");
      case "empty":
        return route.fulfill({ status: response.status, headers: corsHeaders });
      case "json":
        return route.fulfill({
          status: response.status,
          headers: { ...corsHeaders, "content-type": "application/json" },
          body: JSON.stringify(response.body),
        });
      default:
        response satisfies never;
        throw new Error("unknown mocked response");
    }
  });

  return supabaseMock;
};
