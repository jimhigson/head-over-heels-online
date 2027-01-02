---
name: write-e2e
description: "Read BEFORE writing or editing any playwright spec or e2e helper in this repo. The suite runs against an app whose clock the test owns: nothing ticks, animates or paints unless the spec asks it to, so the usual playwright instincts (waitForTimeout, poll-until-visible, 'give it a moment') hang or watch a frozen page. Covers the model and why, which helper to reach for, the event bus, what is banned, and what a spec may assume about determinism. Also load when a new spec hangs, a key press seems ignored, or a screenshot catches an animation mid-cycle."
---

# Writing e2e tests

The app under test has **no clock of its own**. In a visual-regression build the
ticker is a `TestDrivenAppTicker` that only moves when the test says so, via
`window.__e2e_advanceTime(ms)`. Nothing else advances physics, animation,
input handling or rendering — not `setTimeout`, not rAF, not waiting.

Everything below follows from that. The suite also runs with `retries: 0` at
every level, so a spec that is right only sometimes is a broken spec.

## What this changes about writing a test

| The usual instinct | Here | Because |
| --- | --- | --- |
| `waitForTimeout(500)` | `fastForwardGameTime(page, 500)` | wall-clock waiting advances nothing; the world is exactly where it was |
| poll a locator until it appears | `advanceUntilDialog` / `waitForDialog`, or `whilePainting(page, someWait)` | a dialog that needs a frame to render never gets one while you poll |
| `expect(locator).toBeVisible()` after a state change | `paintFrame(page)` first | the DOM is preact, but anything drawn by the game needs a tick |
| press a key with `page.keyboard` | `dispatchKeyPress` | a press is only seen if a tick runs between keydown and keyup |
| "hold right for 2 seconds" | `holdKeysUntil(page, keys, arrived)` | distance is a function of game time; real seconds vary by machine |
| retry until it works | find the state or event that says it happened | every retry hides a race that will fail on CI instead |

If you find yourself wanting a sleep, the question to answer is *what changes*,
and then wait for that: a store value, a bus event, a dialog, a playable's
position.

## Moving time and drawing — `e2e/testUtils/advanceGameTime.ts`

| Helper | Use for |
| --- | --- |
| `fastForwardGameTime(page, ms)` | move the world on by `ms` of game time in one deterministic step |
| `paintFrame(page)` | a tick of **no** game time: every listener runs, the renderer among them, nothing moves. This is how you draw state that has just changed |
| `settleInput(page)` | one millisecond, after keys go down: the frame a key lands on counts it as newly pressed, and the direction it implies is only worked out from there |
| `whilePainting(page, promise)` | keep painting while waiting for something *outside* the world — a chunk to load, a button to become clickable |
| `advanceUntilInPage(page, ready, description)` | step game time until a predicate holds in the browser |
| `advanceUntil(page, happened, opts)` | the same, where the check has to run node-side |
| `isGameMenuOpen(page)` | the world is paused behind a menu — advancing time there does nothing, but it still needs painting |

`advanceUntilConditionMetInsidePage` runs the whole loop in the browser, so it
costs one round trip instead of one per step. Its predicate **crosses as text**:
it closes over nothing from the spec, reads page globals directly, and anything
from the spec's scope has to travel as the `arg` option, as data.

## Input — `e2e/testUtils/gameInteractions.ts`

- `dispatchKeyPress(page, key, code)` — keydown, a 250ms advance, keyup, all in
  one evaluate. Atomic because a tick counts a press as a tap only when it was
  down and wasn't on the tick before.
- `holdKeysForDuration(page, keys, ms)` / `holdKeysUntil(page, keys, arrived)` —
  both run `whileFrozen`, which zeroes the game speed around the steps so the
  character cannot keep walking in the gaps between round trips.
- `loseOneLife` / `loseAllLives` / `switchCharacter` / `clickCheat` for the
  scenarios that need them.

## Waiting on moments that leave no trace — the event bus

`window.__e2e_events` (visual-regression builds only) keeps a per-name ring
buffer plus a cursor, so an event that fires *between* your deciding to wait and
the wait attaching is still matched.

Events: `frameRendered` `{roomId, spritesheetName, cameraAngle}`,
`characterChanged`, `renderingSuspended`, `renderingResumed`.

The pattern is always: capture `snapshotE2eCursor(page)` **before** triggering
the thing, then pass it as `afterId`.

```ts
const cursor = await snapshotE2eCursor(page);
await dispatchToStore(page, { type: "userSettings/setSpritesheetName", payload: option });
await waitForSpritesheetRenderEvent(page, option, cursor);
```

Ready-made waits in `e2e/testUtils/gameStateQueries.ts`: `waitForEventOnBus`,
`waitForFrameRendered`, `waitForRoomToRender`, `waitForAnyRoomToRender`,
`waitForCameraAngleRendered`, `waitForCharacterToBecome`,
`waitForCharacterToChangeFrom`, `waitForCurrentPlayable`, `waitForPlayableAlive`,
`waitForPlayableGrounded`.

Use `paintRenderedFrame(page)` rather than `paintFrame` when the frame must
actually **draw**: a tick arriving while a spritesheet bakes or a room's sounds
load returns without drawing, and this waits out the hold and asks again.

## Booting a scenario

- Freeze first: `setZeroGameSpeed(page)` as soon as the game api exists — while
  the crowns dialog still covers the game, **before** any navigation — so every
  sprite is created at its start frame rather than caught mid-animation.
