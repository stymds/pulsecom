-- Pulsecom Seed Data
-- Run this after creating the demo accounts in Supabase Auth

-- ================================================
-- DEMO PROFILES
-- Note: First create these users in Supabase Auth Dashboard:
-- owner@pulsecom.demo / demo1234
-- admin@pulsecom.demo / demo1234
-- staff@pulsecom.demo / demo1234
-- viewer@pulsecom.demo / demo1234
--
-- Then update the UUIDs below with the actual auth.users IDs
-- ================================================

-- INSERT INTO profiles (id, email, name, role) VALUES
-- ('OWNER_UUID_HERE', 'owner@pulsecom.demo', 'Alex Owner', 'owner'),
-- ('ADMIN_UUID_HERE', 'admin@pulsecom.demo', 'Jordan Admin', 'admin'),
-- ('STAFF_UUID_HERE', 'staff@pulsecom.demo', 'Morgan Staff', 'staff'),
-- ('VIEWER_UUID_HERE', 'viewer@pulsecom.demo', 'Casey Viewer', 'viewer');

-- ================================================
-- CATEGORIES
-- ================================================

INSERT INTO categories (name, slug, description, is_active) VALUES
('Electronics', 'electronics', 'Gadgets and electronic devices', true),
('Clothing', 'clothing', 'Apparel and fashion items', true),
('Home & Garden', 'home-garden', 'Home decor and garden supplies', true),
('Sports & Outdoors', 'sports-outdoors', 'Sports equipment and outdoor gear', true),
('Beauty & Health', 'beauty-health', 'Beauty products and health items', true),
('Books & Media', 'books-media', 'Books and digital media', true),
('Toys & Games', 'toys-games', 'Toys and games for all ages', true),
('Food & Beverages', 'food-beverages', 'Gourmet food and drinks', true),
('Office Supplies', 'office-supplies', 'Office and stationery items', true),
('Automotive', 'automotive', 'Car accessories and parts', true);

-- ================================================
-- PRODUCTS (sample - full list in CSV)
-- ================================================

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Wireless Earbuds Pro', 'wireless-earbuds-pro', 'Premium wireless earbuds with noise cancellation', 79.99, 35.00, 'WEP-001', true
FROM categories c WHERE c.slug = 'electronics';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Smart Watch Elite', 'smart-watch-elite', 'Advanced fitness tracking smartwatch', 199.99, 85.00, 'SWE-001', true
FROM categories c WHERE c.slug = 'electronics';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Bluetooth Speaker', 'bluetooth-speaker', 'Portable waterproof speaker', 49.99, 22.00, 'BTS-001', true
FROM categories c WHERE c.slug = 'electronics';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Premium Cotton Tee', 'premium-cotton-tee', 'Soft 100% organic cotton t-shirt', 34.99, 12.00, 'PCT-001', true
FROM categories c WHERE c.slug = 'clothing';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Denim Jacket Classic', 'denim-jacket-classic', 'Timeless denim jacket', 89.99, 40.00, 'DJC-001', true
FROM categories c WHERE c.slug = 'clothing';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Yoga Mat Pro', 'yoga-mat-pro', 'Non-slip premium yoga mat', 44.99, 18.00, 'YMP-001', true
FROM categories c WHERE c.slug = 'sports-outdoors';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'LED Desk Lamp', 'led-desk-lamp', 'Adjustable modern desk lamp', 59.99, 25.00, 'LDL-001', true
FROM categories c WHERE c.slug = 'home-garden';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Face Serum Vitamin C', 'face-serum-vitamin-c', 'Brightening vitamin C serum', 39.99, 15.00, 'FSV-001', true
FROM categories c WHERE c.slug = 'beauty-health';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Coffee Beans Premium', 'coffee-beans-premium', 'Single origin arabica', 24.99, 10.00, 'CBP-001', true
FROM categories c WHERE c.slug = 'food-beverages';

INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT c.id, 'Dash Cam HD', 'dash-cam-hd', '1080p front and rear camera', 99.99, 42.00, 'DCH-001', true
FROM categories c WHERE c.slug = 'automotive';

-- ================================================
-- PRODUCT VARIANTS
-- ================================================

-- Wireless Earbuds Pro variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Black', 'WEP-001-BLK', 79.99, 45, 10 FROM products p WHERE p.slug = 'wireless-earbuds-pro';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'White', 'WEP-001-WHT', 79.99, 32, 10 FROM products p WHERE p.slug = 'wireless-earbuds-pro';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Navy', 'WEP-001-NVY', 84.99, 8, 10 FROM products p WHERE p.slug = 'wireless-earbuds-pro';

