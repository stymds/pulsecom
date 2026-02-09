"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { getRevenueSummary, getTodaysPulseRevenue, getDailyRevenue } from "@/lib/supabase/queries";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import type { DashboardKPI, TodaysPulse, RevenueChartData, OrdersByStatusData } from "@/types";
import type { UserRole } from "@/types/database";

interface UseDashboardKPIsOptions {
  role?: UserRole | null;
}

export function useDashboardKPIs(options: UseDashboardKPIsOptions = {}) {
  const { role } = options;
  const [kpis, setKpis] = useState<DashboardKPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchKPIs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // For viewer role, use the secure revenue summary function
      // which provides aggregated data without exposing individual orders
      if (role === "viewer") {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

        // Fetch current and previous period revenue summaries
        const [currentSummary, previousSummary] = await withTimeout(
          Promise.all([
            getRevenueSummary(thirtyDaysAgo, now),
            getRevenueSummary(sixtyDaysAgo, thirtyDaysAgo),
          ]),
          TIMEOUTS.DEFAULT,
          "Revenue summary request timed out"
        );

        if (!isMountedRef.current) return;

        const revenueChange = previousSummary.total_revenue > 0
          ? ((currentSummary.total_revenue - previousSummary.total_revenue) / previousSummary.total_revenue) * 100
          : 0;
        const ordersChange = previousSummary.total_orders > 0
          ? ((currentSummary.total_orders - previousSummary.total_orders) / previousSummary.total_orders) * 100
          : 0;

        setKpis({
          totalRevenue: currentSummary.total_revenue,
          totalOrders: currentSummary.total_orders,
          totalCustomers: 0, // Viewers don't have access to customer data
          averageOrderValue: currentSummary.avg_order_value,
          revenueChange,
          ordersChange,
          customersChange: 0,
          aovChange: 0,
        });
        return;
      }

      // For other roles, use the standard queries
      // Wrap both queries with timeout
      const [ordersResult, customersResult] = await withTimeout(
        Promise.all([
          supabase
            .from("orders")
            .select("total, created_at, payment_status")
            .returns<{ total: number; created_at: string; payment_status: string }[]>(),
          supabase
            .from("customers")
            .select("*", { count: "exact", head: true }),
        ]),
        TIMEOUTS.DEFAULT,
        "Dashboard KPIs request timed out"
      );

      // Check if component is still mounted before updating state
      if (!isMountedRef.current) return;

      if (ordersResult.error) throw ordersResult.error;
      if (!ordersResult.data) throw new Error("No orders data");
      if (customersResult.error) throw customersResult.error;

      const orders = ordersResult.data;
      const customerCount = customersResult.count;

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

      // Helper to calculate revenue based on payment_status
      const calcRevenue = (orderList: typeof orders) =>
        orderList.reduce((sum, o) => {
          if (o.payment_status === "paid") return sum + o.total;
          if (o.payment_status === "refunded") return sum - o.total;
          return sum;
        }, 0);

      // Current period (last 30 days)
      const currentPeriodOrders = orders.filter(
        (o) => new Date(o.created_at) >= thirtyDaysAgo
      );
      const currentRevenue = calcRevenue(currentPeriodOrders);
      const currentOrderCount = currentPeriodOrders.length;

      // Previous period (30-60 days ago)
      const previousPeriodOrders = orders.filter(
        (o) => new Date(o.created_at) >= sixtyDaysAgo && new Date(o.created_at) < thirtyDaysAgo
      );
      const previousRevenue = calcRevenue(previousPeriodOrders);
      const previousOrderCount = previousPeriodOrders.length;

      // Calculate changes
      const revenueChange = previousRevenue > 0
        ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
        : 0;
      const ordersChange = previousOrderCount > 0
        ? ((currentOrderCount - previousOrderCount) / previousOrderCount) * 100
        : 0;

      const totalRevenue = calcRevenue(orders);
      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      if (!isMountedRef.current) return;

      setKpis({
        totalRevenue: currentRevenue,
        totalOrders: currentOrderCount,
        totalCustomers: customerCount || 0,
        averageOrderValue,
        revenueChange,
        ordersChange,
        customersChange: 0,
        aovChange: 0,
      });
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
  }, [role]);

  useEffect(() => {
    isMountedRef.current = true;
    // Only fetch when role is defined (user is loaded)
    if (role !== undefined) {
      fetchKPIs();
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchKPIs, role]);

  return { kpis, loading, error, refetch: fetchKPIs };
}

