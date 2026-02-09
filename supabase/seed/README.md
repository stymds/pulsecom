# Seed Data Import Guide

## Overview

This directory contains CSV seed data for the Pulsecom database. The data is designed to be realistic and representative of a real e-commerce operation.

## Why We Need a Special Import Process

**The Problem:**
- CSV files use human-readable **slug references** for relationships (e.g., `category_slug`, `product_slug`)
- Database schema uses **UUID foreign keys** for referential integrity (e.g., `category_id UUID`, `product_id UUID`)

**The Solution:**
- Use temporary/staging tables to import CSVs with slug columns
- Resolve slugs to UUIDs via SQL JOINs
- Insert into final tables with proper UUID relationships

## File Structure

### ✅ Direct Import (No Dependencies)

These files can be imported directly via Supabase Table Editor:

- **categories.csv** (10 rows)
  - Headers match table schema exactly
  - No foreign key dependencies

- **customers.csv**
  - Headers match table schema exactly
  - No foreign key dependencies

- **expenses.csv**
  - Headers match table schema exactly
  - No foreign key dependencies

### ❌ Requires UUID Resolution

These files use slug references and need special handling:

- **products.csv** (50 rows)
  - Uses `category_slug` → needs `category_id` (UUID FK)
  - Must resolve via JOIN with categories table

- **product_variants.csv** (127 rows)
  - Uses `product_slug` → needs `product_id` (UUID FK)
  - Must resolve via JOIN with products table

## Import Instructions

See `TODONEXT.md` **Step 3** for detailed import instructions.

**Quick Start:**
1. Import categories, customers, expenses directly via Table Editor
2. Use `import_seed_data.sql` to import products and variants with UUID resolution

## Data Contents

### Categories (10)
- Electronics
- Clothing
- Home & Garden
- Sports & Outdoors
- Books
- Toys & Games
- Health & Beauty
- Automotive
- Food & Beverages
- Office Supplies

### Products (50)
- Distributed across all 10 categories
- Each product has:
  - Name, slug, description
  - Base price and cost price
  - Unique SKU
  - Active status

### Product Variants (127)
- Multiple variants per product
- Variants represent:
  - Different colors
  - Different sizes
  - Different configurations
- Each variant has:
  - Name (e.g., "Black", "Medium", "128GB")
  - Unique SKU
  - Price (can differ from base product price)
  - Stock quantity
  - Low stock threshold

### Customers
- Realistic customer data
- Includes names, emails, phone numbers

### Expenses
- Sample expense records
- Various categories (rent, utilities, marketing, etc.)

## Why This Design?

**CSV files with slugs:**
- ✅ Human-readable
- ✅ Easy to edit and maintain
- ✅ Version control friendly
- ✅ Can be created/edited in Excel

**Database with UUIDs:**
- ✅ Referential integrity
- ✅ Industry best practice
- ✅ Prevents orphaned records
- ✅ Works with Supabase Row Level Security

**Best of both worlds:**
- Maintain CSVs with readable slugs
- Import with SQL script that resolves to UUIDs
- Database has proper relationships

## Troubleshooting

**If products fail to import:**
- Verify categories were imported first
- Check that category slugs in products.csv match slugs in categories table
- Review import_seed_data.sql for detailed steps

**If variants fail to import:**
- Verify products were imported first
- Check that product slugs in product_variants.csv match slugs in products table
- Ensure no duplicate SKUs

## Schema Reference

```sql
-- Categories (no dependencies)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true
);

-- Products (depends on categories)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id), -- FK to categories
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  cost_price DECIMAL(10,2),
  sku TEXT UNIQUE,
  is_active BOOLEAN DEFAULT true
);

-- Product Variants (depends on products)
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id), -- FK to products
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10
);
```

## Future Maintenance

When adding new seed data:

1. **Adding categories:** Update categories.csv directly
2. **Adding products:** Add to products.csv with `category_slug` reference
3. **Adding variants:** Add to product_variants.csv with `product_slug` reference
4. **Re-import:** Follow the same import process in TODONEXT.md Step 3

The import script handles all UUID resolution automatically.