-- Smart Watch Elite variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Silver 40mm', 'SWE-001-S40', 199.99, 25, 8 FROM products p WHERE p.slug = 'smart-watch-elite';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Black 40mm', 'SWE-001-B40', 199.99, 30, 8 FROM products p WHERE p.slug = 'smart-watch-elite';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Silver 44mm', 'SWE-001-S44', 229.99, 5, 8 FROM products p WHERE p.slug = 'smart-watch-elite';

-- Bluetooth Speaker variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Black', 'BTS-001-BLK', 49.99, 60, 15 FROM products p WHERE p.slug = 'bluetooth-speaker';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Blue', 'BTS-001-BLU', 49.99, 45, 15 FROM products p WHERE p.slug = 'bluetooth-speaker';

-- Premium Cotton Tee variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'White S', 'PCT-001-WS', 34.99, 40, 10 FROM products p WHERE p.slug = 'premium-cotton-tee';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'White M', 'PCT-001-WM', 34.99, 55, 10 FROM products p WHERE p.slug = 'premium-cotton-tee';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Black M', 'PCT-001-BM', 34.99, 6, 10 FROM products p WHERE p.slug = 'premium-cotton-tee';

-- Denim Jacket variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'S', 'DJC-001-S', 89.99, 20, 5 FROM products p WHERE p.slug = 'denim-jacket-classic';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'M', 'DJC-001-M', 89.99, 28, 5 FROM products p WHERE p.slug = 'denim-jacket-classic';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'L', 'DJC-001-L', 89.99, 25, 5 FROM products p WHERE p.slug = 'denim-jacket-classic';

-- Yoga Mat variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Purple', 'YMP-001-PRP', 44.99, 55, 15 FROM products p WHERE p.slug = 'yoga-mat-pro';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Blue', 'YMP-001-BLU', 44.99, 48, 15 FROM products p WHERE p.slug = 'yoga-mat-pro';

-- LED Desk Lamp variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'White', 'LDL-001-WHT', 59.99, 40, 10 FROM products p WHERE p.slug = 'led-desk-lamp';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Black', 'LDL-001-BLK', 59.99, 7, 10 FROM products p WHERE p.slug = 'led-desk-lamp';

-- Face Serum variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, '30ml', 'FSV-001-30', 39.99, 65, 15 FROM products p WHERE p.slug = 'face-serum-vitamin-c';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, '50ml', 'FSV-001-50', 54.99, 45, 15 FROM products p WHERE p.slug = 'face-serum-vitamin-c';

-- Coffee Beans variants
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, '250g', 'CBP-001-250', 24.99, 70, 18 FROM products p WHERE p.slug = 'coffee-beans-premium';
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, '500g', 'CBP-001-500', 44.99, 9, 15 FROM products p WHERE p.slug = 'coffee-beans-premium';

-- Dash Cam variant
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT p.id, 'Standard', 'DCH-001-STD', 99.99, 25, 6 FROM products p WHERE p.slug = 'dash-cam-hd';

-- ================================================
-- CUSTOMERS (sample)
-- ================================================

INSERT INTO customers (email, name, phone, total_orders, total_spent) VALUES
('john.doe@email.com', 'John Doe', '+1-555-0101', 12, 1450.00),
('jane.smith@email.com', 'Jane Smith', '+1-555-0102', 8, 920.50),
('michael.johnson@email.com', 'Michael Johnson', '+1-555-0103', 15, 2100.00),
('emily.williams@email.com', 'Emily Williams', '+1-555-0104', 5, 650.00),
('david.brown@email.com', 'David Brown', '+1-555-0105', 22, 3200.00),
('sarah.davis@email.com', 'Sarah Davis', '+1-555-0106', 3, 280.00),
('chris.wilson@email.com', 'Chris Wilson', '+1-555-0107', 9, 1100.00),
('amanda.martinez@email.com', 'Amanda Martinez', '+1-555-0108', 7, 890.00),
('james.taylor@email.com', 'James Taylor', '+1-555-0109', 18, 2500.00),
('jessica.anderson@email.com', 'Jessica Anderson', '+1-555-0110', 4, 520.00),
('robert.thomas@email.com', 'Robert Thomas', '+1-555-0111', 11, 1380.00),
('ashley.jackson@email.com', 'Ashley Jackson', '+1-555-0112', 6, 750.00),
('william.white@email.com', 'William White', '+1-555-0113', 14, 1900.00),
('stephanie.harris@email.com', 'Stephanie Harris', '+1-555-0114', 2, 180.00),
('daniel.clark@email.com', 'Daniel Clark', '+1-555-0115', 10, 1250.00),
('nicole.lewis@email.com', 'Nicole Lewis', '+1-555-0116', 8, 980.00),
('matthew.robinson@email.com', 'Matthew Robinson', '+1-555-0117', 16, 2200.00),
('jennifer.walker@email.com', 'Jennifer Walker', '+1-555-0118', 5, 600.00),
('anthony.young@email.com', 'Anthony Young', '+1-555-0119', 13, 1650.00),
('elizabeth.allen@email.com', 'Elizabeth Allen', '+1-555-0120', 7, 850.00);

