-- Revenue Recognition Based on Payment Status
-- Only 'paid' orders count as revenue
-- 'refunded' orders are deducted from revenue
-- 'pending' and 'failed' orders don't affect revenue

-- 1. Update get_revenue_summary()
CREATE OR REPLACE FUNCTION get_revenue_summary(
  start_date TIMESTAMPTZ DEFAULT NULL,
  end_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (
  total_revenue NUMERIC,
  total_orders BIGINT,
  avg_order_value NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only allow owner and viewer roles
  IF get_user_role() NOT IN ('owner', 'viewer') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(SUM(
      CASE
        WHEN o.payment_status = 'paid' THEN o.total
        WHEN o.payment_status = 'refunded' THEN -o.total
        ELSE 0
      END
    ), 0)::NUMERIC as total_revenue,
    COUNT(CASE WHEN o.payment_status = 'paid' THEN 1 END)::BIGINT as total_orders,
    COALESCE(
      AVG(CASE WHEN o.payment_status = 'paid' THEN o.total END),
      0
    )::NUMERIC as avg_order_value
  FROM orders o
  WHERE (start_date IS NULL OR o.created_at >= start_date)
    AND (end_date IS NULL OR o.created_at <= end_date);
END;
$$;

-- 2. Update get_todays_pulse_revenue()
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
    COALESCE(SUM(
      CASE
        WHEN o.created_at >= today_start AND o.payment_status = 'paid' THEN o.total
        WHEN o.created_at >= today_start AND o.payment_status = 'refunded' THEN -o.total
        ELSE 0
      END
    ), 0)::NUMERIC,
    COALESCE(SUM(
      CASE
        WHEN o.created_at >= yesterday_start AND o.created_at < today_start AND o.payment_status = 'paid' THEN o.total
        WHEN o.created_at >= yesterday_start AND o.created_at < today_start AND o.payment_status = 'refunded' THEN -o.total
        ELSE 0
      END
    ), 0)::NUMERIC
  FROM orders o;
END;
$$;

-- 3. Update get_daily_revenue()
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

  RETURN QUERY
  SELECT
    d.date::DATE,
    COALESCE(SUM(
      CASE
        WHEN o.payment_status = 'paid' THEN o.total
        WHEN o.payment_status = 'refunded' THEN -o.total
        ELSE 0
      END
    ), 0)::NUMERIC as revenue
  FROM generate_series(start_date, CURRENT_DATE, '1 day'::interval) AS d(date)
  LEFT JOIN orders o ON DATE(o.created_at) = d.date::DATE
  GROUP BY d.date
  ORDER BY d.date;
END;
$$;
