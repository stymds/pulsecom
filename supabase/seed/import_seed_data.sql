-- =====================================================
-- Pulsecom Seed Data Import Script
-- This script imports CSV data and resolves slug references to UUIDs
-- =====================================================
--
-- PROBLEM:
-- CSV files use human-readable slug references (category_slug, product_slug)
-- but the database schema correctly uses UUID foreign keys for referential integrity.
--
-- SOLUTION:
-- Use temporary tables to import CSVs, then JOIN to resolve slugs → UUIDs
--
-- =====================================================

-- =====================================================
-- STEP 1: Import Categories (Direct CSV Import)
-- =====================================================
-- Categories can be imported directly via Supabase Table Editor:
-- 1. Go to Table Editor → "categories" table
-- 2. Click "Insert" → "Import data from CSV"
-- 3. Upload: supabase/seed/categories.csv
-- 4. Click "Import"
--
-- Expected result: 10 categories imported
-- =====================================================

-- =====================================================
-- STEP 2: Create Temporary Table for Products
-- =====================================================
CREATE TEMP TABLE temp_products (
  category_slug TEXT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  cost_price DECIMAL(10,2),
  sku TEXT UNIQUE,
  is_active BOOLEAN DEFAULT true
);

-- =====================================================
-- STEP 3: Import products.csv into temp_products
-- =====================================================
-- Import via Supabase Table Editor:
-- 1. Go to Table Editor
-- 2. Find "temp_products" table (it's temporary, may not show in sidebar)
-- 3. Or use SQL Editor and run:
--
-- COPY temp_products(category_slug, name, slug, description, base_price, cost_price, sku, is_active)
-- FROM '/path/to/products.csv'
-- WITH (FORMAT csv, HEADER true);
--
-- OR manually via Table Editor if temp table is visible
-- =====================================================

-- NOTE: If you cannot import into temp table via UI, use this alternative:
-- Create a permanent staging table, import there, then proceed
--
-- Uncomment these lines if temp table import doesn't work:
--
-- CREATE TABLE staging_products (
--   category_slug TEXT,
--   name TEXT NOT NULL,
--   slug TEXT UNIQUE NOT NULL,
--   description TEXT,
--   base_price DECIMAL(10,2) NOT NULL,
--   cost_price DECIMAL(10,2),
--   sku TEXT UNIQUE,
--   is_active BOOLEAN DEFAULT true
-- );
--
-- Then import products.csv into "staging_products" table via Table Editor
-- Then change temp_products to staging_products in the INSERT below

-- =====================================================
-- STEP 4: Insert into products table with UUID lookup
-- =====================================================
-- This resolves category_slug → category_id (UUID)
INSERT INTO products (category_id, name, slug, description, base_price, cost_price, sku, is_active)
SELECT
  c.id as category_id,
  tp.name,
  tp.slug,
  tp.description,
  tp.base_price,
  tp.cost_price,
  tp.sku,
  tp.is_active
FROM temp_products tp
LEFT JOIN categories c ON c.slug = tp.category_slug;

-- Verify products imported
SELECT COUNT(*) as products_imported FROM products;
-- Expected: 50 products

-- =====================================================
-- STEP 5: Create Temporary Table for Product Variants
-- =====================================================
CREATE TEMP TABLE temp_variants (
  product_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10
);

-- =====================================================
-- STEP 6: Import product_variants.csv into temp_variants
-- =====================================================
-- Import via Supabase Table Editor (same process as step 3)
-- OR use COPY command:
--
-- COPY temp_variants(product_slug, name, sku, price, stock_quantity, low_stock_threshold)
-- FROM '/path/to/product_variants.csv'
-- WITH (FORMAT csv, HEADER true);
-- =====================================================

-- If temp table doesn't work, use staging table:
--
-- CREATE TABLE staging_variants (
--   product_slug TEXT NOT NULL,
--   name TEXT NOT NULL,
--   sku TEXT UNIQUE,
--   price DECIMAL(10,2) NOT NULL,
--   stock_quantity INTEGER DEFAULT 0,
--   low_stock_threshold INTEGER DEFAULT 10
-- );
--
-- Then import product_variants.csv into "staging_variants" via Table Editor
-- Then change temp_variants to staging_variants in the INSERT below

-- =====================================================
-- STEP 7: Insert into product_variants with UUID lookup
-- =====================================================
-- This resolves product_slug → product_id (UUID)
INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, low_stock_threshold)
SELECT
  p.id as product_id,
  tv.name,
  tv.sku,
  tv.price,
  tv.stock_quantity,
  tv.low_stock_threshold
FROM temp_variants tv
INNER JOIN products p ON p.slug = tv.product_slug;

-- Verify variants imported
SELECT COUNT(*) as variants_imported FROM product_variants;
-- Expected: 127 variants

-- =====================================================
-- STEP 8: Import customers.csv and expenses.csv
-- =====================================================
-- These can be imported directly via Supabase Table Editor:
--
-- Customers:
-- 1. Go to Table Editor → "customers" table
-- 2. Click "Insert" → "Import data from CSV"
-- 3. Upload: supabase/seed/customers.csv
--
-- Expenses:
-- 1. Go to Table Editor → "expenses" table
-- 2. Click "Insert" → "Import data from CSV"
-- 3. Upload: supabase/seed/expenses.csv
-- =====================================================

-- =====================================================
-- STEP 9: Cleanup Temporary Tables
-- =====================================================
DROP TABLE IF EXISTS temp_products;
DROP TABLE IF EXISTS temp_variants;

-- If you used staging tables, uncomment these:
-- DROP TABLE IF EXISTS staging_products;
-- DROP TABLE IF EXISTS staging_variants;

-- =====================================================
-- STEP 10: Verify All Imports
-- =====================================================
SELECT 'Categories' as table_name, COUNT(*) as row_count FROM categories
UNION ALL
SELECT 'Products', COUNT(*) FROM products
UNION ALL
SELECT 'Product Variants', COUNT(*) FROM product_variants
UNION ALL
SELECT 'Customers', COUNT(*) FROM customers
UNION ALL
SELECT 'Expenses', COUNT(*) FROM expenses;

-- Expected results:
-- Categories: 10 rows
-- Products: 50 rows
-- Product Variants: 127 rows
-- Customers: varies (check your CSV)
-- Expenses: varies (check your CSV)

-- =====================================================
-- SUCCESS!
-- =====================================================
-- You should now have all seed data imported with correct UUID relationships.
--
-- Next step: Create demo user accounts (see TODONEXT.md Step 4)
-- =====================================================