- Navigate with `changeRoomViaApi`, never `page.goto('#room')`: the hash router
  only reacts to `hashchange`, so a reload strands the game in its default room.
- The crowns dialog opens whenever a new game starts, including a boot straight
  into a room by url. Dismiss it with `exitCrownsDialog` — which waits for it to
  finish loading and then clicks it once. Never reach for `closeAllMenus`.
- `bootPlaytestCampaign` for a campaign passed as data; `clickPlayTheGame` +
  `clickOriginalCampaign` for the menu route.

## Animated sprites

An animation's starting frame comes from the item's hash (`startFramePhase` in
`createSprite.ts`), so identical items don't animate in lock-step. That start is
deterministic; where the animation has got to after some time is only
deterministic because *game* time is. So:

- freeze at zero speed before anything is created, and captures are reproducible
- any spec that fast-forwards will capture whatever frame that time lands on —
  which is fine and stable, as long as the time comes from
  `fastForwardGameTime` and not from the wall clock
- do not reach for an "freeze animations" switch; the frozen clock is the
  mechanism

## Required import

```ts
import { test } from "./testUtils/test";      // NEVER from "@playwright/test"
import { expect } from "@playwright/test";    // expect and types still come from there
```

`testUtils/test` forwards the browser console into the node-side output for
every test, and on failure dumps the requests still in flight. A spec importing
`test` from `@playwright/test` runs, but silently loses both.

## Db data: the hosted db, or the e2e db

Builds talk to the hosted supabase, and so does a spec by default. Pick by what
the test needs:

| The test needs | Use |
| --- | --- |
| a real campaign that already exists (the sequel, `rotate-camera-test`...) | the hosted db, as it is |
| users, sessions or campaigns of its own; to see what was saved | the e2e db: `test.use({ useLocalSupabaseDb: true })` |

A game spec using the e2e db is named `*.localDb.spec.ts`, and holds only tests
that need it. On CI these run on linux only, in suites of their own (the rows
with `localSupabaseDb: true` in `e2e.yml` and `visual-regression.yml`), so their
screenshots are captured in chromium only.

`useLocalSupabaseDb` proxies the page's hosted-db requests to the e2e db
(`e2e/localSupabase`, `pnpm e2e:db`), swapping the anon key
(`proxyToLocalSupabaseDb.ts`). From node, with `e2e/testUtils/localSupabaseDb/`:

- `insertTestDataToLocalSupabaseDb.ts`: `createLocalSupabaseDbUser("alice")` /
  `createAnonLocalSupabaseDbUser()` for a new user;
  `saveCampaignToLocalSupabaseDb(campaign)` for any version, as its owner,
  published with `meta: { published: true }`
- `localSupabaseDbClient.ts`: `signInToLocalSupabaseDb(page, user)` starts the
  page logged in, returning the session for `endLocalSupabaseDbSession` to end
  server-side
- to assert on what was saved, read it back with the app's own getters
  (`loadCampaignFromDb`, `getLatestCampaignVersionNumber`) given
  `localSupabaseDbClient()`: saved is right when the app can get it back

The db is shared by every test running in parallel and keeps its data, so:

- a test only asserts on users and campaigns it made. Usernames are made
  unique for you; a campaign name another test could also list (the
  community/open lists) takes `uniqueName("castle")`
- a list is checked by filtering to the test's own items, then their order -
  which is the db's sort, so save them out of order
- never assume the db is empty, or count everything in a list

Faults stay with `page.route`, made in the test, so they answer before the db.
`e2e/testUtils/holdHttp.ts` holds, answers, records and waits for any http
call; `holdSupabaseRpc.ts` wraps it for the db's functions, by name
(`holdSupabaseRpc`, `answerSupabaseRpc`...). Answer a call with
`answerUnreachable` to fail it, or `answerFromEarlierRoutes`
(`route.fallback()`) to pass it on to the db - never `route.continue()`, which
goes to the hosted db. A route can flip between them, eg
`(route) => (supabaseDbReachable ? answerFromEarlierRoutes : answerUnreachable)(route)`.

Something that happens "elsewhere" (a newer version saved meanwhile) is a
seed made at that moment in the test. Hold the app's read that would see it
(eg `get_latest_campaign_version`) until the seed is in, or wait for the
read's answer first if it must not.

## What a failing spec will tell you

Beyond the console forwarding, these land in the log without any opt-in:

| Line | Means |
| --- | --- |
| `[game-speed] physics advanced …` | game time moved — a deliberate fast-forward, or the reason a capture differs |
| `[api] get <slice>.<endpoint> <args> started` with no matching `finished in` | a request never came back |
| `[N request(s) still in flight]` | printed on failure, oldest first — names a stalled request |
| `[http 4xx]` / `[request failed]` | a response that errored, or a request that did |
| `the game never became ready to drive - …` | boot state at the timeout: both e2e hooks, assets loading, every campaign query's status, open menus |

## Banned

`waitForTimeout`, retries, `test.retry`, frame-count waits, hammer-until-visible
loops, widening a snapshot tolerance to make a diff pass, and calling anything
"flaky". The suite contains none of these and a change that adds one is a
regression, not a fix.

## See also

- **`debug-e2e`** — when a test fails on CI but not locally: the case file of
  every nondeterminism found on this suite, and the playbook for a new one.
- **`run-e2e`** — how to actually invoke playwright (build first, project
  scoping, sandbox quirks).
- **`hohjs-browser-mcp`** — driving a real browser by hand instead.
