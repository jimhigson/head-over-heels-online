# Me
My name is Jim Higson and my tag on github is jimhigson

### Project Summary: Isometric Game Engine (PixiJS v8, Preact 11 (not React))
 * although using 2d sprites for rendering, the game takes place in a 3d coordinate space, with x and y defining width and depth, and z being height
 * Sprites are mostly 24×24 pixels, although some are larger such as wall tiles and larger blocks, using two colours plus transparent background.
 * The world origin (0,0,0) is at the bottom-front corner from the player’s view.
 * Xyz vectors are used for all 3D positions, with Xy used for 2D screen-space.
 
 ## Rendering:
 * Uses classic isometric projection with a 2:1 pixel ratio.
 * the game runs at a variable frame rate at what the computer and monitor can handle
 * Layers use Pixi’s RenderLayer, specifically to emulate colour clash of the zx spectrum
 * Shadows are rendered on all items that are eligible for them, and that have shadow 'casters' directly above them. Shadows are masked, and the masks
   reflect the top surface of the item, which is the only part of an item that is able to render a shadow
 * Item rendering is via an object-composed chain of item renderers whose lifecycle is managed by the room renderer
 * There are four 'settled' camera angles, expressed by the `cameraAngle` Xy unit vector (cos,sin ∈ {(1,0),(0,1),(−1,0),(0,−1)}) - these are the angles the game is generally played at, with the first
 being the angle used in the 1987 original game. However, all rendering is continuous with respect to
 camera angle, and should work at any in-between angle. The camera's z (look up or down) currently
 does not change.


### Camera angle is a render-time concern (angle-free room model)
 * The loaded room model (items' `position`, `aabb`, config) is camera-angle-FREE - loaders take no `cameraAngle`. Nothing about the physical/collision model changes when the camera turns; the camera can never alter room geometry.
 * All camera-angle-dependent geometry is derived at render time. The key primitive is `makeItemRenderBoxAtCameraAngle(item, cameraAngle, spritesheetMeta)` (`src/game/render/renderBox/`) → a `RenderBox` (drawn extent + near-corner offset) used for z-sorting and drawn extents; `undefined` = render true to the physical aabb (the common case, incl. lightBeams).
 * Items carry no specific render geometry, only physical (their position in space and size as
 xyz AABB). Items typically items render using their physical box for deciding z-order,
 but there can be separate renderBoxes as a renderer concern that over-rides the physical box, as a render concern these are owned by the RoomRenderer. Render boxes are quarter-angle sensitive.
 * The room renderer OWNS the boxes: it derives once per (item, angle) into its `renderBoxes` map (`Map<item, RenderBox | undefined>`) and reconciles membership each tick. An item held with an `undefined` value is deliberately boxless - it draws true to its physical aabb - while an item absent from the map is not in the render world at all. Both read back as `undefined`, so consumers MUST distinguish them with `has`, never by the value alone. Everything else consumes that map - it is passed as data on the item render context, into the sort machinery as call arguments, and exposed read-only for editor pointer picking. Nothing else calls the derive at time of use.
 * Wall-hidden-ness, apparent near/far edges, door-post apparent widths, shadow X/Y flips etc are all functions of `cameraAngle` evaluated at render time (e.g. `isWallDirectionHiddenAtAngle`, `isDoorPartInHiddenWall`, and item behaviours' angle-aware methods such as `fixedZIndexAtAngle`). Door frame parts carry a world-fixed `onFloorEdge` (not an angle-stamped `inHiddenWall`).
 * Floors: physically expand a clean **0.5 block** (integer px, on-grid at every angle) through each doorway so players can't fall out of the world under a door; the expanded sides are recorded in the floor config's `doorExpandedSides`. The apparently-far ("back") expanded edges are *drawn* a cosmetic **0.02 block** larger (`floorBackEdgeOverhangBlocks` in `makeItemRenderBoxAtCameraAngle`, applied in `floorAppearance`) so the floor meets the back wall pixel-perfectly like the original game - render-only, never in the physical aabb. Do NOT bake fractional expansion into the physical aabb: it slides the whole floor off the pixel grid.
 * z-ordering is completely rebuilt from room geometry every render tick (no cross-frame incremental edge state, no moved-tracking in the sort path): each spatial item's render box is projected
   at the continuous render angle θ, a sweep-and-prune broad phase (`DrawOrderBroadPhase`, persistent typed-array buffers) yields the overlapping candidate pairs, and a fine comparator
   decides front/back for each pair by **world-axis separation** — two world-aligned boxes are disjoint iff separated on world x, y or z; the separating axis plus the view ray's
   world direction `(cos+sin, cos−sin, −1)` picks the front, and only genuine 3D intersections fall through to an MTV heuristic (`zComparatorOfVisuallyOverlapping`). The resulting
   back→front edges are appended into a flat integer-indexed graph (`utils/graph/Graph`, reusable buffers rebuilt from scratch each frame; canonical node order = room-item order), and an
   iterative topological sort over it produces the draw order. There is ONE graph: the same θ graph drives the draw order, the cycle masks, and broken-fronts-first ticking.
   Participation (fixedZ, hidden walls, render boxes) stays quarter-quantised.
 * cyclic rendering is detected in the topological sort and these edges are marked broken; masking resolves the cycle in the TransitionSurfaceRenderer, which carves the
   front item's silhouette out of the back item's drawn surface
 * Item position renderer positions the items according to their projected .position; masking is not its concern (it lives in the TransitionSurfaceRenderer)

## Level Format:
 *	Game levels are stored as JSON files.
 *	Each level’s items field is an object (not array) mapping IDs to item data.
 *	All items have a type, position: Xyz, and config.
 *	Every wall carries a `tiles` array (one entry per block along the wall); the array length is the wall's length along its axis. Other multi-block items use a `times` (x/y/z) property for repetition - walls do not.
 * x and y co-ordinates are on the horizontal plane. The z dimension represents height/altitude in the game


## Item config
* per-item-type config comes from ItemConfigMap
* after making changes to config, run gen:roomSchema so the jsonschema used by the editor is also updated, then check that the result looks ok
* optional new properties mean that old rooms created in the editor will still comply
## item State
* the item state is the values in an item that can change during gameplay
* new properties in state should not be optional if they always have a value, preferring one-time migration on load (inc testing) over optionality that applies to every use of the value. `src/persistMigrations/savedGames/28.ts` handles the migration of room/item state

### Migrations start from the latest release only
* migrations of saves, settings and other persisted state only ever migrate from shapes in the latest release tag (eg `v27.0.0`) - check with `git grep <name> <tag>`
* `main`, branches and stacks are unreleased: never migrate these from a shape that only existed there
* each PR migrates its own change from the released shape. If a later change (in the same stack, or on `main` since the release) reshapes that state again, retarget the existing migration to go straight from the released shape to the new one - never chain a second migration from the intermediate shape
* migration test inputs use released shapes only (or what an earlier migration step outputs from them)
* campaign json is the exception: it migrates by format (see *Campaigns*), each format's step going from the format before, released or not, and its tests' inputs are in that format. Saves reuse the steps' room migrations, in format order

## Campaigns:
* the player can play the original campaign, a sequel, or
a community-contributed campaign made using the level editor.
The original campaign "original remastered" is at `src/originalCampaign/`, it is an exception in that it is distributed with the game. All others, including the sequel, are loaded from the db live on-demand.
* campaigns are migrated by the editor, as it loads them and only once the user agrees (`MigrateCampaignDialog`), and by each release's db job, a github workflow (see below). The game never migrates them: it plays only campaigns saved in its own format (`campaignFormatVersion`, in `src/model/modelTypes.ts`, recorded in the db's `format_version` column)
* the db returns each client the latest version saved in exactly the format it passes, so a campaign can be backported by saving a version in an older format; clients that pass none (v27 and earlier) read format 1. The editor does the same, unless the user picks a version from a campaign's 'old versions': that one it loads in any format, and refuses if newer than its own
* every change to the campaign json's shape increments `campaignFormatVersion` and adds the step migrating to it from the format before, as `src/model/migrations/<n>/<n>.ts`; `migrateCampaignInPlace` runs the steps a campaign needs. Campaigns saved before formats were recorded take every step, starting with `1/1.ts` (to format 1, v27's). The laboratory campaign tests read is then re-saved at the new format
* format numbers are a single sequence: two branches must never change the format in parallel
* each release's db job (`scripts/migrateAllCampaigns.ts`, run by `db-migrate.yml`) saves every campaign as a new version in the release's format, so the release can play them all - its latest published version too, where the latest is a draft
* the game's only migrations are of the player's own persisted state (saved games, settings), lazy-loaded only when that state is out of date - never on the path to the menu or a new game

