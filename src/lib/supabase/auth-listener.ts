/**
 * Singleton auth state listener for Supabase
 *
 * Prevents memory leaks by sharing a single onAuthStateChange subscription
 * across all components. Components subscribe via authListener.subscribe()
 * and the subscription auto-cleans when no listeners remain.
 */

import { createClient } from "./client";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

type AuthCallback = (event: AuthChangeEvent, session: Session | null) => void;

interface AuthListener {
  subscribe: (callback: AuthCallback) => () => void;
  getListenerCount: () => number;
}

function createAuthListener(): AuthListener {
  const callbacks = new Set<AuthCallback>();
  let subscription: { unsubscribe: () => void } | null = null;
  let isInitialized = false;

  const initialize = () => {
    if (isInitialized) return;
    isInitialized = true;

    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Notify all subscribers
      callbacks.forEach((callback) => {
        try {
          callback(event, session);
        } catch (error) {
          console.error("Auth listener callback error:", error);
        }
      });
    });

    subscription = data.subscription;
  };

  const cleanup = () => {
    if (subscription && callbacks.size === 0) {
      subscription.unsubscribe();
      subscription = null;
      isInitialized = false;
    }
  };

  return {
    subscribe: (callback: AuthCallback) => {
      callbacks.add(callback);
      initialize();

      // Return unsubscribe function
      return () => {
        callbacks.delete(callback);
        // Delay cleanup to prevent rapid re-initialization
        setTimeout(cleanup, 100);
      };
    },

    getListenerCount: () => callbacks.size,
  };
}

// Export singleton instance
export const authListener = createAuthListener();
