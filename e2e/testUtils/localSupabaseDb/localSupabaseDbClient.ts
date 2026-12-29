import type { Page } from "@playwright/test";
import {
  createClient,
  type Session,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import path from "node:path";

import type { Database } from "../../../src/_generated/db";
import { supabaseUrl } from "../../../src/db/supabaseEnvironmentVariables";
import type { LocalSupabaseDbUser } from "./insertTestDataToLocalSupabaseDb";

/**
 * The e2e tests' own local supabase (`pnpm e2e:db`): where it is, and
 * clients for it, from node.
 */

type LocalSupabaseDbStatus = {
  API_URL: string;
  ANON_KEY: string;
  SERVICE_ROLE_KEY: string;
};

const localSupabaseDbWorkdir = path.resolve(
  import.meta.dirname,
  "../../localSupabase",
);

let maybeLocalSupabaseDbStatus: LocalSupabaseDbStatus | undefined;

/**
 * the url and keys of the running local supabase, read once per worker
 */
export const localSupabaseDbStatus = (): LocalSupabaseDbStatus => {
  maybeLocalSupabaseDbStatus ??= readLocalSupabaseDbStatus();
  return maybeLocalSupabaseDbStatus;
};

const readLocalSupabaseDbStatus = (): LocalSupabaseDbStatus => {
  try {
    return JSON.parse(
      execFileSync(
        "supabase",
        ["status", "--workdir", localSupabaseDbWorkdir, "--output", "json"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
      ),
    ) as LocalSupabaseDbStatus;
  } catch (e) {
    throw new Error(
      "the e2e supabase db isn't running - start it with `pnpm e2e:db`",
      { cause: e },
    );
  }
};

let maybeLocalSupabaseDbAdmin: SupabaseClient<Database> | undefined;

/**
 * a client with the service role, which no row-level security applies to
 */
export const localSupabaseDbAdmin = (): SupabaseClient<Database> => {
  const { API_URL, SERVICE_ROLE_KEY } = localSupabaseDbStatus();
  maybeLocalSupabaseDbAdmin ??= createClient<Database>(
    API_URL,
    SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return maybeLocalSupabaseDbAdmin;
};

const createLocalSupabaseDbAnonClient = (): SupabaseClient<Database> => {
  const { API_URL, ANON_KEY } = localSupabaseDbStatus();
  return createClient<Database>(API_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

let maybeLocalSupabaseDbClient: SupabaseClient<Database> | undefined;

/**
 * a client with no one logged in, as the app's when logged out: pass it to the
 * app's own db getters to read back what a test saved
 */
export const localSupabaseDbClient = (): SupabaseClient<Database> => {
  maybeLocalSupabaseDbClient ??= createLocalSupabaseDbAnonClient();
  return maybeLocalSupabaseDbClient;
};

/**
 * where the app's supabase client keeps its session in localStorage
 */
export const sessionStorageKey = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;

/**
 * sign the user in to the local db, and have the page start with that session,
 * as if they had logged in before
 */
export const signInToLocalSupabaseDb = async (
  page: Page,
  user: LocalSupabaseDbUser,
): Promise<Session> => {
  // a client of its own, so the session is never shared
  const { data, error } =
    await createLocalSupabaseDbAnonClient().auth.signInWithPassword({
      email: user.email,
      password: user.password,
    });
  if (error !== null) {
    throw new Error("couldn't sign in to the e2e supabase db", {
      cause: error,
    });
  }
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
    sessionStorageKey,
    JSON.stringify(data.session),
  ] as const);
  return data.session;
};

/**
 * the local db's auth server forgets the session, as when a user logs out
 * everywhere: its tokens are refused from then on
 */
export const endLocalSupabaseDbSession = async (
  session: Session,
): Promise<void> => {
  const { error } = await localSupabaseDbAdmin().auth.admin.signOut(
    session.access_token,
    "global",
  );
  if (error !== null) {
    throw new Error("couldn't end a session in the e2e supabase db", {
      cause: error,
    });
  }
};