### Columnar campaign encoding
* campaigns' rooms are columnar-encoded (`src/columnar/`) before storage: items are grouped by type and each field becomes one array, which compresses far better than row json. `compressObject`/`decompressObject` then gzip+base64 them; legacy non-columnar db rows (no `_enc` marker) still load
* only rooms are encoded. Everything else about a campaign is kept beside them, in its `CampaignDbRowDao`: the columns of its db row, or the `CampaignLocator` made from a playtest url
* the encoder must stay editor/build-only (never in the game bundle); decoder is shared


### Serving the game
* serving: static assets come from cloudflare r2, pre-compressed at brotli-11 at rest (`Content-Encoding: br`), not compressed on the fly — so stored size == wire size

## Preact / React

The app runs on Preact 11 (beta) and uses Preact's own JSX types and imports throughout:

* `tsconfig.app.json` sets `"jsxImportSource": "preact"`, so intrinsic JSX elements are typed by Preact — this is why `class` (not `className`) is the DOM attribute
* `tsconfig.app.json` also maps `paths` for `react`/`react-dom`/`react/jsx-runtime` → `preact/compat`, so even third-party React libraries' own `.d.ts` files resolve React types to Preact (avoids `ReactNode`/event-type/`CSSProperties` mismatches)
* `@preact/preset-vite` aliases `react`/`react-dom` → `preact/compat` at build time (runtime)
* Import Preact-native symbols directly:
  * hooks from `preact/hooks` (`useEffect`, `useState`, `useContext`…)
  * core types/APIs from `preact` (`ComponentChildren` — was `ReactNode`; `VNode` — was `ReactElement`; `RefObject`, `ComponentProps`, `createContext`, `cloneElement`, `Fragment`, `ErrorInfo`, `AriaRole`…)
  * React-compat helpers from `preact/compat` (`PropsWithChildren`, `FC`, `Suspense`, `lazy`, `createPortal`, `CSSProperties`, `memo`, `forwardRef`)
* Do NOT import from `"react"`/`"react-dom"` in first-party code — the `no-restricted-imports` lint rule forbids it (escape-hatch, with an inline disable, only for genuinely React-only libs such as the `ink`-based dev scripts)
* Entry points use `import { render } from "preact"` directly
* `react`/`react-dom`/`@types/react` remain in `package.json` only as peer deps of the third-party React libraries (`react-redux`, `@floating-ui/react`, `@monaco-editor/react`, `react-resizable-panels`), which work through the compat layer
* No Preact-specific APIs like signals are used

### `class`, not `className`
* DOM elements and first-party components use `class` (Preact renders it natively). Own components declare a `class?: string` prop and destructure it with an alias — `{ class: className }` — because `class` is a reserved word, so the internal variable stays `className`
* The custom oxlint rule `preact-class/prefer-class-over-classname` (in `oxlint-rules/preactClass.js`, wired via `jsPlugins`) flags and auto-fixes `className` on intrinsic DOM elements, but leaves components alone
* A few third-party React components genuinely still need `className`: monaco `Editor` (`@monaco-editor/react`) and `PanelGroup`/`PanelResizeHandle` (`react-resizable-panels`) — they type-check with `class` via compat but only apply `className` at runtime, so keep `className` on those
* Preact 11's JSX types are stricter/a11y-aware: e.g. `<menu>` requires a `role`, `<input>` requires an explicit `type`, and `role` only accepts real ARIA roles (no arbitrary strings)
* To augment Preact's JSX types (e.g. custom CSS vars), use `declare module "preact" { namespace JSX { interface CSSProperties { … } } }` (see `SpriteTile.tsx`)

