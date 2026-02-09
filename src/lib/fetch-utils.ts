/**
 * Utility functions for handling async operations with timeouts and cleanup
 */

export class TimeoutError extends Error {
  constructor(message = "Request timed out") {
    super(message);
    this.name = "TimeoutError";
  }
}

/**
 * Wraps a promise or PromiseLike (like Supabase query builders) with a timeout.
 * If the promise doesn't resolve within the specified time, it rejects with a TimeoutError.
 *
 * @param promiseOrBuilder - The promise or PromiseLike to wrap (supports Supabase query builders)
 * @param timeoutMs - Timeout in milliseconds (default: 15000)
 * @param message - Optional custom timeout message
 * @returns The wrapped promise
 */
export function withTimeout<T>(
  promiseOrBuilder: Promise<T> | PromiseLike<T>,
  timeoutMs = 15000,
  message?: string
): Promise<T> {
  // Convert PromiseLike to Promise if needed (handles Supabase query builders)
  const promise = Promise.resolve(promiseOrBuilder);

  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new TimeoutError(message || `Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise
      .then((result) => {
        clearTimeout(timeoutId);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}

/**
 * Creates an AbortController with automatic timeout.
 * Useful for fetch requests that support AbortSignal.
 *
 * @param timeoutMs - Timeout in milliseconds
 * @returns Object containing the controller and a cleanup function
 */
export function createTimeoutController(timeoutMs: number): {
  controller: AbortController;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  return {
    controller,
    cleanup: () => clearTimeout(timeoutId),
  };
}

/**
 * Default timeout values for different operation types
 */
export const TIMEOUTS = {
  /** Quick operations like fetching a single record */
  FAST: 5000,
  /** Standard data fetching operations */
  DEFAULT: 15000,
  /** Longer operations like bulk data fetching */
  SLOW: 30000,
  /** Auth operations like getUser and signOut */
  AUTH: 10000,
} as const;
