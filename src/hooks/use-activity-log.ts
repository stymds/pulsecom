"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import type { ActivityAction, ActivityEntityType, ActivityLogWithUser } from "@/types";

/**
 * Fire-and-forget activity logging hook.
 * Logs actions without blocking the UI.
 */
export function useLogActivity() {
  const supabase = createClient();

  const logActivity = useCallback(
    async (
      action: ActivityAction,
      entityType: ActivityEntityType,
      entityId: string,
      details?: Record<string, unknown>
    ) => {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Fire-and-forget - don't await, don't block operations
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("activity_logs")
        .insert({
          user_id: user?.id || null,
          action,
          entity_type: entityType,
          entity_id: entityId,
          details: details || null,
        })
        .then(({ error }: { error: Error | null }) => {
          if (error) console.error("Activity log failed:", error);
        });
    },
    [supabase]
  );

  return { logActivity };
}

interface UseActivityLogsOptions {
  entityType?: ActivityEntityType | "all";
  limit?: number;
  offset?: number;
}

interface UseActivityLogsReturn {
  logs: ActivityLogWithUser[];
  loading: boolean;
  error: Error | null;
  totalCount: number;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch activity logs with filters and pagination.
 */
export function useActivityLogs(
  options: UseActivityLogsOptions = {}
): UseActivityLogsReturn {
  const [logs, setLogs] = useState<ActivityLogWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const entityType = options.entityType || "all";
  const limit = options.limit || 20;
  const offset = options.offset || 0;

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query with user join
      // RLS policy handles visibility based on user role
      let query = supabase
        .from("activity_logs")
        .select(
          `
          *,
          user:profiles!activity_logs_user_id_fkey(id, name, email, avatar_url)
        `,
          { count: "exact" }
        )
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      // Filter by entity type if not "all"
      if (entityType !== "all") {
        query = query.eq("entity_type", entityType);
      }

      const { data, error: fetchError, count } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch activity logs timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setLogs(data as ActivityLogWithUser[]);
      setTotalCount(count || 0);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [supabase, entityType, limit, offset]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchLogs();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchLogs]);

  return { logs, loading, error, totalCount, refetch: fetchLogs };
}
