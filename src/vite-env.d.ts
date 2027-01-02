/// <reference types="vite/client" />
/// <reference types="webmcp-types" />

declare module "*.frag" {
  const content: string;
  export default content;
}

declare module "*.vert" {
  const content: string;
  export default content;
}

declare module "virtual:pwa-register" {
  import type { RegisterSWOptions } from "vite-plugin-pwa/types";
  export function registerSW(
    options?: RegisterSWOptions,
  ): (reloadPage?: boolean) => void;
}
interface ImportMetaEnv {
  readonly VITE_APP: "editor" | "game";
  readonly VITE_EDITOR_URL: string;
  readonly VITE_GAME_URL: string;
  readonly VITE_LOG_MOVE_ITEM?: string;
  readonly VITE_LOG_PUT_DOWN?: string;
  /**
   * if set, every request made through an api slice is timed in the console
   */
  readonly VITE_TIME_API_CALLS?: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
