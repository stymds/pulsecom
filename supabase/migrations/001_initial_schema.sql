-- Pulsecom Database Schema
-- Run this in your Supabase SQL Editor

-- ================================================
-- TABLES
-- ================================================

-- Users profile (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'admin', 'staff', 'viewer')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  cost_price DECIMAL(10,2),
  sku TEXT UNIQUE,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product Variants (size, color, etc.)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Customer Addresses
CREATE TABLE IF NOT EXISTS customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('billing', 'shipping')),
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  postal_code TEXT,
  country TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method TEXT,
  subtotal DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) DEFAULT 0,
  shipping DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  notes TEXT,
  shipping_address JSONB,
  billing_address JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL
);

-- Inventory Movements
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  type TEXT CHECK (type IN ('purchase', 'sale', 'adjustment', 'return', 'damaged')),
  quantity INTEGER NOT NULL,
  reference TEXT,
  notes TEXT,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expenses (for finances)
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT CHECK (category IN ('rent', 'utilities', 'marketing', 'shipping', 'payroll', 'supplies', 'software', 'other')),
  amount DECIMAL(10,2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Log
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- INDEXES
-- ================================================

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_variant ON inventory_movements(variant_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- ================================================
-- FUNCTIONS
-- ================================================

-- Helper function to get user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function to check if user has minimum role level
CREATE OR REPLACE FUNCTION has_role(required_roles TEXT[])
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = ANY(required_roles)
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- TRIGGERS
-- ================================================

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_customers_updated_at ON customers;
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ================================================
-- ROW LEVEL SECURITY
-- ================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- ================================================
-- RLS POLICIES
-- ================================================

-- Profiles: All authenticated users can read, owners can manage
DROP POLICY IF EXISTS "Profiles viewable by authenticated users" ON profiles;
CREATE POLICY "Profiles viewable by authenticated users"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Owners can manage all profiles" ON profiles;
CREATE POLICY "Owners can manage all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (get_user_role() = 'owner');

-- Categories: Everyone can read, admin+ can modify
DROP POLICY IF EXISTS "Categories viewable by authenticated" ON categories;
CREATE POLICY "Categories viewable by authenticated"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Categories editable by admin+" ON categories;
CREATE POLICY "Categories editable by admin+"
  ON categories FOR ALL
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Products: Staff+ can view, admin+ can modify
DROP POLICY IF EXISTS "Products viewable by staff+" ON products;
CREATE POLICY "Products viewable by staff+"
  ON products FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff', 'viewer'));

DROP POLICY IF EXISTS "Products editable by admin+" ON products;
CREATE POLICY "Products editable by admin+"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('owner', 'admin'));

DROP POLICY IF EXISTS "Products updatable by admin+" ON products;
CREATE POLICY "Products updatable by admin+"
  ON products FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

DROP POLICY IF EXISTS "Products deletable by admin+" ON products;
CREATE POLICY "Products deletable by admin+"
  ON products FOR DELETE
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Product Variants: Same as products
DROP POLICY IF EXISTS "Variants viewable by staff+" ON product_variants;
CREATE POLICY "Variants viewable by staff+"
  ON product_variants FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff', 'viewer'));

DROP POLICY IF EXISTS "Variants editable by admin+" ON product_variants;
CREATE POLICY "Variants editable by admin+"
  ON product_variants FOR ALL
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Customers: Staff+ can view, admin+ can modify
DROP POLICY IF EXISTS "Customers viewable by staff+" ON customers;
CREATE POLICY "Customers viewable by staff+"
  ON customers FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

DROP POLICY IF EXISTS "Customers editable by admin+" ON customers;
CREATE POLICY "Customers editable by admin+"
  ON customers FOR ALL
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Customer Addresses: Same as customers
DROP POLICY IF EXISTS "Addresses viewable by staff+" ON customer_addresses;
CREATE POLICY "Addresses viewable by staff+"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

DROP POLICY IF EXISTS "Addresses editable by admin+" ON customer_addresses;
CREATE POLICY "Addresses editable by admin+"
  ON customer_addresses FOR ALL
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Orders: Staff+ can view, admin+ can modify
DROP POLICY IF EXISTS "Orders viewable by staff+" ON orders;
CREATE POLICY "Orders viewable by staff+"
  ON orders FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

DROP POLICY IF EXISTS "Orders editable by admin+" ON orders;
CREATE POLICY "Orders editable by admin+"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('owner', 'admin'));

DROP POLICY IF EXISTS "Orders updatable by admin+" ON orders;
CREATE POLICY "Orders updatable by admin+"
  ON orders FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Order Items: Same as orders
DROP POLICY IF EXISTS "Order items viewable by staff+" ON order_items;
CREATE POLICY "Order items viewable by staff+"
  ON order_items FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

DROP POLICY IF EXISTS "Order items editable by admin+" ON order_items;
CREATE POLICY "Order items editable by admin+"
  ON order_items FOR ALL
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin'));

-- Inventory Movements: Staff+ can view, admin+ can create
DROP POLICY IF EXISTS "Inventory viewable by staff+" ON inventory_movements;
CREATE POLICY "Inventory viewable by staff+"
  ON inventory_movements FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'admin', 'staff'));

DROP POLICY IF EXISTS "Inventory editable by admin+" ON inventory_movements;
CREATE POLICY "Inventory editable by admin+"
  ON inventory_movements FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('owner', 'admin'));

-- Expenses: Only owner and viewer can see
DROP POLICY IF EXISTS "Expenses viewable by owner/viewer" ON expenses;
CREATE POLICY "Expenses viewable by owner/viewer"
  ON expenses FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('owner', 'viewer'));

DROP POLICY IF EXISTS "Expenses editable by owner only" ON expenses;
CREATE POLICY "Expenses editable by owner only"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() = 'owner');

DROP POLICY IF EXISTS "Expenses updatable by owner only" ON expenses;
CREATE POLICY "Expenses updatable by owner only"
  ON expenses FOR UPDATE
  TO authenticated
  USING (get_user_role() = 'owner');

DROP POLICY IF EXISTS "Expenses deletable by owner only" ON expenses;
CREATE POLICY "Expenses deletable by owner only"
  ON expenses FOR DELETE
  TO authenticated
  USING (get_user_role() = 'owner');

-- Activity Logs: Staff+ can view their own, admin+ can view all
DROP POLICY IF EXISTS "Activity logs viewable" ON activity_logs;
CREATE POLICY "Activity logs viewable"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('owner', 'admin')
    OR user_id = auth.uid()
  );

DROP POLICY IF EXISTS "Activity logs insertable" ON activity_logs;
CREATE POLICY "Activity logs insertable"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);