-- ================================================
-- ORDERS (sample - generates 50 orders over past 6 months)
-- ================================================

DO $$
DECLARE
    customer_rec RECORD;
    product_rec RECORD;
    variant_rec RECORD;
    order_id UUID;
    order_num TEXT;
    order_date TIMESTAMPTZ;
    order_status TEXT;
    payment_status TEXT;
    subtotal DECIMAL(10,2);
    tax DECIMAL(10,2);
    shipping DECIMAL(10,2);
    total DECIMAL(10,2);
    statuses TEXT[] := ARRAY['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'delivered', 'delivered'];
    payment_statuses TEXT[] := ARRAY['pending', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid'];
    i INTEGER;
    item_count INTEGER;
    j INTEGER;
BEGIN
    FOR i IN 1..50 LOOP
        -- Select random customer
        SELECT * INTO customer_rec FROM customers ORDER BY random() LIMIT 1;

        -- Generate order date (within last 6 months)
        order_date := NOW() - (random() * INTERVAL '180 days');

        -- Generate order number
        order_num := 'ORD-' || TO_CHAR(order_date, 'YYYY') || '-' || LPAD(i::TEXT, 4, '0');

        -- Random status
        order_status := statuses[1 + floor(random() * array_length(statuses, 1))::INTEGER];
        payment_status := payment_statuses[1 + floor(random() * array_length(payment_statuses, 1))::INTEGER];

        -- Create order
        subtotal := 0;
        order_id := gen_random_uuid();

        INSERT INTO orders (id, order_number, customer_id, status, payment_status, payment_method, subtotal, tax, shipping, discount, total, created_at)
        VALUES (order_id, order_num, customer_rec.id, order_status, payment_status, 'credit_card', 0, 0, 5.99, 0, 0, order_date);

        -- Add 1-4 items to order
        item_count := 1 + floor(random() * 4)::INTEGER;

        FOR j IN 1..item_count LOOP
            SELECT pv.*, p.name as product_name INTO variant_rec
            FROM product_variants pv
            JOIN products p ON p.id = pv.product_id
            ORDER BY random()
            LIMIT 1;

            INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_name, quantity, unit_price, total_price)
            VALUES (
                order_id,
                variant_rec.product_id,
                variant_rec.id,
                variant_rec.product_name,
                variant_rec.name,
                1 + floor(random() * 3)::INTEGER,
                variant_rec.price,
                variant_rec.price * (1 + floor(random() * 3)::INTEGER)
            );

            subtotal := subtotal + variant_rec.price * (1 + floor(random() * 3)::INTEGER);
        END LOOP;

        -- Update order totals
        tax := subtotal * 0.08;
        shipping := 5.99;
        total := subtotal + tax + shipping;

        UPDATE orders SET subtotal = subtotal, tax = tax, total = total WHERE id = order_id;
    END LOOP;
END $$;

-- ================================================
-- EXPENSES
-- ================================================

INSERT INTO expenses (category, amount, description, date) VALUES
('rent', 2500.00, 'Monthly office rent', '2025-01-01'),
('utilities', 350.00, 'Electricity and water', '2025-01-05'),
('marketing', 1200.00, 'Facebook Ads Campaign', '2025-01-08'),
('shipping', 450.00, 'Carrier bulk payment', '2025-01-10'),
('payroll', 8500.00, 'Staff salaries', '2025-01-15'),
('supplies', 280.00, 'Packaging materials', '2025-01-18'),
('software', 199.00, 'Analytics subscription', '2025-01-20'),
('marketing', 800.00, 'Instagram promotion', '2025-01-22'),
('rent', 2500.00, 'Monthly office rent', '2025-02-01'),
('utilities', 320.00, 'Electricity and water', '2025-02-05'),
('marketing', 1500.00, 'Google Ads Campaign', '2025-02-08'),
('payroll', 8500.00, 'Staff salaries', '2025-02-15'),
('supplies', 350.00, 'Packaging materials', '2025-02-18'),
('software', 99.00, 'Email service', '2025-02-20');

-- ================================================
-- Update customer stats based on actual orders
-- ================================================

UPDATE customers c SET
    total_orders = (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id),
    total_spent = COALESCE((SELECT SUM(total) FROM orders o WHERE o.customer_id = c.id), 0);