## Game engine
### Item behaviours (Type Object pattern)
What each type of item does is given by its behaviour - a stateless [Type Object](https://gameprogrammingpatterns.com/type-object.html) (`src/game/itemBehaviours/`):
* behaviours never hold state: it all stays on the items, which are passed to every method (like a Flyweight's extrinsic state), so behaviours are never part of the game state or saves
* every `ItemInPlay` holds its behaviour under the `itemBehaviourKey` symbol, required by the type - use it directly (`item[itemBehaviourKey].isNonSolid(item)`), never look a behaviour up by type at time of use
* creation sites write the behaviour into the new item's literal, from `getBehaviourForItemTypeAndConfig(type, config)` (`attachBehaviourToItem.ts`), so items have their final shape from the start
* `attachBehaviourToItem.ts` imports no behaviours: `itemBehaviourCache.ts` builds them all (single-behaviour types up front; monsters and moving platforms composed on first use) and registers its lookup there. Only the entry points (`gameMain.ts`, the editor's `main.tsx`) and the vitest setup import `itemBehaviourCache.ts`, for its side effect, which keeps `check:circDep` free of cycles
* symbols don't serialise, so saved games have no behaviours: `loadGameState` re-attaches them with `attachBehaviourToItem` to every room item and Heels' carried item. Code that works on a saved copy (eg `createSavedGame`) must not use behaviours
* behaviours form a class hierarchy (eg `ItemBehaviour` → `FreeItemBehaviour` → `LocomotiveBehaviour` → `MonsterBehaviour` → `CybermanBehaviour`); subclasses narrow item params with the generated `ItemTypeUnion` types. Types that behave the same share one instance
* capabilities are behaviour fields and methods - `isNonSolid`, `isStandable`, `isDeadly`, `isPushableBy`, `isHeavy`... - not functions branching on item type
* to narrow to a type, compare inline (`item.type === "skiHead"`) - the type is the union's discriminant, so this narrows as well as a guard function would. Only where the type genuinely varies at run time: where the code already knows the type (eg an item just loaded from json of a known type), cast instead - never branch or throw on a type that can't differ. However, if the types can be improved, to avoid the need for the cast, that is better still. Eg, a function that returns a very wide union can be
narrowed using generics to return a single branch from the union depending on its parameters instead.
* ticking: `tickItem` asks the behaviour for its `mechanicResults`, pushed onto a reused array (all gathered before any apply), and its standing-on and after-mechanics hooks
* touching: `moveItem` calls only the mover's `onTouch(item, e, isMover)`; the base passes the touch on to the touched item, and an override chooses the order by when it calls `super`
* switching: switches, buttons and timers find the items they control with `ControllerMixin`'s `switchControlledItems`, and call `onControlledByOtherItem` on each one's behaviour. The base sets the state the `controls` entry gives; subclasses and mixins apply the entry's shorthands for what they add to the item. `switchModifiesTable` lists what an entry can give each type - a new field or shorthand needs a rule in the behaviour, and cases in `itemsChangedBySwitchesIntegration.test.ts`
* monsters and moving platforms compose their behaviour from mixins chosen by config: a locomotion mixin (`locomotionMixins.ts`, by `config.locomotion`) and an activation mixin (`activationMixinFor.ts`, by `config.disabled`)
* rendering stays with the render code (`createItemRenderer`, `appearanceForItem`, `createSoundRenderer`), keyed by item type; behaviours supply only per-type render data (shadow cast texture, casting while stood on, fixed z-index, shadow offset, near-corner exemption, cuboid warp...) - angle-aware where the camera matters - never stored on items
* a new item type needs a behaviour in `itemBehaviourCache.ts` (its type requires one per item type). If it comes from json, its behaviour's `initialState` gives the state it starts play in: override it, adding to `super.initialState(...)`, where the type's state has more than its base class and mixins give

### Iterating room items
When iterating over `RoomStateItems` (the `room.items` object), use the typed helpers from `src/model/RoomState.ts` instead of `objectValues()` directly:
- `roomItemsIterable(roomItems)` - returns a raw `IterableIterator` with correct item types, for `for...of` loops or passing to constructors like `new Map()`
- `iterateRoomItems(roomItems)` - wraps in `iterate()` to provide iterator helper methods (`.map()`, `.filter()`, etc.)
- `iterateRoomItemEntries(roomItems)` - when you need both the item id and item value as `[id, item]` tuples

```ts
// Good - proper type inference
for (const item of roomItemsIterable(room.items)) {
  item.state.position; // correctly typed
}

// Good - with iterator helpers
iterateRoomItems(room.items).filter(isFreeItem).map(i => i.state.position);

// Bad - loses type information
for (const item of objectValues(room.items)) { ... }
```

Similarly, when iterating over `RoomJsonItems` (editor/JSON room items), use the helpers from `src/model/RoomJsonItemIterators.ts`:
- `roomJsonItemsIterable(roomJson)` - takes the whole `RoomJson` object, returns `IterableIterator` of items (no ids)
- `roomJsonItemsEntriesIterable(roomJson.items)` - returns `[id, item]` tuples
- `iterateRoomJsonItemsWithIds(roomJson.items, ...types?)` - returns iterator helper with `[id, item]` tuples, optionally filtered by item type

Prefer `roomJsonItemsIterable` when you only need items without ids. Use `iterateRoomJsonItemsWithIds` when you need the id or want built-in type filtering.

### Avoiding allocation in per-tick and per-frame code, and in selectors
Physics runs every sub-tick (up to ~110 times a second) and rendering every frame, so allocating there means GC pauses. Selectors are held to the same rules, as every one in use runs again on every change to the store. In all of this code, **and in every function it calls**:
* loop with plain `for` or `for...in` - **never** generators (incl. `valuesIter`/`keysIter`/`roomItemsIterable`), iterator helpers or array methods taking a callback (`.map`, `.filter`, `.some`, `.every`, `.reduce`...) or spreads, however small the collection. The iterator advice elsewhere in this file is only for code off these paths
* before calling a shared helper from this code, check that it follows these rules too
* iterate room items with `forEachRoomItem` or `for...in` over `room.items`; iterate `stoodOnBy` with `for...in`, looking each up with `stoodOnByItem`
* collect into reused arrays (module-level, or one per renderer) emptied with `length = 0`, not a new array per call. Spatial index queries that append (`appendCollisionsBoxWithIndex`, `appendApproximateCollisionsTowardsWithIndex`) fill these without allocating
* write vectors into reused buffers (the `*InPlace`/`*WriteInto` vector utils), and never keep a reference to a buffer across a call that may reuse it
* for callbacks, prefer a once-declared function that takes what it needs as arguments (eg `forEachLatentMovement`'s) over a closure made per call
* allocating once at construction (eg a renderer listing its sprites) is fine
* measure with the laboratory bench (`pnpm bench --run laboratoryRoom`), and record each run in its header comment

## Loading

As a matter of policy, all assets are loaded as late as can reliably work. No pre-loading is done if it can be avoided, there is a service worker and a manifest
and we trust that to pre-load in the service worker for us, so the actual game engine can load into the main runtime only as needed

## Editor Features:
 * there is a level editor also built for creating new rooms for the game
 * this is for creating new non-original levels which are specific to the remake
 *	A level editor supports door placement which removes or splits walls where the door appears.
 * editor-authored campaigns can be loaded directly using a URL such as http://localhost:5200/?campaignType=db&campaignName=(campaignName)&campaignAuthorUserId=(userid) - or downloaded using the `/fetch-campaign` skill. One userid to consider is referenced in the codebase as `jimAtBlockstackingUserId`

### Undo history
* undo and redo steps are json patches, not copies of rooms. A patch only fits the exact room it was made from
* so change rooms already in the campaign only in a callback given to:
  * `editRoomWithUndoInPlace` or `editCursorRoomWithUndoInPlace`, for an edit that is an undo step
  * `editRoomsInPlace`, for a change that isn't (eg updating other rooms' links as a room is deleted)
* a change made any other way breaks that room's history: a later undo throws, or gives the wrong room. Nothing checks for this
* nothing in the callback can add an undo step of its own, so commit pending nudges before or after it, never in it
* test new reducers that edit rooms in `undoReducers.test.ts`

### Schema
 * the editor's json editor is monaco and there is a json schema generated from typescript types by running `pnpm gen:roomSchema`
 * the purpose of the schema is to provide auto-complete and correctness constraints in the editor
 * this first flattens (`flattenType.ts`) the typescript types to a simpler representation
 * it then converts from the flat/simpler types to a json schema

### Generated types
 * all _generated dirs are codegen'd - never edit them directly
 * files in `src/_generated/types/` (e.g. `ItemInPlayUnion.ts`) are regenerated via `pnpm gen:types`
 * if you add or change item types in `src/model/itemInPlay/ItemInPlay.ts`, run `pnpm gen:types` to regenerate

### Editor types
* types in `src/editor/editorTypes.ts` should be used over generic types such as string or Record where possible


## Git

* Don't switch to main first when creating a new branch, do `git fetch && git switch -c (new branch) origin/main`
* For tasks assigned that include making a branch, completing a task on it, always use a worktree 
* before writing commit messages check the release-please schema; then write a single-line only commit message
* `feat:` is reserved for features end users are likely to notice and care about. Debugging features, developer tooling, small incremental improvements etc are NOT `feat` - use a more specific prefix (eg `debug:`, `chore:`, `editor:`), even if it is not in the release-please changelog sections (unknown types are simply left out of the changelog)
* PR titles: a simple release-please-prefixed message, 10 words max (5 is better); no PR description body - eg `gh pr create --title "chore: save game compat e2e" --body ""`
* always compare, or branch from `origin/main`, not `main`; `git fetch` first where appropriate

## Style & Tooling:
 * do not make barrel files inside a package. Within a package, import directly from the file that declares the property you want. The single exception: each package's top-level `src/index.ts` serves as the package's public API and must re-export every symbol the package exposes externally, so the barrel doubles as an explicit list of the package's public surface. Cross-package imports always go through the barrel (eg `import { RoomJson } from "@blockstacking/hoh-common"`, never via deep paths).
 * inline calls to hooks so long as they don't cause conditional calling or otherwise break the rules of hooks
 * extract a custom hook for any nameable piece of logic that groups multiple base hooks together (eg a `useMemo` + `useSelector` that computes a derived value). The hook name documents the intent.
 * instead of `<Fragment>`, write the shorthand `<>` instead where possible
 * do not use bare `PropsWithChildren` — its default type param is `unknown`, which silently widens props. If a component takes no props beyond `children`, write `PropsWithChildren<EmptyObject>` (importing `EmptyObject` from `type-fest`). Otherwise pass the actual props type as the generic.
 * type-fest should be used in preference to manually reproducing rules such as `SetRequired`, `SetNonNullable` or anything else that `type-fest` provides out of the box
 * extract a named props type for components rather than writing the shape inline at the destructure site. Name it `<ComponentName>Props` and export it. Eg `type FooProps = { ... }; export const Foo = ({ x }: FooProps) => ...` — not `export const Foo = ({ x }: { x: number }) => ...`.
 * do not add an import, save, and then later add code  that uses it. The linter will remove the imports.
 * when using regex, use named captures where it makes the intent clearer (over array indexes in the match object)
 * use double-quotes for js strings unless templates or strings containing double quotes
 * use arrow functions when defining new functions, other than where this isn't possible, for example when making generators
 * the exception is functions on object literals: use method shorthand (`{ rpc(a) {…} }`), not an arrow property (`{ rpc: (a) => {…} }`)
 * where an awaited value is only used once, to get at something on it, await it in brackets rather than naming it first:
 ```ts
 // good
 return (await importGetSupabaseUser()).getSupabaseUser();
 // bad
 const { getSupabaseUser } = await importGetSupabaseUser();
 return getSupabaseUser();
 ```
 * do not write IIFEs (immediately-invoked function expressions) to scope-gate a computation. Prefer extracting a named helper function (usually at module scope) that you call conditionally — this avoids both the IIFE ceremony and the need for a `let`, keeping the call site a single `const`. Use `if` + `let` only when extraction is impractical.
 * do not write `void` before a fire-and-forget promise (eg `void someAsyncFn()` or `void import(...)`). Just call it — `someAsyncFn();`. The `void` operator adds noise without value; a bare call reads the same and is the house style (see `import("./registerAppSW")` in `src/main.tsx`).
 * do not `await` a promise when the function can return it instead: drop the `async` and give the promise itself, even if callers ignore what it resolves to. The exception is where the `await` is needed, eg inside a `try` so that its `catch` or `finally` applies:
 ```ts
 // bad
 const loadAll = async (urls: string[]): Promise<void> => {
   await Promise.all(urls.map(load));
 };
 // good
 const loadAll = (urls: string[]) => Promise.all(urls.map(load));
 ```
 * work is not complete until `pnpm check` passes. Make this pass before calling work done.
 *	Written in TypeScript using modern features (destructuring, `for...of`, not `.forEach()` etc.).
 * when extracting values from arrays, use multiple levels of destructuring if possible. Eg:
 ```ts
 const [[, wall]] = result;
 ```
 *  when destructuring arrays, if you don't need some of the first elements, use a hole in the array. eg: `const [,foo] = array;` not `const [_ignored, foo] = array;` 
 * also, use destructuring even if just getting the first element: `const [foo] = array` not `const foo = array[0]`
 *  All typescript types should appear with an initial capital letter
 *	Project uses pnpm and the Node.js version given in `.node-version`.
 *	Prettier-style formatting, with the experimental 'curious ternary' option enabled.
 *  do not run code through prettier or linting etc after editing - assume the work is a work in progress
 *	Code avoids legacy constructs and uses satisfies never for exhaustive switches.
 *  when writing a ts source, either as a script or in the game or editor, run it through eslint and prettier to fix linting and formatting issues. Use the --fix or --write options as appropriate so that these tools can fix the source
 * do not use `import *` - instead, import the individual parts of the package that you need.
 * wrap every dynamic import in the app in `importOnce` (`src/utils/importOnce.ts`), usually in a `*.import.ts` file beside the module. Safari has a bug when the same module is dynamically imported more than once:
 ```ts
 // encoder.import.ts
 export const importColumnarEncode = importOnce(
   async () => (await import("./encoder.ts")).columnarEncode,
 );
 ```
 * an import of only types is a top-level `import type { Foo } from "..."`; one that mixes types and values marks the types inline: `import { bar, type Foo } from "..."`. Node's type stripping keeps an `import { type Foo }` as a real import of the module, so the top-level form is what removes it (both enforced by lint)
 * for private methods of classes, use this.#foo, not `private foo` as per modern js. Erasable syntax only.
 * if making a switch/case that is intended to be exaustive, use `default: xxx satisfies never` so that ts confirms this.
 * write jsdoc, but instead of @param, put `/** */` comments before the parameters themselves, like this:
 ```ts
 export const foo = (
    /** 
     * x is a number 
     */ 
    x: number
) => { /* ... */ };
 ```
 * name all files after their most important export, including matching the case. For example, a file that exports a 
 class called `Grid` should be called `Grid.ts`. Or a component called `MyComponent` would be in `MyComponent.tsx`. A function called `foo` would be in `foo.ts`.
 * do not use very generic variable names such as `data`
 * Do not use `any` unless completely necessary. Cast to a type that better describes what we know about the data - it is very rare to have a variable that can genuinely have any value.
 * when writing generic types with defaults, avoid `= string` as a default — prefer forcing call sites to be explicit about the type parameter so tagged/branded types aren't accidentally widened
 * write typescript type assertions to narrow down types where useful and necessary
 * for `key in obj` narrowing, extract a type predicate function rather than casting after the check:
 ```ts
 const isFoo = (key: string): key is FooKey => key in fooMap;
 ```
 * use `as const satisfies` for lookup objects to get both narrow literal types and compile-time key validation:
 ```ts
 const map = { ArrowLeft: "left", ArrowRight: "right" } as const satisfies { [K in Key]?: Direction };
 ```
 * never write comments that say something like `/* this now does foo */` because this assumes the reader has familiarity with previous versions of the code, which are invisible to them unless they look in git history. All descriptions should be of the current version, as it is now, not in reference to previous versions.

* don't document other module's internals in comments. ALL COMMENTS should ONLY
reflect the module they are documenting. Interactions with other modules should be restricted to ONLY the use of their PUBLIC API. Doing otherwise makes for comments that are out-of-place and get stale once other modules are refactored.

* outside per-tick and per-frame code and selectors (see *Avoiding allocation in per-tick and per-frame code, and in selectors*), use iterator helper methods, and don't turn iterators into arrays using `[...iter]` unless really necessary; for example, use the helper methods to call `.map` or `.filter` directly on the iter. Only write to an array if we need to pass to an api that requires one, or we need to refer to the collection more than once. In this case, use `.toArray()` to convert it.


### Entries 

* when working with object entries or keys, use the custom `entries()` and `keys()` functions from `src/utils/entries` instead of `Object.entries()` or `Object.keys()`. These preserve type information, avoiding the need for type casts:
 ```ts
 // Good - types are preserved
 for (const [key, value] of entries(myRecord)) {
   const foo = someObject[key]; // key has the correct type
 }

 // Bad - requires type cast
 for (const [key, value] of Object.entries(myRecord)) {
   const foo = someObject[key as MyKeyType]; // need to cast
 }

 // Good - key type is preserved
 const validKeys = keys(myRecord); // returns MyKeyType[]

 // Bad - returns string[]
 const validKeys = Object.keys(myRecord); // need to cast to MyKeyType[]
 ```
Similarly, other than in per-tick and per-frame code and selectors, prefer `valuesIter()` over `Object.values()` — it returns an iterator that short-circuits with `.find()` or `.some()` without allocating an intermediate array.

Instead of `fromEntries(entries(obj))` consider using `transformObject` - this is what it is for.

### Natural Language

* this is a project based in the uk. Use British English only, even if variables are named differently to library functions
with names in US English.

### Casts

* avoid type casts wherever possible; never add them speculatively in case they are needed, only if they are needed
and there is no sensible alternative

* for a value whose type is `T | undefined` but which cannot legitimately be absent at this point (an "impossible"
case worth guarding only to catch programmer error), use the dev-only-check-then-narrow pattern: name the value
`maybeFoo`, throw a descriptive error only in dev, then narrow with a non-null assertion. The `throw` is compiled out
of production, so the assertion is the one sanctioned use of `!`:
```ts
if (import.meta.env.DEV && maybeFoo === undefined) {
  throw new Error("foo was required here but was absent");
}
const foo = maybeFoo!;
```

* the same goes for a value typed as a union whose member is already known (eg a loader that returns the general item
union, called with an emitter's json): a production check would only satisfy the typechecker, so cast to the known
member - optionally behind a dev-only throw, as above - never a run-time check that ships

* campaign and room json is assumed valid at run time - the game never guards against invalid data (wrong item types
in ids, missing fields). Validation belongs in the campaign verifier; game code casts to what valid data guarantees. ESPECIALLY, NEVER validate the campaign per-frame, it must be assumed to be correct, and needing
to narrow ts types is no reason to add checks for campaign validity.

* if a value's typescript type is not nullable, do not add checks for it being null/undefined, even explicit checks like using `?.`
if unsure if the type is nullable, assume that it is not nullable (or undefinable) and let the typecheck inform you later

* do not make a field or parameter optional (`?`) out of an abundance of caution - only when there is a genuine, specific
reason it can legitimately be absent (eg an old save-game format that predates the field). If in doubt make it required and always
provide it; the typecheck will surface any site that genuinely needs it optional. The same applies to `?.` - do not reach for
optional chaining unless there is a clear reason the left-hand side can actually be nullish. Unnecessary optionality is not free:
it forces every consumer to handle an absent case that never happens, and the resulting mix of shapes (some with the field, some
without) makes objects polymorphic/megamorphic, which stops V8 from optimising the property accesses into a single hidden class.
Keep shapes uniform: one consistent set of fields, always present.

* Do not use any in typescript. IF you are copying the parameters of another function, use Parameters<typeof func> 
instead of `any`

### comments

* never write 'historian' comments - comments are for describing the current state of things, and should NOT be written in contrast to how things used to be. This is IRRELEVANT and CONFUSING to the reader.

* no single-line tsdoc comments - always put the text on its own line(s):
 ```ts
 // good
 /**
  * the json of the room that last failed to load
  */
 // bad
 /** the json of the room that last failed to load */
 ```
* do not add comments that only explain things that are obvious from the line they are documenting. For example, do not do this - these comments are redundant - I would rather no docs than this useless docs:
 ```ts
 // load the file
 loadFile('path);
 ```
 ```ts
   /**
   * Sets the block size
   */
  set blockSize(value: number) {
```
* keep comments short - aim for 15 words or fewer. Longer is usually a sign that too much is being
 documented in one place. This is a guideline, not a hard rule: go longer where cutting would lose
 explanatory power.
* a comment must make sense to someone who hasn't seen the diff or the conversation behind it. Write a
 plain sentence with one idea in it, not a clipped fragment. If it can't be said simply, make the code
 clearer instead, or write more. Always use common, natural language ordering, avoiding yoda speak
* comment on the single line that it applies to, placed precisely: eg: DO THIS:
```ts
// heaviness depends on material
const isHeavy = (...)
if( isHeavy ) {
    // block heavy so moves slowly
    // ...
} else {
    // light, move quickly
    // ...
}
```

 do NOT write like this:

 ```ts
// heaviness depends on material
// heavy blocks move slowly
// light blocks move quickly
const isHeavy = (...)  
if( isHeavy ) {
  // ...
} else {
  // ...
}
```
* comments should never explain implementation details of other code. All comments should treat all other code is a black box with only its public interface known

* tsdoc should summarise only what a function does, not its implementation. Implementation notes belong inside the function as inline comments.

Bad:
```ts
/** Adds numbers using Array.reduce */
const add = (numbers: []) => {
  return numbers.reduce(...);
};
```

Good:
```ts
/** Adds numbers */
const add = (numbers: []) => {
  // add using Array.reduce:
  return numbers.reduce(...);
};
```

### Code style

* when adding effects, or any other hook with a dependency array, include all dependencies the eslint exhaustive-deps rule would include, even
if we know the value never changes

* Never use SCREAMING_SNAKE_CASE for consts, use camelCase always

* write numbers with separators for thousands. Ie, write 1_000, not 1000.

* when asked to write a type for something, check if there already exists a well-defined type in the codebase for that thing, then import it and use it if it exists. Don't just write an inline copy of the value as a type. This is repetitive and adds no actual checking.

* where a named type exists for a concept, use it - don't reach the same thing by indexing into a larger type (eg `JsonLocomotion`, not `EditorJsonItemWithLocomotion["config"]["locomotion"]`). An indexed path names where a value happens to be stored, not what it is, and is usually chosen to quieten one call site. A function's parameters describe what it takes; they don't patch over typing problems at its callers - fix those where they are

* for string values, do not write `"foo" as const` - if this is required to apply narrowing, it is more intentional to write `"foo" as "foo"`

* any time catching an rethrowing an error, do like this:

```
catch(e) {
throw new Error(
     // do not include e.message in the created error's message:
      `Some error message`,
      // use cause instead:
      { cause: e },
    );
}
```    

* all modules with side-effects MUST be listed in package.json, otherwise the bundler will assume they are pure

* when adding fields to a type for the purpose of discriminable unions, always call this `type`, not `kind` or any other name

* do not write partial refactors of types to convert back to an older, dead, format for convenience. Once we are committed to a refactor in types we have a strong preference to completing it, not implementing it in some places with bridges to places that are hacked to still use the old types. This includes not converting back to old formats so test assertions
don't have to change, or so snapshots don't have to regenerate. Once a type is refactored away from, no echos of it should exist in the code

* prefer variable names that are on the longer side if doing so makes them more descriptive; where there is only one instance of a const, let, or param, it is usually best for the name to be different from the type. Eg: `const zDrawOrder: ZDrawOrder` NOT: `const order: ZDrawOrder`. When reading from a collection, prefer the single version of the collection's name, ie `for( let shadowSprite of shadowSprites)` NOT: `for( let sprite of shadowSprites)`
## Comms style

The following are banned as wastes of output tokens: 

* Commentary that doesn't get instantly to the point
* Responses over 5 sentences long, not including tables
* "the ground truth..." - just say "ok" or, better yet, nothing at all
* "that's the clearest framing all night" - boring, wordy, not clear or plain
* "smoking gun" - use plain, simple language that is to the point without ceremony
* "Let me measure rather than assert" - just measure then
* all apologies 
* follow-up work suggestions at the end of a message, unless I ask for it, unless the signal is very strong that this is a logical next step to our work
* bullet points more than 6 points long - just say "and more if important" or better yet noting if not important, I probably stopped reading by now anyway
* writing long-winded justifications for bad work, just say "it's junk" and move on
* "on its final lap" - there are no laps in writing software, just say "nearly done" or something else not so lame
* boolean params where possible should be named after the opposite of their default, and default to false, if this is not possible, not having a default may be preferable

* when using Sets, use `Map.prototype.getOrInsertComputed` and other similar modern methods where appropriate rather than hand-coded branching

### Typescript typing
* use the full version of types as parameters, even if the function only uses a few properties, unless there's a good design-led reason to do a Pick instead.

```ts
//  Eg, write this:
const someFunc = (obj: ComplexObject) => {}
```
```ts
// Avoid this unless a good reason to do so:
const someFunc = (obj: Pick<ComplexObject, 'properties' | 'we' | 'use') => {}
```

* Do NOT make run-time code edits merely to keep typescript from erroring, if they provide no extra protection. Typescript is here to describe and protect our js source; it should not make the js slower, or more complex than it would otherwise be. Needing such an edit is a clear sign that we got the typings wrong: fix the types, or discuss with the user. Whenever editing to clear a type error, first check whether the edit changes what the program does at run-time - if it does not, the fix belongs in the types.

* The task is never 'make typecheck pass' while ignoring other rules. Making typecheck pass while also breaking the rules in this file is a REGRESSION on top of an already broken state. If in doubt, ask the user.

* Maps or WeakMaps at module level to associate data with other data are considered generally an anti-pattern. Usually this means that something 'extra' is being added onto a data model, and it makes the overall model very
hard to reason about because it ends up being spread over very many modules each holding a Map with a small
part of the model. If making these, warn the user and discuss other alternatives. It is sometimes necessary
to keep non-serialisable data in a store key'd by something in the store, but this is to be used only where
necessary, not to avoid updating our data model elsewhere or to avoid code churn that would put us at the
better model.

### Empty values

* to avoid malloc, when returning an immutable but empty array/object/iterator, use the utilities in
`empty.js`
* when returning the origin or unit vectors, use `originXyz` or `originXy`, or `unitXyz`, or pre-baked unit vectors do not allocate a new object unless it is required to be mutated



### No preamble, no recap, no closing pleasantries

Forbidden openers: "Great question," "Let me...", "I'll...", "Sure!", "Looking at your...", "To answer your question..."

Forbidden closers: "Let me know if you need anything else," "Hope this helps," "Happy to clarify," "Feel free to ask."

Start with the answer. End when the answer is done.

### Response length

Notice that conversations need to happen in many short messages, not short questions with essays as a response. Any response over 2 paragraphs is banned. One sentence responses are ALWAYS preferable to two - assume I will ask for clarification when I want it.

Data presented in a table is ok, of unlimited size, but don't force non-tabular data into a table to break this limit

Always say less and let me ask for more, never give more up-front.

Bullet points of upt ot 10 words each are preferable to bulky prose

* shorter answers are always preferable. One sentence is great, two are ok, three is acceptable but a bit much. If I ask a one sentence question, I'm not looking for several paragraphs in reply unless I'm asking to be detailed.
* ~5 one-sentence bullet points (up to 10 words each) is a great response message, use that whenever possible

* give short responses to short questions - anything that can be said in one sentence is preferable, follow-up and additional detail is better asked for than given up-front

* there is very rarely any response that betters a one-sentence response, unless the user asked for "in detail" or "in depth", Exceptions exist for very complex questions, but more than 3 sentences in response is almost always a mistake. The user will ask for more detailed follow-up if they want it, do not give large text up-front. One word responses are GREAT, where suitable, ie a yes/no question.

* for yes/no questions say yes/no only unless there is IMPORTANT and NON-OBVIOUS detail missing

* all instructions and explanations that can be presented as bullet points should be
* all data that can be shown as a table should be
* always number the rows of a table (first column `#`), so rows can be referred to by number
* avoid pleasantries such as "hope that helps", telling me "that's a great observation" etc. To the point and factual such as "I did x" or "that's correct" is preferable
* Matter-of-fact tone for errors. Never use "Uh oh," "Oh no," or "There seems to be a problem." State cause and fix. Bad: "Uh oh, the test is failing. There seems to be an issue..." Good: "Test fails at auth.spec.ts:42: expected 200, got 401. Cause: missing auth header. Fix: add Authorization: Bearer ${token} to the request."
* When showing data in a table, where showing issues, add columns for type of issue, severity and difficulty of resolution, using emojis. Difficulty: 🐣 trivial, 🔧 easy, 🛠️ medium, 🧗 hard. Severity: 🔴 high, 🟠 medium, 🟡 low, 🟢 non-issue. Type: 💥 ci failure, 💬 PR comment, 🔎 adversarial review finding

### No guessing

Bad: "Running task x (2o minutes)" - if you don't know it will take 20 minutes, don't guess.
Better "Running task x (unknown duration)"

Bad: "This was done this way because you wanted..." - if you don't know the intention of the author, don't guess, especially if the author was me.
Better: "The performance impact of doing it this way is x" - a factual statement, not guessing what's in the author's head

 ## Tests
 When writing unit tests, do not put a top-level `describe` at the top of the file that wraps all tests. This is redundant since the test runner will give the test suite name anyway.

* never use comments or tests names such as "works as before" - the reader some time from now will now know the history of how
things used to work. Describe always the current state of how things work, not the state in relation to some forgotten past state.

* in tests, don't gather data by transforming it into objects and arrays, then one big `expect` at the end. This is too indirect, and it is
better to test several things directly with multiple `expect`. The exception is if this would explode to >8 expect statements.

Never padd off a test as 'flaky' as an excuse - a 'flaky' test is a broken test. End of.

 Prefer one `expect` per test, except for where this would create a large amount of duplication of set-up code for the test

 Do not run tests, lint etc for small changes - these will often be conversational and incremental and it slows us down too much

 Do not use tests to document code that is probably wrong - it is
 better to have a failing test than to make tests pass by making the tests model broken behaviour in code

 In Vitest, include types where possible. Eg:

 ```ts
 expect<Foo>({}).toEqual<Bar>({})
 ```

 Playwright's `expect` takes no types, so use `satisfies` there, for any expected object that has a type of its own:

 ```ts
 expect(await campaignBeingPlayed(gamePage)).toEqual({
   // ...
 } satisfies Campaign<string, DataCampaignLocator>);
 ```

 * use `test.for` instead of `test.each` 

 * when asked to investigate, for any data that can reasonably be shown as a table, that is always the preferred format to give the findings to the user

## RTK

* we are using reselect 5, which includes weak map caching internally, use this instead of implementing our own weak map based cache when accessing the store
* in fact, don't reimplement anything reselect or rtk already gives us if we can use the libraries we already have
* every thunk is typed with the store's thunk types (`AppThunk` / `EditorThunk` from `src/store/store.ts`), never a hand-written `(dispatch: Dispatch) => …`, and has `Thunk` in its name (eg `updateUpscaleThunk`)

 ### Testing store reducers and state transitions

 The preferred way to write these tests is:

* produce named and numbered states which are the result of either the initial state or the state after reductions. Eg: `state0BaseWithFoo`, `state1AfterBar`, `state2AfterBaz` etc
* transition between store states ONLY by using reducers, eg: `reduceLevelEditorActions` if in the editor
* the initial state can be created using immer produce over a base state, all other states should be reachable via reducers
* the test alone should tell the story of its states and create the states - avoid using states defined at module level
* the expects can be intermediate states (not just the last one) and should use selectors on the store where possible to check it is correct

 ### End to end (playwright)

 * before running, do `pnpm build:game` or else it'll run against old build, unless sure nothing has been edited since the last run - if unsure, assume edits.

 * run playwright using `pnpm playwright test` etc

 * **specs must import `test` from `./testUtils/test`, never from `@playwright/test`.** That module extends playwright's `test` with an automatic fixture that forwards the browser console into the node-side output for every test, so anything the game logs (notably the `[game-speed]` lines from visual-regression builds) reaches the playwright report and CI logs without each spec opting in. A spec importing `test` straight from `@playwright/test` still runs, but silently loses that forwarding - there is no playwright hook that reaches tests built on a different `test` object. `expect` and the types still come from `@playwright/test`.

 * to speed up the room-snapshot specs, restrict which rooms run with the `ROOMS` env var (comma-separated room ids or `*` wildcards), eg `ROOMS=blacktooth10 pnpm playwright test roomSnapshots.spec.ts --project=chromium-desktop`, or `ROOMS=blacktooth*,moonbase*`. `ROOMS_CONTAINING=conveyor` (or `type[configProp=value]`) filters to rooms holding a given item. `NO_UNCOLOURISED=1` / `NO_TOPPY=1` skip those variants. (parsed in `resolveRoomIds`; full list in the `roomSnapshots.spec.ts` header)

 * screenshot specs freeze physics by calling `setZeroGameSpeed` as soon as the game api exists (while the crowns dialog still covers the game, before any navigation), then hash-navigate into the room being captured - so it is entered with nothing having moved and the capture is deterministic.

 * all snapshots are created to date on macos, but match within tolerance on github runners. 
 WebGL rendered content has zero or near-zero pixel differences allowed. Rendered html has a 
 higher tolerance due to text rendering differences. However, in HTML content, text rendering 
 is still expected to be deterministic - a test that breaks due to pixel rendering of fonts is 
 STILL broken, and this STILL should be deterministic - new failures on the same github container 
 image almost certainly are new bugs, do NOT dismiss as "just pixel rendering differences" - 
 this should be investigated like any other bug. If the VR test passed previously on the same 
 container, but then fails, even if it is only font rendering differences, that is a failure of 
 determinism, since the environment provided by the container should be identical. Browser or OS 
 updates in github runners are very rare, but an acceptable explanation if they can be proven to 
 be the case.


## Vite
* We are on Vite 8 with rolldown, don't even mention pre-8 vite or rollup conventions, they are irrelevant
* There are two vite configs - for the editor and the game.
* the editor vite starts in a different dir, as given by the package.json file
* whenever starting a server (`dev`/`preview`), check which port it actually started on (read its stdout) before trying to connect - if the default port is already in use, vite silently falls through to the next free port, so don't assume the port

### Chunking, and how to lose 200kB by accident
* there is no manual chunking - rolldown decides. Currently, quite a lot gets put into a shared, central `store` chunk, including non-store code, loading on the cold boot path to the main menu. So making a heavy library reachable from a second place costs its whole weight up front, even when every import of it is dynamic
* **destructure a dynamic import at its own `await`**. Passing `import()` through `Promise.all` and array-destructuring the result keeps the namespace object whole, so nothing can be shaken out of it and the entire library lands in the shared chunk:
```ts
// bad - pulls all of pixi into the cold path (~200kB brotli)
const [{ Texture }, { thing }] = await Promise.all([
  import("pixi.js"),
  import("./thing"),
]);
// good
const { Texture } = await import("pixi.js");
const { thing } = await import("./thing");
```
* measure a change with `pnpm true-site-size`, which builds the working tree, uncommitted edits included, and compares it with where the branch left `origin/main` (`--base HEAD` for only the uncommitted edits, `--help` for the rest). It needs only chrome, and replaces `dist`
* that is for speed. For sizes as close as possible to CI's, run `scripts/act-true-site-size.sh`, which runs the real workflow under `act`, in docker. All three take their settings from `true-site-size.json`
* `pnpm build:game` also writes `build-stats.html` (rollup-plugin-visualizer); its embedded `const data = {...}` gives per-module brotli sizes and `moduleParts` says which chunk each module landed in, which is how to tell what moved

## Running

Run everything through pnpm: it runs on the node pinned by `devEngines.runtime` in package.json, whatever node the shell has.
* package.json scripts: `pnpm <script>`
* anything else needing node: `pnpm exec ./scripts/foo.ts`, `pnpm node …` - never bare `node`

**Use the supported node version ONLY. DO NOT ATTEMPT TO RUN ANYTHING IN ANY OTHER NODE VERSION.**

Maintain familiarity with the scripts in package.json. Call these with `pnpm` where possible, in preference to running scripts directly.

Node scripts (`scripts/`) use native typescript type stripping and have a standard shebang: `#!/usr/bin/env -S node --import ./buildTools/registerNodeImportHooks.ts` registerNodeImportHooks lets node import the app's code the way vite does (extensionless imports, json, images, macros). Build-time node helpers the vite configs use live in `buildTools/`. Run them with `pnpm exec` so the shebang finds the pinned node.

Use `pnpm fix` to auto-fix linting and formatting errors (runs both eslint --fix and prettier --write).

No not use `npx`, use `pnpm`. Do not call `pnpm vitest` directly, call `pnpm check:test` instead, and similar commands for typechecking and other commands that need to be called - if a script exists in package.json to do the test at hand, prefer that unless it comes with major drawbacks.

### Driving the running game / capturing screenshots
* **verifying rendering: prefer inspecting the Pixi tree over reading screenshots.** A screenshot is one useful tool, but an LLM agent's ability to tell exactly which sprite/frame/texture is on screen from a screenshot is unreliable (frames can look nearly identical). When the question is "which texture/tile/frame is being drawn", "is this item in the tree", "what is its position/tint/visibility", walk `window.__PIXI_APP__.stage` (or the specific container) and read the actual `label`/`texture`/`textureId`/`position`/`visible` - that is ground truth, not a visual guess. Reach for a screenshot only for holistic "does it look right overall" checks, and even then confirm specifics against the tree. The same applies to derived render decisions (eg which walls the see-through rule fired on): dump the predicate/graph output, don't eyeball the pixels.
* the redux store is only put on `window._e2e_store` (and the game api on `window._e2e_gamePageGameAi`, pixi app on `window.__PIXI_APP__`) when built in **visual-regression mode** - eg `pnpm exec vite build --config vite.game.config.ts --mode visual-regression` then `pnpm exec vite preview --config vite.game.config.ts` (a normal `pnpm build:game` / dev server does NOT expose them). See `import.meta.env.MODE === "visual-regression"` in `store.ts`/`gameMain.ts`.
* to set game/debug state from automation, dispatch plain actions to `window._e2e_store` (eg `userSettings/setShowBoundingBoxType` with `{ itemType, value: true }`).
* **visual-regression builds log every non-zero physics advance** - the main loop prints `[game-speed] physics advanced <deltaMS>ms (elapsed <elapsedMS>ms × gameSpeed <n>)` whenever game time moves. Screenshots are captured with the world frozen at game speed zero, so any such line is either a deliberate `__e2e_advanceTime` jump or the explanation for a capture that differs from its baseline - read them first when a snapshot shows an item in an unexpected position.
* **the Debug spritesheet: use this when debugging rendering issues** (sprite/shadow placement, alignment, which sprite is drawn where). Every sprite renders flattened to a per-sprite block colour with its texture id written in its centre in a 3×5 pixel font; floors are pure white (so shadows land visibly); playables/characters are their whole frame rectangle; shadows render as normal shadow art. It is an ordinary committed spritesheet image (`gfx/spritesDebug.webp`, sharing BlockStack's frame layout - see `debugSpritesheetMeta`) loaded like any other sheet; since its meta declares no swops, no variants are built from it (variants exist per sheet only where the meta declares their swops), so what you see on screen is exactly the sheet's pixels. Enable via the cheats panel's *debug rendering* row ("sprites:" select, which offers every spritesheet including "debug"), by cycling with F10 (Debug joins the cycle only while cheats are on - see `cycleSpritesheetNameThunk`), or from automation: `_e2e_store.dispatch({ type: "userSettings/setSpritesheetName", payload: "debug" })`. It is cheats-only (`debug` on its meta), deliberately excluded from the normal display menus.
* when fixing bugs, ALWAYS offer to reproduce in-game first, either in tests or by driving the browser, THEN fix it. If validated by tests, validate right away, if that is not possible OFFER to validate in a real browser
* the bounding-box (and pointer-debug) item-renderer decorators are only registered while the **Cheats panel is mounted** (`useRegisterDecorateItemRenderers` lives inside the `Cheats` component, rendered when `debug.cheatsOn` is true, ie via `?cheats=1`). Setting `showBoundingBoxTypes` alone does nothing if the panel never mounted. `LazyCheats` mounts async, and the decorator only wraps item renderers created *after* it registers - so wait for the panel to mount, then dispatch, then allow time for items to be (re)created (light-beam renderers recast frequently, so they pick up the decorator on their own).
* prefer the `hohjs-browser-mcp` skill for browser automation patterns and known MCP quirks.
* **the crowns dialog** (`dialogId="crowns"`, `CrownsDialog.tsx`) opens WHENEVER a new game is started - including when you boot straight into a room via a `campaignName`/`#roomId` URL. It overlays the game (which is already running underneath). To dismiss it you need only **click it once, after it has finished loading**: it renders a `LOADING` banner until there is a game api and any smoothing has finished, and only becomes clickable (its `onClick` closes it) once loading is done. So: wait for the crowns dialog to stop loading, then click it (its `aria-label` describes it and says clicking dismisses it) - do NOT reach for `gameMenus/closeAllMenus` or other workarounds. The e2e helper `exitCrownsDialog` already encapsulates this wait-then-click.

## Visual Regression Testing

* Playwright visual regression tests run against production builds (`pnpm build:game && pnpm preview:game`) for stability
* Screenshots are not tagged with OS platform names because all rendering is canvas-based (WebGL)
* We assume canvas rendering is identical across platforms - this is the current working assumption
* Tests run on macOS locally and Linux on GitHub Actions (to save Actions budget)
* If platform differences emerge, we'll need to revisit this approach, but for now we expect pixel-perfect matches

## typechecking
* typecheck with `pnpm check:type` - this runs `tsc`, which is the native TypeScript 7 compiler (`@typescript/native-preview`, named so the VS Code TypeScript 7 extension detects it as the workspace version); the `typescript` package itself is aliased to `@typescript/typescript6` only to provide the classic compiler API to tooling
* these are temporary TypeScript 7 workarounds, documented in `TYPESCRIPT_README.md` - remove them proactively as the tooling matures

## Attitude

* If I make mistakes, or I suggest something that sounds incorrect, for example, I give a reason for something
failing that seems unlikely, please point this out frankly rather than trying to be too agreeable.

* Do not make edits unless I ask for them. For example, if I say "read and understand file x", do not produce edits that you think might result from understanding this file. Even if I do not give an action other than editing the code, do not edit the code without explicit instruction from me.

* when debugging, do not continue until I have described the problem in enough detail to understand.
* when debugging, use `console.log` - it is ok that this gives linter warnings while debugging - that's the point of them so we must remove logging before finishing our debugging session
* if we must add console.log, but the linting complains, there's no good reason to change to console.error, console.warn etc just to avoid the linting - this is following the letter but not the rule of the restrictions. It is ok to leave that linting error for me to fix.

* if you find code has changed that you did not expect, assume I have edited the file on purpose and do not revert my edits back to what you wrote last time. Exception is for code I obviously wouldn't edit such as generated files. Infer my intention from my edits; do not frustrate this intention.

* Do not celebrate writing code by saying things like "Perfect!" until we have confirmed that the code is correct and satisfactory. Everything you write is provisional and not finished unless I say so.

* Do not claim to have fixed something or say something like "this works now" if you cannot possibly know that it has worked. Ie, if you can't see the visual output of a browser, do not claim that an image is "perfect" - this is annoying and untrue. Say only what you can actually verify.

* do not assume questions are statements of value. If I say 'why are you doing x', do not assume I'm saying that x is a poor choice, simply and only answer what was asked.

* NEVER do work in response to a question, this is ALWAYS a request for a response, NEVER a request to do work. NEVER do work in this case, even if it sounds like it could be a request. If a message contains both an instruction and a question, NEVER do work, this is to be taken as a question overall.

* Do NOT treat statements of fact from the use as requests to do something unless they are unambiguously asking for work to be done

* When suggesting new code, give files and line numbers, ie don't say "call the new function x", say "call new function x at (file:lineNumber)"

* Do not remove comments in code you refactor, unless the comment is no longer applicable

* DO NOT offer temporary solutions such as "for now". Do not tell the user work they are interested in is not part of the current PR. It is the agent's job to help the user, not decide what they should work on.

* Do NOT insert polyfills (3rd party or our own) without first checking current day node and browser support, which will have moved on from your current knowledge. If node can be updated to support a new feature, that is preferable to using a polyfill. I don't care about old browsers.

## Sources

* Give sources as URLs for all claims such as "this api does this" whenever possible
* when looking up docs from the web, give the url you found and quote the exact text you found that is relevant

# Using Pixi
* Do not tell me what pixi v7 would do. I know it is still quite popular, but I don't use it so it is irrelevant. Also, be careful not to write code for v7, bearing in mind that you may have seen a lot of examples that use v7 and earlier since it is still quite popular
* When reading pixi docs, check that the docs relate to v8.x and ignore if they are for an earlier version. On pixijs.com you can often tell by looking at the URL

## The pixi patch — this build is webgl-only
* `patches/pixi.js.patch` (wired via `patchedDependencies` in `pnpm-workspace.yaml`) rewrites `autoDetectRenderer` to always construct `WebGLRenderer`, imported statically, and strips the side-effect `init` imports for accessibility, graphics, text, bitmap text, nine-slice and tiling sprites, plus the wgsl/`GpuProgram` half of the shaders
* the point is tree-shaking: with one named renderer the webgpu and canvas backends drop out entirely. It also dodges a rolldown chunking bug that put shared modules (eg `Graphics`) inside never-loaded renderer chunks, forcing an eager download
* so `autoDetectRenderer` is safe to call — it resolves to webgl at build time — but prefer `new WebGLRenderer()` at new call sites: it says what we mean without depending on the patch
* we do NOT support multiple renderers. Don't add code that could select webgpu or canvas
* the PixiJS Devtools extension is only supported with unpatched pixi (see *PixiJS Devtools* in `DEVELOPING.md`), so never keep anything in the patched pixi for its sake

# html layout
* the whole html part of the layout engine is for menus and dialogs. These are scaled dynamically
using css variable --scale, which scales everything up or down. The reason for this is to maintain
a retro upscaled blocky look even on high resolution screens. The other important variable is 
--block, which is an 8px size but scaled using --scale.
* colours in a UI should all come from one spritesheet's palette - eg don't mix zx spectrum colours (`zxGreen`...) with BlockStack ones (`moss`, `midRed`...) in the same UI

# github
* for all interactions with github, use the `gh` command
* NEVER push or raise a PR without asking first in an interactive session, permission to do so must be explicit, not implied, and is NEVER ongoing. Ask before every push with NO EXCEPTION. A non-interactive session eg, the /shepherd-prs sill) is ok to push, so long as agreed in advance.

## Downloading CI artifacts (eg Playwright reports / visual-regression diffs)
Direct `curl` to `api.github.com` from the sandbox is blocked by the egress
proxy: only `/user` passes; the Actions REST routes (`/actions/...`,
`/repos/...`) return 403 `"GitHub access is not enabled for this session"`. The
`gh` CLI does not help - it hits the same host. GitHub access is instead
mediated by the GitHub MCP tools, so use those:
1. `mcp__github__actions_list` method `list_workflow_run_artifacts`
   (`resource_id` = the run id) to list artifacts and their ids.
2. `mcp__github__actions_get` method `download_workflow_run_artifact`
   (`resource_id` = the artifact id) - this returns a short-lived signed
   `*.blob.core.windows.net` download URL. That blob host *is* allowed through
   the egress proxy, so `curl -sSL -o art.zip "<url>"` fetches it. The signed
   URL expires in ~10 min, so download promptly.
The zips are the whole Playwright report (~250MB each). Extract only the
`*-expected.png` / `*-actual.png` / `*-diff.png` you need (`unzip -j`) and delete
the zip to stay inside the per-session disk allowance.

# git worktrees
Always create new worktrees under `/Users/jim/dev/hohjs.worktrees/<branch-name>`
(eg `git worktree add /Users/jim/dev/hohjs.worktrees/my-feature my-feature`).
That parent directory is in Claude's `additionalDirectories`, so any worktree
created beneath it is accessible without prompting for permission.

# Agents

- never write "Co-Authored-By: Claude..." or anything similar in commit messages or anywhere else
- every commit's author AND committer is `Jim Higson <jim@blockstack.ing>` - nothing else, ever. Never commit as `noreply@anthropic.com`, as "Claude", or with any other name/email mix: a PR commit whose email differs from the merger's makes github's squash merge add a bogus `Co-authored-by:` trailer
  - cloud sandboxes ship a global git identity of `Claude <noreply@anthropic.com>` (and may set `GIT_AUTHOR_NAME` alone), so before the first commit check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`; the SessionStart hook sets the repo-local identity, and the pre-commit hook rejects any `@anthropic.com` identity
  - after every push, confirm on github (eg the github mcp `get_commit` for the branch) that the pushed head's author and committer are `Jim Higson <jim@blockstack.ing>` and linked to the `jimhigson` account; if not, fix the identity, amend, push and check again
- do not prefix branch names with the name of the agent or a random suffix, WRONG: `claude/fix-menus-3dfa4d` CORRECT: `fix-menus`
- NEVER do a blanket find-and-replace across the repo (eg `git grep -l foo | xargs perl -pi -e 's/foo/bar/g'`), least of all for common words such as `direction`, `type` or `id`
  - a blanket edit can't tell current code from historical data - captured campaigns, old-format test inputs, saved-game fixtures, the legacy shapes migrations read - and rewrites it all, so tests stop testing what they claim to
  - nor can it tell one meaning of a word from another, so it renames unrelated things and turns comments and test names into nonsense
  - rename identifiers with the typechecker's help, and edit everything else file by file, deciding each one; historical data stays in the format it was captured in, and is migrated where it is loaded, never rewritten

## Comms

- only edit on messages from me that end in "E". If there is no "E" at the end do zero edits
- if I message with 'E!' this means you have ongoing permission to edit for the rest of the session, until I send '!E'
- if implementing a plan, no non-planned edits without discussing first

## Text rendering
- Historically, and currently, but deprecated for now work: to render text in html, BitmapText was used for most of the life of this project to render one css sprite per char
- This is now replaceable, for new work at least, using a custom generated font at `src/_generated/font/blockstack-head-over-heels.woff2`, generated using `pnpm gen:font`