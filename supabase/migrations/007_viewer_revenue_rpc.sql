-- Pulsecom Viewer Revenue RPC Functions
-- This migration adds RPC functions for viewer role to access revenue data
-- in Today's Pulse and Revenue Chart

-- ================================================
-- 1. RPC for Today's Pulse revenue data (viewer-safe)
-- ================================================

CREATE OR REPLACE FUNCTION get_todays_pulse_revenue()
RETURNS TABLE (
  revenue_today NUMERIC,
  revenue_yesterday NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  today_start TIMESTAMPTZ;
  yesterday_start TIMESTAMPTZ;
BEGIN
  -- Only allow owner and viewer roles
  IF get_user_role() NOT IN ('owner', 'viewer') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  today_start := date_trunc('day', NOW() AT TIME ZONE 'UTC');
  yesterday_start := today_start - INTERVAL '1 day';

  RETURN QUERY
  SELECT
    COALESCE(SUM(CASE WHEN o.created_at >= today_start THEN o.total ELSE 0 END), 0)::NUMERIC,
    COALESCE(SUM(CASE WHEN o.created_at >= yesterday_start AND o.created_at < today_start THEN o.total ELSE 0 END), 0)::NUMERIC
  FROM orders o;
END;
$$;

-- Grant execute to authenticated users (function checks role internally)
GRANT EXECUTE ON FUNCTION get_todays_pulse_revenue TO authenticated;

-- ================================================
-- 2. RPC for Revenue Chart data (viewer-safe)
-- Returns daily revenue aggregates for the last N days
-- ================================================

CREATE OR REPLACE FUNCTION get_daily_revenue(num_days INTEGER DEFAULT 30)
RETURNS TABLE (
  date DATE,
  revenue NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  start_date DATE;
BEGIN
  -- Only allow owner and viewer roles
  IF get_user_role() NOT IN ('owner', 'viewer') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  start_date := CURRENT_DATE - num_days;

  -- Generate date series and LEFT JOIN with orders to include zero-revenue days
  RETURN QUERY
  SELECT
    d.date::DATE,
    COALESCE(SUM(o.total), 0)::NUMERIC as revenue
  FROM generate_series(start_date, CURRENT_DATE, '1 day'::interval) AS d(date)
  LEFT JOIN orders o ON DATE(o.created_at) = d.date::DATE
  GROUP BY d.date
  ORDER BY d.date;
END;
$$;

-- Grant execute to authenticated users (function checks role internally)
GRANT EXECUTE ON FUNCTION get_daily_revenue TO authenticated;