interface UseTodaysPulseOptions {
  role?: UserRole | null;
}

export function useTodaysPulse(options: UseTodaysPulseOptions = {}) {
  const { role } = options;
  const [pulse, setPulse] = useState<TodaysPulse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchPulse = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // For viewer role, use secure RPC for revenue data only
      if (role === "viewer") {
        const pulseRevenue = await withTimeout(
          getTodaysPulseRevenue(),
          TIMEOUTS.DEFAULT,
          "Today's pulse revenue request timed out"
        );

        if (!isMountedRef.current) return;

        if (pulseRevenue) {
          const revenueChange = pulseRevenue.revenue_yesterday > 0
            ? ((pulseRevenue.revenue_today - pulseRevenue.revenue_yesterday) / pulseRevenue.revenue_yesterday) * 100
            : pulseRevenue.revenue_today > 0 ? 100 : 0;

          setPulse({
            revenueToday: pulseRevenue.revenue_today,
            revenueYesterday: pulseRevenue.revenue_yesterday,
            revenueChange,
            ordersToday: 0,      // Viewer doesn't see this
            ordersYesterday: 0,  // Viewer doesn't see this
            ordersChange: 0,
            pendingOrders: 0,    // Viewer doesn't see this
            lowStockCount: 0,    // Viewer doesn't see this
          });
        }
        setLoading(false);
        return;
      }

      // For other roles, use standard direct queries
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

      // Wrap all queries with timeout
      const [todayResult, yesterdayResult, pendingResult, variantsResult] = await withTimeout(
        Promise.all([
          supabase
            .from("orders")
            .select("total, payment_status")
            .gte("created_at", today.toISOString())
            .returns<{ total: number; payment_status: string }[]>(),
          supabase
            .from("orders")
            .select("total, payment_status")
            .gte("created_at", yesterday.toISOString())
            .lt("created_at", today.toISOString())
            .returns<{ total: number; payment_status: string }[]>(),
          supabase
            .from("orders")
            .select("*", { count: "exact", head: true })
            .eq("status", "pending"),
          supabase
            .from("product_variants")
            .select("stock_quantity, low_stock_threshold")
            .returns<{ stock_quantity: number; low_stock_threshold: number }[]>(),
        ]),
        TIMEOUTS.DEFAULT,
        "Today's pulse request timed out"
      );

      if (!isMountedRef.current) return;

      if (todayResult.error) throw todayResult.error;
      if (!todayResult.data) throw new Error("No today orders data");
      if (yesterdayResult.error) throw yesterdayResult.error;
      if (!yesterdayResult.data) throw new Error("No yesterday orders data");
      if (pendingResult.error) throw pendingResult.error;
      if (variantsResult.error) throw variantsResult.error;
      if (!variantsResult.data) throw new Error("No variants data");

      const todayOrders = todayResult.data;
      const yesterdayOrders = yesterdayResult.data;
      const pendingCount = pendingResult.count;
      const variants = variantsResult.data;

      const lowStockCount = variants.filter(
        (v) => v.stock_quantity <= v.low_stock_threshold
      ).length;

      const revenueToday = todayOrders.reduce((sum, o) => {
        if (o.payment_status === "paid") return sum + o.total;
        if (o.payment_status === "refunded") return sum - o.total;
        return sum;
      }, 0);
      const revenueYesterday = yesterdayOrders.reduce((sum, o) => {
        if (o.payment_status === "paid") return sum + o.total;
        if (o.payment_status === "refunded") return sum - o.total;
        return sum;
      }, 0);
      const revenueChange = revenueYesterday > 0
        ? ((revenueToday - revenueYesterday) / revenueYesterday) * 100
        : revenueToday > 0 ? 100 : 0;

      const ordersToday = todayOrders.length;
      const ordersYesterday = yesterdayOrders.length;
      const ordersChange = ordersYesterday > 0
        ? ((ordersToday - ordersYesterday) / ordersYesterday) * 100
        : ordersToday > 0 ? 100 : 0;

      if (!isMountedRef.current) return;

      setPulse({
        revenueToday,
        revenueYesterday,
        revenueChange,
        ordersToday,
        ordersYesterday,
        ordersChange,
        lowStockCount,
        pendingOrders: pendingCount || 0,
      });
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
  }, [role]);

  useEffect(() => {
    isMountedRef.current = true;
    // Only fetch when role is defined (user is loaded)
    if (role !== undefined) {
      fetchPulse();
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchPulse, role]);

  return { pulse, loading, error, refetch: fetchPulse };
}

