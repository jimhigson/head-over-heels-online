/**
 * How often to sample and have reasonable confidence that a spritesheet is either
 * blank or not blank. Faster than sampling everything.
 *
 * A sheet with a fraction p of it opaque is mistaken for blank only if every
 * sample misses, a chance of (1 - p) ** sampleCount.
 *
 * 100 is plenty, and still very fast. The chances of 100 random pixels being *all*
 * transparent on a correct spritesheet is very low.
 */
const sampleCount = 100;

const goldenRatioFraction = (Math.sqrt(5) - 1) / 2;

/**
 * @returns true iff (probably) the texture has nothing drawn on it
 */
export const isSheetBlank = (
  /**
   * rgba8
   */
  pixels: Uint8ClampedArray,
): boolean => {
  const pixelCount = pixels.length / 4;
  for (let sample = 0; sample < sampleCount; sample++) {
    const pixelIndex = Math.floor(
      ((sample * goldenRatioFraction) % 1) * pixelCount,
    );
    const alpha = pixels[pixelIndex * 4 + 3];
    if (alpha !== 0) {
      return false;
    }
  }
  return true;
};
