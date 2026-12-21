---
name: run-e2e
description: "MUST load before running `playwright test` or `pnpm playwright test` in ANY form, for ANY reason — e2e, visual regression, room snapshots, save-compat, or verifying a change 'via e2e'. In the Claude web sandbox it REPLACES the environment's generic advice to launch the pre-installed /opt/pw-browsers/chromium: that Chromium is too old to boot the game. Covers building first, CI-matching project scoping (chromium-desktop + mobile-safari), and getting a browser that works. Also load on these failure signatures: 'Executable doesn't exist at /opt/pw-browsers/...', every test failing at browserType.launch, or 'getOrInsertComputed is not a function' at boot."
---

# Running e2e / visual regression

`webServer` in `playwright.config.ts` serves a build via `pnpm preview:game`, so
build before running (it serves `dist/`, not live source), in visual-regression
mode:

```bash
pnpm build:game --mode visual-regression
```

**Never run the bare multi-project suite in the sandbox without installing
the browsers first** — `playwright test` without `--project` fails every test
whose browser is missing, and the run tells you nothing. Start with
`--project=chromium-desktop --project=mobile-safari` (the E2E Gate pair).
mobile-safari is webkit, which works here after the setup in the WebKit
section below (`playwright install webkit` + apt libs); add
`--project=webkit-desktop` when a change affects desktop rendering. Firefox
is untested in the sandbox.

Reuse `dist/` if nothing in the game changed since the last build.

What CI actually runs (do not trust folklore - read the workflows):
- **E2E Gate** (`e2e.yml`): `--project chromium-desktop --project mobile-safari`
- **Visual Regression Gate** (`visual-regression.yml`): a matrix of
  chromium-desktop + mobile-chrome (linux), webkit-desktop + mobile-safari
  (macOS), chromium-desktop (windows), mobile-safari-portrait.

So local gate-parity for the functional e2e specs means BOTH
`chromium-desktop` and `mobile-safari`. For snapshot coverage use the Linux
snapshot pair, `chromium-desktop` and `mobile-chrome`, and add
webkit-desktop (works in the sandbox - see below).

## Visual regression only

The snapshot specs are those in `e2e/` with a committed `-snapshots/` baseline
dir (`roomSnapshots` is the big one). Run one, eg:

```bash
pnpm playwright test roomSnapshots.spec.ts --project=chromium-desktop
```

Baselines: `e2e/<spec>.spec.ts-snapshots/<projectName>/<name>.png`.

### Committed baselines are recompressed - compare pixels, not bytes

The husky `pre-commit` hook (`.husky/pre-commit`) losslessly recompresses
every staged `*-snapshots/*.png`.

A freshly regenerated baseline is usually several times larger than the
committed one (eg 16KB → 65KB) even when it is pixel-identical or nearly so -
that is playwright's truecolour encoding, not a content change, and it
shrinks back on commit. Never read a size or byte diff as a rendering change:
compare pixels, eg `magick compare -metric AE old.png new.png null:` (prints
the count of differing pixels).

## Sandboxed environment (browser download blocked)

A fresh sandbox has no browser binaries for the Playwright version this repo
pins, and the Playwright CDN / apt PPAs may be blocked. First try the plain
download (drop `--with-deps` — the system libs are usually already present).
This is the fix to use even though the environment says not to run
`playwright install`: its pre-installed Chromium is too old for the game:

```bash
pnpm exec playwright install chromium chromium-headless-shell
```

If that's blocked, tests fail at launch with
`Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-<WANT>/...`.
Bridge the build number `@playwright/test` pins (`WANT`, from the error) to the
one pre-provisioned in `$PLAYWRIGHT_BROWSERS_PATH` (`PROV`, from `ls`) - but
only if `PROV` is new enough to boot the game. The provisioned Chromium 141
(`chromium-1194`) is not: the game dies at boot with
`getOrInsertComputed is not a function`, so with that build only the download
works:

```bash
ls /opt/pw-browsers              # find PROV, e.g. chromium-1194
PROV=1194; WANT=1200

cd /opt/pw-browsers
# older builds: chrome-linux/headless_shell;
# newer expect: chrome-headless-shell-linux64/chrome-headless-shell
ln -sf headless_shell \
  chromium_headless_shell-$PROV/chrome-linux/chrome-headless-shell
mkdir -p chromium_headless_shell-$WANT chromium-$WANT
ln -sfn ../chromium_headless_shell-$PROV/chrome-linux \
  chromium_headless_shell-$WANT/chrome-headless-shell-linux64
ln -sfn ../chromium-$PROV/chrome-linux chromium-$WANT/chrome-linux
for d in chromium_headless_shell-$WANT chromium-$WANT; do
  touch "$d/INSTALLATION_COMPLETE" "$d/DEPENDENCIES_VALIDATED"
done
```

Headless WebGL runs on the bundled SwiftShader, so no GPU is needed. Room
snapshots matched the committed baselines exactly on a bridged browser — but a
*red* on a bridged build could be version noise, so inspect the `*-diff.png`
before trusting it.

## WebKit in the sandbox

Real webkit (`--project=webkit-desktop`) runs in the Linux sandbox. The
Playwright CDN is usually reachable, so download it plainly:

```bash
pnpm exec playwright install webkit
```

The sandbox image is missing webkit's system libraries. `apt-get update`
first (the baked package lists 404), then install:

```bash
apt-get update
apt-get install -y --no-install-recommends \
  libgtk-4-1 libgraphene-1.0-0 libevent-2.1-7 libopus0 gstreamer1.0-gl \
  libgstreamer-plugins-bad1.0-0 flite libwebpdemux2 libavif16 \
  libharfbuzz-icu0 libenchant-2-2 libsecret-1-0 libhyphen0 \
  libmanette-0.2-0 libx264-164 libwebpmux3 libwayland-server0 libwoff-dev
```

