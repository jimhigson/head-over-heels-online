import type { Page, Request, Response } from "@playwright/test";

import type { DbFunctionName } from "../../src/db/CampaignDbClient";
import {
  answerHttp,
  type HeldHttpCalls,
  holdHttp,
  type HttpAnswer,
  type HttpMethodAndUrl,
  recordHttpCalls,
  waitForHttpAnswer,
  waitForHttpCall,
} from "./holdHttp";

/**
 * the app's calls to a db function: posts to its rpc url
 */
const supabaseRpcCalls = (functionName: DbFunctionName): HttpMethodAndUrl => ({
  method: "POST",
  url: new RegExp(`/rest/v1/rpc/${functionName}$`),
});

/**
 * routes the page's calls to a db function, answering each the same way
 */
export const answerSupabaseRpc = (
  page: Page,
  functionName: DbFunctionName,
  answer: HttpAnswer,
): Promise<void> => answerHttp(page, supabaseRpcCalls(functionName), answer);

/**
 * hold the page's calls to a db function in flight until released, so a test
 * can see what the app shows while it waits for the db
 */
export const holdSupabaseRpc = (
  page: Page,
  functionName: DbFunctionName,
): Promise<HeldHttpCalls> => holdHttp(page, supabaseRpcCalls(functionName));

/**
 * every call the page makes to a db function from now on, added as it is made
 */
export const recordSupabaseRpcCalls = (
  page: Page,
  functionName: DbFunctionName,
): Request[] => recordHttpCalls(page, supabaseRpcCalls(functionName));

/**
 * resolves on the page's next call to a db function
 */
export const waitForSupabaseRpcCall = (
  page: Page,
  functionName: DbFunctionName,
): Promise<Request> => waitForHttpCall(page, supabaseRpcCalls(functionName));

/**
 * resolves once the page's next call to a db function has been answered
 */
export const waitForSupabaseRpcAnswer = (
  page: Page,
  functionName: DbFunctionName,
): Promise<Response> => waitForHttpAnswer(page, supabaseRpcCalls(functionName));
