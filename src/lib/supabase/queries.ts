import { createClient } from "./client";

export interface RevenueSummary {
  total_revenue: number;
  total_orders: number;
  avg_order_value: number;
}

interface RevenueSummaryRow {
  total_revenue: number;
  total_orders: number;
  avg_order_value: number;
}

/**
 * Fetches aggregated revenue data using the secure get_revenue_summary RPC.
 * This function is accessible by owner and viewer roles only.
 * Viewers can see financial metrics without accessing individual order details.
 */
export async function getRevenueSummary(
  startDate?: Date,
  endDate?: Date
): Promise<RevenueSummary> {
  const supabase = createClient();

  // Use type assertion to bypass complex Supabase type inference
  // The RPC function is defined in migration 003_rls_updates.sql
  const { data, error } = await (supabase.rpc as CallableFunction)(
    "get_revenue_summary",
    {
      start_date: startDate?.toISOString() ?? null,
      end_date: endDate?.toISOString() ?? null,
    }
  ) as { data: RevenueSummaryRow[] | null; error: Error | null };

  if (error) throw error;

  // RPC returns an array, get first result
  const result = data?.[0];

  return {
    total_revenue: Number(result?.total_revenue ?? 0),
    total_orders: Number(result?.total_orders ?? 0),
    avg_order_value: Number(result?.avg_order_value ?? 0),
  };
}

export interface TodaysPulseRevenue {
  revenue_today: number;
  revenue_yesterday: number;
}

interface TodaysPulseRevenueRow {
  revenue_today: number;
  revenue_yesterday: number;
}

/**
 * Fetches today's and yesterday's revenue using the secure get_todays_pulse_revenue RPC.
 * This function is accessible by owner and viewer roles only.
 */
export async function getTodaysPulseRevenue(): Promise<TodaysPulseRevenue | null> {
  const supabase = createClient();

  const { data, error } = await (supabase.rpc as CallableFunction)(
    "get_todays_pulse_revenue"
  ) as { data: TodaysPulseRevenueRow[] | null; error: Error | null };

  if (error) {
    console.error("Error fetching today's pulse revenue:", error);
    return null;
  }

  const result = data?.[0];
  return result ? {
    revenue_today: Number(result.revenue_today),
    revenue_yesterday: Number(result.revenue_yesterday),
  } : null;
}

export interface DailyRevenueRow {
  date: string;
  revenue: number;
}

/**
 * Fetches daily revenue for the last N days using the secure get_daily_revenue RPC.
 * This function is accessible by owner and viewer roles only.
 */
export async function getDailyRevenue(days = 30): Promise<DailyRevenueRow[]> {
  const supabase = createClient();

  const { data, error } = await (supabase.rpc as CallableFunction)(
    "get_daily_revenue",
    { num_days: days }
  ) as { data: DailyRevenueRow[] | null; error: Error | null };

  if (error) {
    console.error("Error fetching daily revenue:", error);
    return [];
  }

  return (data || []).map(row => ({
    date: row.date,
    revenue: Number(row.revenue),
  }));
}