interface UseRevenueChartOptions {
  role?: UserRole | null;
}

export function useRevenueChart(days = 30, options: UseRevenueChartOptions = {}) {
  const { role } = options;
  const [data, setData] = useState<RevenueChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // For viewer role, use secure RPC
      if (role === "viewer") {
        const dailyRevenue = await withTimeout(
          getDailyRevenue(days),
          TIMEOUTS.DEFAULT,
          "Revenue chart request timed out"
        );

        if (!isMountedRef.current) return;

        const chartData = dailyRevenue.map((row) => ({
          date: row.date,
          revenue: row.revenue,
        }));

        setData(chartData);
        setLoading(false);
        return;
      }

      // For other roles, use standard direct query
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data: orders, error: ordersError } = await withTimeout(
        supabase
          .from("orders")
          .select("total, created_at, payment_status")
          .gte("created_at", startDate.toISOString())
          .order("created_at")
          .returns<{ total: number; created_at: string; payment_status: string }[]>(),
        TIMEOUTS.DEFAULT,
        "Revenue chart request timed out"
      );

      if (!isMountedRef.current) return;

      if (ordersError) throw ordersError;
      if (!orders) throw new Error("No orders data");

      // Group by date
      const dateMap = new Map<string, number>();

      // Initialize all dates
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];
        dateMap.set(dateStr, 0);
      }

      // Sum revenue by date based on payment_status
      orders.forEach((order) => {
        if (order.payment_status !== "paid" && order.payment_status !== "refunded") return;
        const dateStr = order.created_at.split("T")[0];
        const current = dateMap.get(dateStr) || 0;
        const delta = order.payment_status === "paid" ? order.total : -order.total;
        dateMap.set(dateStr, current + delta);
      });

      // Convert to array
      const chartData = Array.from(dateMap.entries())
        .map(([date, revenue]) => ({ date, revenue }))
        .sort((a, b) => a.date.localeCompare(b.date));

      if (!isMountedRef.current) return;

      setData(chartData);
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
  }, [days, role]);

  useEffect(() => {
    isMountedRef.current = true;
    // Only fetch when role is defined (user is loaded)
    if (role !== undefined) {
      fetchData();
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchData, role]);

  return { data, loading, error, refetch: fetchData };
}

export function useOrdersByStatus() {
  const [data, setData] = useState<OrdersByStatusData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: orders, error: ordersError } = await withTimeout(
        supabase
          .from("orders")
          .select("status")
          .returns<{ status: string }[]>(),
        TIMEOUTS.DEFAULT,
        "Orders by status request timed out"
      );

      if (!isMountedRef.current) return;

      if (ordersError) throw ordersError;
      if (!orders) throw new Error("No orders data");

      // Count by status
      const statusMap = new Map<string, number>();
      orders.forEach((order) => {
        const count = statusMap.get(order.status) || 0;
        statusMap.set(order.status, count + 1);
      });

      const chartData = Array.from(statusMap.entries())
        .map(([status, count]) => ({ status, count }));

      if (!isMountedRef.current) return;

      setData(chartData);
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
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchData();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
