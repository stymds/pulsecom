-- Pulsecom RLS Policy Updates
-- This migration updates role-based access control policies

-- ================================================
-- 1. ALLOW STAFF TO UPDATE ORDERS (Process Orders)
-- ================================================

-- Drop existing policy
DROP POLICY IF EXISTS "Orders updatable by admin+" ON orders;

-- Create new policy including staff
CREATE POLICY "Orders updatable by staff+"
  ON orders FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

-- ================================================
-- 2. REMOVE VIEWER FROM PRODUCTS ACCESS
-- ================================================

-- Drop existing policy
DROP POLICY IF EXISTS "Products viewable by staff+" ON products;

-- Create new policy WITHOUT viewer
CREATE POLICY "Products viewable by staff+"
  ON products FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

-- Same for variants
DROP POLICY IF EXISTS "Variants viewable by staff+" ON product_variants;

CREATE POLICY "Variants viewable by staff+"
  ON product_variants FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

-- ================================================
-- 3. CREATE SECURE REVENUE FUNCTION FOR VIEWERS
-- ================================================

-- Function returns aggregated revenue without exposing individual orders
-- This allows viewers to see financial metrics without accessing order details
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
SECURITY DEFINER  -- Runs with elevated privileges
AS $$
BEGIN
  -- Only allow owner and viewer roles
  IF get_user_role() NOT IN ('owner', 'viewer') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(SUM(o.total), 0)::NUMERIC as total_revenue,
    COUNT(*)::BIGINT as total_orders,
    COALESCE(AVG(o.total), 0)::NUMERIC as avg_order_value
  FROM orders o
  WHERE
    (start_date IS NULL OR o.created_at >= start_date)
    AND (end_date IS NULL OR o.created_at <= end_date);
END;
$$;

-- Grant execute to authenticated users (function checks role internally)
GRANT EXECUTE ON FUNCTION get_revenue_summary TO authenticated;
