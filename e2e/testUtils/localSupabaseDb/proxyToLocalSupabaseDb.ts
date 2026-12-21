import type { Page } from "@playwright/test";

import {
  supabaseAnonKey,
  supabaseUrl,
} from "../../../src/db/supabaseEnvironmentVariables";
import { localSupabaseDbStatus } from "./localSupabaseDbClient";

/**
 * Builds stay pointed at the hosted db; this sends the page's requests for it
 * to the local one instead, swapping the hosted anon key for the local one. A
 * user's own token, from `signInToLocalSupabaseDb`, is the local db's
 * already, and goes as it is.
 *
 * Specs get this with `test.use({ useLocalSupabaseDb: true })`, which routes
 * it before the test routes anything itself: a test's own routes answer
 * first, and can pass a request on to the local db with `route.fallback()`.
 */
export const proxyToLocalSupabaseDb = async (page: Page): Promise<void> => {
  const { API_URL: localSupabaseDbUrl, ANON_KEY: localAnonKey } =
    localSupabaseDbStatus();
  const hostedSupabaseDbOrigin = new URL(supabaseUrl).origin;

  await page.route(
    (url) => url.origin === hostedSupabaseDbOrigin,
    async (route) => {
      const request = route.request();
      const { pathname, search } = new URL(request.url());
      const headers: Record<string, string> = {
        ...request.headers(),
        apikey: localAnonKey,
      };
      if (headers.authorization === `Bearer ${supabaseAnonKey}`) {
        headers.authorization = `Bearer ${localAnonKey}`;
      }
      await route.fulfill({
        response: await route.fetch({
          url: `${localSupabaseDbUrl}${pathname}${search}`,
          headers,
        }),
      });
    },
  );
};
