/**
 * Error objects aren't serialisable (per redux definition) so let them be serialised
 * here
 */
export type SerialisableError = {
  message: string;
  stack?: string;
};

/**
 * a thrown error and its chain of causes, outermost first
 */
export const createSerialisableErrors = (
  /**
   * the chain can end in a cause that is already a list of serialisable errors
   */
  thrown: unknown,
): Array<SerialisableError> => {
  const serialisableErrors: Array<SerialisableError> = [];

  for (
    let ti: unknown = thrown;
    ti !== undefined;
    ti = ti instanceof Error ? ti.cause : undefined
  ) {
    if (ti instanceof Error) {
      serialisableErrors.push({
        message: ti.message,
        stack: ti.stack,
      });
    } else if (Array.isArray(ti)) {
      serialisableErrors.push(...(ti as SerialisableError[]));
    }
  }

  return serialisableErrors;
};