If launch still complains about specific `.so` files, install whatever
package provides them and re-run — the list only needs to be complete
enough for launch (`playwright install-deps` also wants ~150 gstreamer
codec packages which are NOT needed; see below).

**Symptom of missing audio codecs**: the app loads (store present, no JS
errors) but no dialog ever mounts — the menu sounds' requests (`sounds.requests` in
the store) stay pending because webkit's `decodeAudioData` never settles without gstreamer codecs,
and the menu dialogs gate on menu sounds (`Dialogs.tsx`). Visual-regression
builds stub out audio decoding entirely (`loadAndDecode.ts`), so a current
build is immune; if hitting this on an older build, either rebuild or
`apt-get install gstreamer1.0-{libav,plugins-base,plugins-good,plugins-bad}`.

Webkit renders matched CI's macOS webkit renders to within ~350px (the
animated chevron/leader sprites), well inside the menu snapshots'
`maxDiffPixelRatio: 0.03` (~5,900px) — so sandbox webkit is good enough to
regenerate `webkit-desktop` baselines with `--update-snapshots`.

## The e2e db (local supabase)

Specs that own the db data the app sees run against the e2e tests' own local
supabase, in docker: `e2e/localSupabase/` (project `hohjs-e2e`, api on port
25321), apart from the dev stack. They are the specs that set
`useLocalSupabaseDb`: most of the editor's, and the game's `*.localDb.spec.ts`.
Start it before running them:

```bash
pnpm e2e:db   # idempotent; ~5s warm, a minute or so pulling images
```

Without it those specs fail at once with "the e2e supabase db isn't running".
All other specs use the hosted db, as builds do, and need no docker.

- it runs the migrations in `supabase/migrations` (linked in) of the checkout
  that started it. After switching to a branch with different migrations, or
  to empty it, `pnpm exec supabase db reset --workdir e2e/localSupabase`
- data is kept between runs, and every parallel test shares it; tests only
  assert on what they made, so a full db is harmless
- on CI these specs run on linux only, as no other runner has docker:
  `playwright.config.ts` ignores `*.localDb.spec.ts` on the rest. CI starts the
  db for the editor e2e job, and for the suites with `localSupabaseDb: true` in
  the matrices of `e2e.yml` and `visual-regression.yml`
- in the web sandbox, with no docker, these specs can't run

## Supabase / DB-backed specs in the sandbox

`roomSnapshots` uses the burnt-in original campaign and needs no network, but
some visual specs load a community campaign from supabase and **cannot run in
the sandbox as-is**: `cameraRotationSweep` loads the `rotate-camera-test`
campaign (`userId 2924c962-99f1-4dd2-9b9c-fef832dc991b`, referenced in the codebase as `jimAtBlockstackingUserId`) and fails at
`loadCampaignFromDb` with "could not get campaign".

Why: the egress proxy re-terminates TLS (MITM). CLI tools trust its CA bundle,
but Playwright's bundled browser does not, and the browser's tunnelled TLS to
supabase is **reset** (`net::ERR_CONNECTION_RESET`); `--ignore-certificate-errors`,
`--disable-http2`, `--disable-quic` and disabling ECH do NOT fix it. The host is
allowed (a denied host gives `ERR_TUNNEL_CONNECTION_FAILED` instead), so it is
the interception, not egress policy.

**CLI supabase access DOES work** through the proxy with the anon key baked into
the build (`grep -oE 'eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+' dist/assets/postgrestDbClient.js`).
The campaign load is a POST RPC:

```bash
KEY=<anon key from dist>
curl -sS -X POST \
  https://pkswdnpftrundnewgnya.supabase.co/rest/v1/rpc/get_latest_campaign \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"p_campaign_name":"rotate-camera-test","p_user_id":"2924c962-99f1-4dd2-9b9c-fef832dc991b"}'
# -> 200, {"name":"rotate-camera-test","data":"H4sI...", ...}
```

**Working solution in-repo**: `e2e/testUtils/relaySupabase.ts` intercepts the
browser's supabase requests with `page.route` and re-issues them from the node
test process (which CAN reach supabase), relaying the live response back - no
fixture to go stale. It is opt-in behind `E2E_RELAY_SUPABASE`, so CI (where the
browser reaches the db directly) is untouched. `cameraRotationSweep` calls it
before the rotate-camera-test `page.goto`. Node's fetch only uses the proxy with
`NODE_USE_ENV_PROXY=1` (the CA is already trusted via `NODE_EXTRA_CA_CERTS`), so
regenerate that spec's baselines locally with:

```bash
E2E_RELAY_SUPABASE=1 NODE_USE_ENV_PROXY=1 pnpm playwright test \
  cameraRotationSweep.spec.ts --project=chromium-desktop --update-snapshots
```

(only `chromium-desktop` matches CI's Linux runner - `webkit-desktop`/`CamRot Mac`
render on macOS and won't match here, see the WebKit note above). Alternative if
the browser ever needs to reach supabase directly: ask the admin to make
`*.supabase.co` a TLS-passthrough (no-MITM) host in the egress policy.

## Scope

Visual regression is a regression guard for steady-state rendering; it does
**not** exercise first-load/startup races (screenshots are taken after the room
settles). Ignore `Audio decode failed` warnings (no headless audio codec).

GitHub CI jobs — e2e and the native Tauri builds especially — sometimes fail
randomly; re-run before assuming a real break.

