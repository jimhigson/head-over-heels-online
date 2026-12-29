import preact from "@preact/preset-vite";
import path from "path";
import { visualizer } from "rollup-plugin-visualizer";
import tailwindcss from "tailwindcss";
import Macros from "unplugin-macros/vite";
import { defineConfig, type PluginOption } from "vite";
import glsl from "vite-plugin-glsl";
import { VitePWA } from "vite-plugin-pwa";

import { glslShortenIdentifiers } from "./buildTools/glslShortenIdentifiers.ts";
import { hmrOnlyPreact } from "./buildTools/hmrOnlyPreact.ts";
import { macroRunner } from "./buildTools/macroRunner.ts";
import { postcssPruneUnused } from "./buildTools/postcssPruneUnused.ts";

const oneWeekInSeconds = 60 * 60 * 24 * 7;

const pixiDirectory = "/node_modules/pixi.js/";

// pixi's leaf utilities the menus use
const pixiDirectoriesForMenus = ["ticker", "color"];

const isPixiModule = (moduleId: string) => moduleId.includes(pixiDirectory);

const isPixiModuleForMenus = (moduleId: string) =>
  pixiDirectoriesForMenus.some((directory) =>
    moduleId.includes(`${pixiDirectory}lib/${directory}/`),
  );

const isVitePreloadHelper = (moduleId: string) =>
  moduleId.includes("vite/preload-helper");

type Mode =
  | "development"
  | "production"
  | "tauri"
  | "visual-regression"
  // R2 hosting builds: the editor is its own origin and assets are served
  // precompressed. One mode per deploy environment so each loads its own
  // .env.<mode> (domains differ; build settings are production-like)
  | "r2-main"
  | "r2-production"
  // a pr deploy preview, whose domains vary per pr so the workflow passes them
  // in rather than .env.r2-preview fixing them
  | "r2-preview"
  // points the game at the local Supabase stack (`supabase start`); see DEVELOPING.md
  | "local-db";

