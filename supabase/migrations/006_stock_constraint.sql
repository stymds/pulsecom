-- Add CHECK constraint to prevent negative stock quantities
-- This is a safety net - UI and hook validation should prevent this,
-- but database constraints ensure data integrity

ALTER TABLE product_variants
ADD CONSTRAINT stock_quantity_non_negative
CHECK (stock_quantity >= 0);
