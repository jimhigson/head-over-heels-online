import { Container } from "pixi.js";

import { destroyRenderTextureDescendants } from "../../../utils/pixi/destroyRenderTextureDescendants";
import type { Renderer } from "../Renderer";
import type { Appearance, AppearanceOptions } from "./Appearance";

/**
 * track changes of a subject over time, updating the rendering as necessary using a pluggable
 * appearance function.
 */

export class AppearanceRenderer<
  /**
   * context provided once to this renderer; the object's identity never
   * changes, but fields inside it can be mutated in place between ticks
   */
  RenderContext extends object,
  TickContext extends object,
  RenderProps extends number | object,
  /** the type of the thing returned by this renderer */
  Output extends Container = Container,
> implements Renderer<RenderContext, TickContext, Container> {
  /**
   * the options given to the appearance, reused every tick so ticking doesn't
   * allocate. Its `currentRendering` is what is currently rendered by the
   * appearance, and the render props it used
   */
  #appearanceOptions?: AppearanceOptions<
    RenderContext,
    TickContext,
    RenderProps,
    Output
  >;

  public readonly output: Container<Output> = new Container({
    label: `AppearanceRenderer`,
  });

  readonly renderContext: RenderContext;
  #appearance: Appearance<RenderContext, TickContext, RenderProps, Output>;

  constructor(
    renderContext: RenderContext,
    appearance: Appearance<RenderContext, TickContext, RenderProps, Output>,
  ) {
    this.renderContext = renderContext;
    this.#appearance = appearance;
  }

  destroy() {
    const currentOutput = this.#appearanceOptions?.currentRendering?.output;
    if (currentOutput) {
      destroyRenderTextureDescendants(currentOutput);
    }
    this.output.destroy({ children: true });
  }

  tick(tickContext: TickContext) {
    // made on the first tick, which brings the first tick context:
    const appearanceOptions = (this.#appearanceOptions ??= {
      renderContext: this.renderContext,
      currentRendering: undefined,
      tickContext,
    });
    appearanceOptions.tickContext = tickContext;

    const rendering = this.#appearance(appearanceOptions);

    if (rendering !== "no-update") {
      const { currentRendering } = appearanceOptions;

      // it is ok to return the same container back, in which case we don't need to do anything:
      if (this.output.children.at(0) !== rendering.output) {
        if (currentRendering?.output) {
          this.output.removeChild(currentRendering.output);

          // the current rendering may contain dynamic textures that need to be freed
          // to prevent memory leaks. Without this, the dynamic teleporter shadow
          // maps textures (for multiplied teleporters) were not being freed
          destroyRenderTextureDescendants(currentRendering.output);

          currentRendering.output.destroy({
            // don't destroy textures here - hopefully the destroyRenderTextures above destroyed
            // the dynamic ones
            texture: false,
            children: true,
          });
        }

        if (rendering.output !== undefined) {
          this.output.addChild(rendering.output);
        }
      }

      appearanceOptions.currentRendering = rendering;
    }
  }
}