// https://vitejs.dev/config/
export default defineConfig(({ mode: _mode }) => {
  const mode = _mode as Mode;

  return {
    // don't conflict with the editor's vite cache
    cacheDir: ".vite/game",

    clearScreen: false,

    // tests in source files are left out of builds:
    define: { "import.meta.vitest": "undefined" },

    envPrefix: ["VITE_", "TAURI_"],

    css: {
      postcss: {
        plugins: [
          tailwindcss({
            config: path.resolve(
              import.meta.dirname,
              "tailwind.game.config.ts",
            ),
          }),
          postcssPruneUnused(),
        ],
      },
    },

    plugins: [
      Macros({ runner: macroRunner() }),
      hmrOnlyPreact(),
      preact({
        devtoolsInProd: false,
        include: [/\.tsx$/],
      }),
      visualizer({
        gzipSize: true,
        brotliSize: true,
        template: "treemap",
        filename: "build-stats.html",
      }) as PluginOption,
      // tauri builds package the app as a native binary, so the PWA service
      // worker is not needed (and would conflict with tauri's own update flow)
      mode !== "tauri" &&
        VitePWA({
          registerType: "prompt",
          workbox: {
            globPatterns: ["**/*.{js,css,html,json,png,webp,opus,woff2}"],
            // the debug spritesheet is cheats-only - don't push it to every
            // player in the precache; it fetches on demand when selected
            globIgnores: ["**/spritesDebug*"],
            // visual-regression builds are unminified so assets are larger
            ...(mode === "visual-regression" && {
              maximumFileSizeToCacheInBytes: 5 * 1_024 * 1_024,
            }),
            runtimeCaching: [
              {
                // Cache everything *except* /editor/*
                urlPattern: ({ url }) => !url.pathname.startsWith("/editor"),
                handler: "NetworkFirst",
                options: {
                  cacheName: "app-cache",
                  expiration: {
                    maxEntries: 999,
                    maxAgeSeconds: oneWeekInSeconds,
                  },
                },
              },
            ],
            navigateFallback: "/index.html",
            navigateFallbackDenylist: [/^\/editor/], // Don’t redirect /editor/* to index.html
          },
          manifest: {
            background_color: "#000000",
            theme_color: "#000000",
            name: "Head over Heels",
            short_name: "Head over Heels",
            orientation: "landscape",
            display: "fullscreen",
            scope: "/",
            start_url: "/",
            icons: [
              {
                src: "/icon-192.webp",
                sizes: "192x192",
                type: "image/webp",
              },
              {
                src: "/icon-512.webp",
                sizes: "512x512",
                type: "image/webp",
              },
            ],
          },
        }),
      glsl({
        minify: true,
        onComplete: glslShortenIdentifiers(
          path.resolve(import.meta.dirname, "src"),
        ),
      }),
    ],

    build: {
      // keep tauri builds in their own dir, since they have tauri-specific
      // code injected into them, which doesn't work if run normally:
      outDir: mode === "tauri" ? "dist-tauri" : "dist",
      // don't inline binaries < 4kb since base64 encoding will make them bigger, and http2 is fine to request them separately
      assetsInlineLimit(filePath: string) {
        if (
          filePath.endsWith(".mp3") ||
          filePath.endsWith(".opus") ||
          filePath.endsWith(".webp") ||
          filePath.endsWith(".woff2")
        ) {
          return false;
        }
        return undefined;
      },
      target: "esnext",
      cssTarget: "esnext", // Don't transpile CSS for modern browsers

      minify: mode !== "visual-regression",
      // source maps in visual-regression builds so error-dialog stack traces
      // map back to the original source files rather than the bundled output
      sourcemap: mode === "visual-regression",
      rolldownOptions: {
        output:
          mode === "visual-regression" ?
            {
              // visual-regression snapshots render the error dialog's stack
              // trace, so keep the output readable and stable: unhashed asset
              // names (content edits don't change filenames) and no
              // minification (frames show real source function names, which are
              // consistent across builds rather than reshuffled mangled names)
              entryFileNames: "assets/[name].js",
              chunkFileNames: "assets/[name].js",
              assetFileNames: "assets/[name][extname]",
            }
          : {
              minify: {
                compress: {
                  target: "esnext",
                  treeshake: {
                    propertyReadSideEffects: false,
                  },
                },
              },
              advancedChunks: {
                groups: [
                  // vite compiles every dynamic import() into a call to this
                  // small helper, so every lazy-loading module depends on it.
                  // Left ungrouped, rolldown can place it inside a big chunk
                  // (it chose pixi's), and then any lazy load downloads that
                  // whole chunk just to get the helper
                  {
                    name: "preloadHelper",
                    test: isVitePreloadHelper,
                    priority: 100,
                  },
                  // the store and everything it statically imports, in one
                  // chunk: left to itself, rolldown splits these whenever a
                  // new lazy chunk shares some of them, and two chunks on the
                  // path to the menu compress worse than one
                  {
                    name: "store",
                    test: /\/src\/store\//,
                    priority: 5,
                  },
                  // the menu needs only a couple of leaf utilities from pixi;
                  // they are carved out first so wanting them never drags in
                  // the renderer
                  {
                    name: "pixiForMenus",
                    test: isPixiModuleForMenus,
                    priority: 10,
                  },
                  // the rest of pixi in one chunk: it is the most self-similar
                  // code in the bundle, so brotli finds far more cross-module
                  // matches in one file than in several
                  {
                    name: "pixi",
                    test: isPixiModule,
                    priority: 1,
                  },
                ],
              },
            },
      },
      modulePreload: {
        polyfill: false, // Modern browsers don't need the polyfill
      },
    },

    resolve: {
      alias: {
        gfx: path.resolve(import.meta.dirname, "./gfx"),
      },
      // a linked dependency resolves its peers from its own directory, which for pixi
      // would pull in a second copy - and an unpatched one - alongside ours, breaking
      // every instanceof between them. This holds all of them to the copy installed here
      dedupe: ["pixi.js"],
    },

    server: {
      // want to test on my iphone
      host: true,
      // want to connect using (computername).local, not just the ip
      allowedHosts: [".local"],
      // consistent port number for this project (not vite default)
      port: 5_200,
    },
    preview: {
      port: 5_201,
    },
  };
});
