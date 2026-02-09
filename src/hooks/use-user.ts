"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { authListener } from "@/lib/supabase/auth-listener";
import { visibilityHandler } from "@/lib/supabase/visibility-handler";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import type { User } from "@supabase/supabase-js";
import type { Profile, UserRole } from "@/types/database";

interface UseUserReturn {
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  signOut: () => Promise<void>;
  isOwner: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isViewer: boolean;
  canManage: boolean;
  canProcessOrders: boolean;
  canView: boolean;
  canViewFinances: boolean;
}

export function useUser(): UseUserReturn {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const router = useRouter();

  const supabase = createClient();

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single(),
        TIMEOUTS.DEFAULT,
        "Fetch profile timed out"
      );

      if (error) {
        console.error("Error fetching profile:", error);
        return null;
      }

      return data as Profile;
    } catch (err) {
      console.error("Error fetching profile:", err);
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      if (!isMountedRef.current) return;
      setLoading(true);
      setError(null);

      const { data: { user }, error: authError } = await withTimeout(
        supabase.auth.getUser(),
        TIMEOUTS.AUTH,
        "Get user timed out"
      );

      if (!isMountedRef.current) return;

      // "Auth session missing!" means no user is logged in - not a real error
      // This allows DashboardShell to redirect to /login instead of showing error screen
      if (authError && authError.message !== "Auth session missing!") {
        throw authError;
      }

      setUser(user);

      if (user) {
        const profileData = await fetchProfile(user.id);
        if (isMountedRef.current) {
          setProfile(profileData);
        }
      } else {
        setProfile(null);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
        setUser(null);
        setProfile(null);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    // Clear local state immediately for instant UI feedback
    setUser(null);
    setProfile(null);

    try {
      // Wrap signOut with timeout to prevent indefinite hang
      await withTimeout(
        supabase.auth.signOut(),
        TIMEOUTS.AUTH,
        "Sign out timed out"
      );
    } catch (error) {
      // Log but don't block - we still want to redirect
      console.error("Sign out error:", error);
    }

    // Use router.push instead of window.location.href for cleaner navigation
    router.push("/login");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    isMountedRef.current = true;

    // Initial fetch
    fetchUser();

    // Subscribe to singleton auth listener
    const unsubscribeAuth = authListener.subscribe(async (event, session) => {
      if (!isMountedRef.current) return;

      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user);
        const profileData = await fetchProfile(session.user.id);
        if (isMountedRef.current) {
          setProfile(profileData);
          setLoading(false);
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setProfile(null);
        setLoading(false);
      } else if (event === "TOKEN_REFRESHED" && session?.user) {
        // Update user on token refresh to keep session fresh
        setUser(session.user);
      }
    });

    // Subscribe to visibility handler for tab focus refresh
    const unsubscribeVisibility = visibilityHandler.subscribe(() => {
      if (isMountedRef.current) {
        // Refetch user data when returning from idle
        fetchUser();
      }
    });

    return () => {
      isMountedRef.current = false;
      unsubscribeAuth();
      unsubscribeVisibility();
    };
    // Empty dependency array - we only want to set up subscriptions once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const role = profile?.role ?? null;

  return {
    user,
    profile,
    role,
    loading,
    error,
    refetch: fetchUser,
    signOut,
    isOwner: role === "owner",
    isAdmin: role === "admin",
    isStaff: role === "staff",
    isViewer: role === "viewer",
    canManage: role === "owner" || role === "admin",
    canProcessOrders: role === "owner" || role === "admin" || role === "staff",
    canView: role !== null,
    canViewFinances: role === "owner" || role === "viewer",
  };
}
