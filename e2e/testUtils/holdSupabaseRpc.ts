import type { Page, Request, Response, Route } from "@playwright/test";

import type { DbFunctionName } from "../../src/db/CampaignDbClient";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

/**
 * matches the url the app posts a call to a db function to
 */
const rpcUrlPattern = (functionName: DbFunctionName): RegExp =>
  new RegExp(`/rest/v1/rpc/${functionName}$`);

const isRpcCall = (request: Request, functionName: DbFunctionName): boolean =>
  request.method() === "POST" &&
  rpcUrlPattern(functionName).test(request.url());

/**
 * how a routed call to a db function is answered
 */
export type RpcAnswer = (route: Route) => Promise<void>;

/**
 * respond as the db would, returning this json
 */
export const answerWithJson =
  (json: unknown): RpcAnswer =>
  (route) =>
    route.fulfill({ status: 200, headers: corsHeaders, json });

/**
 * the db can't be reached
 */
export const answerUnreachable: RpcAnswer = (route) =>
  route.abort("connectionrefused");

/**
 * routes the page's calls to a db function, answering each the same way
 */
export const answerSupabaseRpc = async (
  page: Page,
  functionName: DbFunctionName,
  answer: RpcAnswer,
): Promise<void> => {
  await page.route(rpcUrlPattern(functionName), (route) =>
    route.request().method() === "OPTIONS" ?
      route.fulfill({ status: 204, headers: corsHeaders })
    : answer(route),
  );
};

export type HeldRpc = {
  /**
   * resolves once the first call has arrived, and is being held
   */
  firstCallHeld: Promise<void>;
  /**
   * answer every call held so far, and every one after, like this
   */
  release: (answer: RpcAnswer) => void;
};

/**
 * hold the page's calls to a db function in flight until released, so a test
 * can see what the app shows while it waits for the db
 */
export const holdSupabaseRpc = async (
  page: Page,
  functionName: DbFunctionName,
): Promise<HeldRpc> => {
  const firstCallHeld = Promise.withResolvers<void>();
  const released = Promise.withResolvers<RpcAnswer>();

  await answerSupabaseRpc(page, functionName, async (route) => {
    firstCallHeld.resolve();
    const answer = await released.promise;
    await answer(route);
  });

  return {
    firstCallHeld: firstCallHeld.promise,
    release: released.resolve,
  };
};

/**
 * every call the page makes to a db function from now on, added as it is made
 */
export const recordSupabaseRpcCalls = (
  page: Page,
  functionName: DbFunctionName,
): Request[] => {
  const calls: Request[] = [];
  page.on("request", (request) => {
    if (isRpcCall(request, functionName)) {
      calls.push(request);
    }
  });
  return calls;
};

/**
 * resolves on the page's next call to a db function
 */
export const waitForSupabaseRpcCall = (
  page: Page,
  functionName: DbFunctionName,
): Promise<Request> =>
  page.waitForRequest((request) => isRpcCall(request, functionName));

/**
 * resolves once the page's next call to a db function has been answered
 */
export const waitForSupabaseRpcAnswer = (
  page: Page,
  functionName: DbFunctionName,
): Promise<Response> =>
  page.waitForResponse((response) =>
    isRpcCall(response.request(), functionName),
  );
