"use client";

import { useCallback, useEffect, useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import type { Notification } from "@/types/database";

interface UseNotificationsOptions {
  limit?: number;
  unreadOnly?: boolean;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  navigateToNotification: (notification: Notification) => void;
}

export function useNotifications(
  options: UseNotificationsOptions = {}
): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);
  const router = useRouter();

  // Stabilize supabase client - prevent recreation on every render
  const supabase = useMemo(() => createClient(), []);

  const limit = options.limit;
  const unreadOnly = options.unreadOnly;

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query
      let query = supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false });

      if (unreadOnly) {
        query = query.eq("is_read", false);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch notifications timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setNotifications(data as Notification[]);

      // Also fetch unread count
      const { count, error: countError } = await withTimeout(
        supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("is_read", false),
        TIMEOUTS.FAST,
        "Fetch unread count timed out"
      );

      if (!isMountedRef.current) return;

      if (!countError) {
        setUnreadCount(count || 0);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, unreadOnly]);

  // Set up real-time subscription
  useEffect(() => {
    isMountedRef.current = true;

    const setupSubscription = async () => {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !isMountedRef.current) return;

      fetchNotifications();

      // Clean up any existing channel first
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }

      // Subscribe with user filter for security
      channelRef.current = supabase
        .channel(`notifications_${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            // Refetch on any change
            fetchNotifications();
          }
        )
        .subscribe();
    };

    setupSubscription();

    return () => {
      isMountedRef.current = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [fetchNotifications, supabase]);

  const markAsRead = useCallback(
    async (id: string) => {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      try {
        const result = await withTimeout(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase as any)
            .from("notifications")
            .update({ is_read: true })
            .eq("id", id),
          TIMEOUTS.FAST,
          "Mark as read timed out"
        ) as { error: Error | null };

        if (result.error) {
          // Revert on error
          await fetchNotifications();
          throw result.error;
        }
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    },
    [supabase, fetchNotifications]
  );

  const markAllAsRead = useCallback(async () => {
    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);

    try {
      const result = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("notifications")
          .update({ is_read: true })
          .eq("is_read", false),
        TIMEOUTS.DEFAULT,
        "Mark all as read timed out"
      ) as { error: Error | null };

      if (result.error) {
        // Revert on error
        await fetchNotifications();
        throw result.error;
      }
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  }, [supabase, fetchNotifications]);

  const deleteNotification = useCallback(
    async (id: string) => {
      const notification = notifications.find((n) => n.id === id);

      // Optimistic update
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (notification && !notification.is_read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      try {
        const result = await withTimeout(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase as any).from("notifications").delete().eq("id", id),
          TIMEOUTS.FAST,
          "Delete notification timed out"
        ) as { error: Error | null };

        if (result.error) {
          // Revert on error
          await fetchNotifications();
          throw result.error;
        }
      } catch (err) {
        console.error("Failed to delete notification:", err);
      }
    },
    [supabase, notifications, fetchNotifications]
  );

  const navigateToNotification = useCallback(
    (notification: Notification) => {
      // Mark as read when navigating
      if (!notification.is_read) {
        markAsRead(notification.id);
      }

      // Navigate to the link URL if present
      if (notification.link_url) {
        router.push(notification.link_url);
      }
    },
    [markAsRead, router]
  );

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    navigateToNotification,
  };
}

// Convenience hook for header dropdown (preview with limit)
export function useNotificationsPreview() {
  return useNotifications({ limit: 5 });
}
