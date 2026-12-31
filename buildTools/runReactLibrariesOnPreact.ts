import { registerHooks } from "node:module";

/**
 * node, not vite, loads third-party libraries in tests - so the config's react
 * aliases don't reach them. This has react libraries (eg react-redux) run on
 * the same preact as the components using them, as they do in the app's builds
 */
registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier === "react" ?
        nextResolve("preact/compat", {
          ...context,
          // even when required from commonjs, since preact's commonjs build
          // would be another copy of preact, with its own state:
          conditions: ["node", "import"],
        })
      : nextResolve(specifier, context);
  },
});
