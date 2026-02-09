-- =====================================================
-- Migration: 004_notifications.sql
-- Purpose: Create notifications system with automatic triggers
-- =====================================================

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('order_placed', 'order_status', 'low_stock', 'payment_received', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_url TEXT,              -- e.g., "/orders/uuid-here"
  entity_type TEXT,           -- e.g., "order", "product_variant"
  entity_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient queries
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users see only their own notifications
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can delete own notifications" ON notifications
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Allow system/triggers to insert notifications for any user
CREATE POLICY "System can insert notifications" ON notifications
  FOR INSERT TO authenticated WITH CHECK (true);

-- =====================================================
-- Helper function to get users by role
-- =====================================================
CREATE OR REPLACE FUNCTION get_users_by_roles(roles TEXT[])
RETURNS TABLE(user_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT id FROM profiles
  WHERE role = ANY(roles) AND is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Trigger: Notify on new order placed
-- Notifies staff, admin, and owner roles
-- =====================================================
CREATE OR REPLACE FUNCTION notify_order_placed()
RETURNS TRIGGER AS $$
DECLARE
  customer_name TEXT;
  r RECORD;
BEGIN
  -- Get customer name
  SELECT name INTO customer_name FROM customers WHERE id = NEW.customer_id;

  -- Notify staff, admin, and owner
  FOR r IN SELECT * FROM get_users_by_roles(ARRAY['staff', 'admin', 'owner'])
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link_url, entity_type, entity_id)
    VALUES (
      r.user_id,
      'order_placed',
      'New order received',
      format('Order %s from %s - $%s', NEW.order_number, COALESCE(customer_name, 'Guest'), NEW.total::TEXT),
      format('/orders/%s', NEW.id),
      'order',
      NEW.id
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_order_placed
  AFTER INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION notify_order_placed();

-- =====================================================
-- Trigger: Notify on order status change
-- Notifies staff, admin, and owner roles
-- =====================================================
CREATE OR REPLACE FUNCTION notify_order_status_change()
RETURNS TRIGGER AS $$
DECLARE
  r RECORD;
BEGIN
  -- Only trigger if status actually changed
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  -- Notify staff, admin, and owner
  FOR r IN SELECT * FROM get_users_by_roles(ARRAY['staff', 'admin', 'owner'])
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link_url, entity_type, entity_id)
    VALUES (
      r.user_id,
      'order_status',
      format('Order %s status updated', NEW.order_number),
      format('Status changed from %s to %s', OLD.status, NEW.status),
      format('/orders/%s', NEW.id),
      'order',
      NEW.id
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_order_status_change
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION notify_order_status_change();

-- =====================================================
-- Trigger: Notify on payment received
-- Notifies owner and viewer roles (finance access)
-- =====================================================
CREATE OR REPLACE FUNCTION notify_payment_received()
RETURNS TRIGGER AS $$
DECLARE
  r RECORD;
BEGIN
  -- Only trigger when payment changes to 'paid'
  IF OLD.payment_status = 'paid' OR NEW.payment_status != 'paid' THEN
    RETURN NEW;
  END IF;

  -- Notify owner and viewer (finance roles)
  FOR r IN SELECT * FROM get_users_by_roles(ARRAY['owner', 'viewer'])
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link_url, entity_type, entity_id)
    VALUES (
      r.user_id,
      'payment_received',
      'Payment received',
      format('Order %s payment confirmed - $%s', NEW.order_number, NEW.total::TEXT),
      format('/orders/%s', NEW.id),
      'order',
      NEW.id
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_payment_received
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION notify_payment_received();

-- =====================================================
-- Trigger: Notify on low stock
-- Notifies staff, admin, and owner when stock drops below threshold
-- =====================================================
CREATE OR REPLACE FUNCTION notify_low_stock()
RETURNS TRIGGER AS $$
DECLARE
  product_name TEXT;
  variant_sku TEXT;
  r RECORD;
BEGIN
  -- Only trigger when stock drops to or below threshold
  -- and wasn't already below threshold before
  IF NEW.stock_quantity > NEW.low_stock_threshold THEN
    RETURN NEW;
  END IF;

  IF OLD.stock_quantity <= OLD.low_stock_threshold THEN
    RETURN NEW;
  END IF;

  -- Get product and variant info
  SELECT p.name, pv.sku INTO product_name, variant_sku
  FROM product_variants pv
  JOIN products p ON p.id = pv.product_id
  WHERE pv.id = NEW.id;

  -- Notify staff, admin, and owner
  FOR r IN SELECT * FROM get_users_by_roles(ARRAY['staff', 'admin', 'owner'])
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link_url, entity_type, entity_id)
    VALUES (
      r.user_id,
      'low_stock',
      'Low stock alert',
      format('%s (%s) is running low (%s items left)',
        COALESCE(product_name, 'Product'),
        COALESCE(variant_sku, NEW.name),
        NEW.stock_quantity::TEXT),
      '/inventory',
      'product_variant',
      NEW.id
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_low_stock
  AFTER UPDATE ON product_variants
  FOR EACH ROW
  EXECUTE FUNCTION notify_low_stock();
