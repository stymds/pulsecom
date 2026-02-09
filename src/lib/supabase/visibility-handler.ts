/**
 * Visibility handler for Supabase auth refresh
 *
 * Re-validates auth state when user returns to tab after being idle.
 * Prevents stale state after long periods of inactivity.
 */

type VisibilityCallback = () => void;

interface VisibilityHandler {
  subscribe: (callback: VisibilityCallback) => () => void;
  getLastHiddenDuration: () => number;
}

// Threshold for triggering refresh (5 minutes in ms)
const IDLE_THRESHOLD_MS = 5 * 60 * 1000;

function createVisibilityHandler(): VisibilityHandler {
  const callbacks = new Set<VisibilityCallback>();
  let hiddenTimestamp: number | null = null;
  let isListening = false;

  const handleVisibilityChange = () => {
    if (typeof document === "undefined") return;

    if (document.visibilityState === "hidden") {
      hiddenTimestamp = Date.now();
    } else if (document.visibilityState === "visible" && hiddenTimestamp) {
      const hiddenDuration = Date.now() - hiddenTimestamp;
      hiddenTimestamp = null;

      // Only trigger refresh if hidden for longer than threshold
      if (hiddenDuration >= IDLE_THRESHOLD_MS) {
        callbacks.forEach((callback) => {
          try {
            callback();
          } catch (error) {
            console.error("Visibility handler callback error:", error);
          }
        });
      }
    }
  };

  const handleFocus = () => {
    // Focus event as backup for visibility change
    if (hiddenTimestamp) {
      const hiddenDuration = Date.now() - hiddenTimestamp;
      hiddenTimestamp = null;

      if (hiddenDuration >= IDLE_THRESHOLD_MS) {
        callbacks.forEach((callback) => {
          try {
            callback();
          } catch (error) {
            console.error("Visibility handler callback error:", error);
          }
        });
      }
    }
  };

  const startListening = () => {
    if (isListening || typeof document === "undefined" || typeof window === "undefined") return;
    isListening = true;

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
  };

  const stopListening = () => {
    if (!isListening || typeof document === "undefined" || typeof window === "undefined") return;

    if (callbacks.size === 0) {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      isListening = false;
    }
  };

  return {
    subscribe: (callback: VisibilityCallback) => {
      callbacks.add(callback);
      startListening();

      return () => {
        callbacks.delete(callback);
        // Delay cleanup to prevent rapid re-initialization
        setTimeout(stopListening, 100);
      };
    },

    getLastHiddenDuration: () => {
      if (hiddenTimestamp === null) return 0;
      return Date.now() - hiddenTimestamp;
    },
  };
}

// Export singleton instance
export const visibilityHandler = createVisibilityHandler();
