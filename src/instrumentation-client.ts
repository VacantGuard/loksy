/**
 * React 19 + Next Turbopack (dev) can call performance.measure with a still-
 * negative childrenEndTime when a Server Component aborts via redirect() or
 * notFound() before children render. That throws:
 *   Failed to execute 'measure' on 'Performance': '… [Prerender]' cannot have a negative time stamp.
 * Tracked upstream (vercel/next.js#86060). Production builds omit this path.
 * Swallow only that known failure so auth redirects (e.g. LoginGate) stay usable.
 */
if (process.env.NODE_ENV === "development") {
  const originalMeasure = performance.measure.bind(performance);
  performance.measure = ((
    ...args: Parameters<typeof performance.measure>
  ): PerformanceMeasure => {
    try {
      return originalMeasure(...args);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("negative time stamp")
      ) {
        return undefined as unknown as PerformanceMeasure;
      }
      throw error;
    }
  }) as typeof performance.measure;
}
