import type { Page, Request, Response, Route } from "@playwright/test";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

/**
 * the http calls a route answers, holds or records
 */
export type HttpMethodAndUrl = {
  method: string;
  url: RegExp;
};

const isHttpCall = (request: Request, pattern: HttpMethodAndUrl): boolean =>
  request.method() === pattern.method && pattern.url.test(request.url());

/**
 * how a routed http call is answered
 */
export type HttpAnswer = (route: Route) => Promise<void>;

/**
 * respond as the server would, returning this json
 */
export const answerWithJson =
  (json: unknown): HttpAnswer =>
  (route) =>
    route.fulfill({ status: 200, headers: corsHeaders, json });

/**
 * leave the call to the routes made before this one (eg a proxy to a local
 * server), or else the network
 */
export const answerFromEarlierRoutes: HttpAnswer = (route) => route.fallback();

/**
 * the server can't be reached
 */
export const answerUnreachable: HttpAnswer = (route) =>
  route.abort("connectionrefused");

/**
 * routes the page's calls matching the pattern, answering each the same way
 */
export const answerHttp = async (
  page: Page,
  pattern: HttpMethodAndUrl,
  answer: HttpAnswer,
): Promise<void> => {
  await page.route(pattern.url, (route) => {
    const method = route.request().method();
    return (
      method === pattern.method ? answer(route)
        // a cors preflight, so a cross-origin call can be answered here too
      : method === "OPTIONS" ?
        route.fulfill({ status: 204, headers: corsHeaders })
      : route.fallback()
    );
  });
};

export type HeldHttpCalls = {
  /**
   * resolves once the first call has arrived, and is being held
   */
  firstCallHeld: Promise<void>;
  /**
   * answer every call held so far, and every one after, like this
   */
  release: (answer: HttpAnswer) => void;
};

/**
 * hold the page's calls matching the pattern in flight until released, so a
 * test can see what the app shows while it waits for the server
 */
export const holdHttp = async (
  page: Page,
  pattern: HttpMethodAndUrl,
): Promise<HeldHttpCalls> => {
  const firstCallHeld = Promise.withResolvers<void>();
  const released = Promise.withResolvers<HttpAnswer>();

  await answerHttp(page, pattern, async (route) => {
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
 * every call the page makes matching the pattern from now on, added as it is
 * made
 */
export const recordHttpCalls = (
  page: Page,
  pattern: HttpMethodAndUrl,
): Request[] => {
  const calls: Request[] = [];
  page.on("request", (request) => {
    if (isHttpCall(request, pattern)) {
      calls.push(request);
    }
  });
  return calls;
};

/**
 * resolves on the page's next call matching the pattern
 */
export const waitForHttpCall = (
  page: Page,
  pattern: HttpMethodAndUrl,
): Promise<Request> =>
  page.waitForRequest((request) => isHttpCall(request, pattern));

/**
 * resolves once the page's next call matching the pattern has been answered
 */
export const waitForHttpAnswer = (
  page: Page,
  pattern: HttpMethodAndUrl,
): Promise<Response> =>
  page.waitForResponse((response) => isHttpCall(response.request(), pattern));
