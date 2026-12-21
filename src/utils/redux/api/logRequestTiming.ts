const maxDescriptionLength = 200;

/**
 * makes a request, logging when it starts, and how long it took to settle
 */
export const logRequestTiming = async <Result>(
  /**
   * how the request is named in the log. Long ones are cut short
   */
  description: string,
  makeRequest: () => Promise<Result>,
): Promise<Result> => {
  const shortDescription =
    description.length > maxDescriptionLength ?
      `${description.slice(0, maxDescriptionLength)}…`
    : description;
  const startedAt = performance.now();
  const elapsed = () => `${Math.round(performance.now() - startedAt)}ms`;

  console.log(`[api] ${shortDescription} started`);
  try {
    const result = await makeRequest();
    console.log(`[api] ${shortDescription} finished in ${elapsed()}`);
    return result;
  } catch (e) {
    console.log(`[api] ${shortDescription} failed after ${elapsed()}: ${e}`);
    throw e;
  }
};
