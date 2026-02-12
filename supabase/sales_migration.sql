-- ============================================
-- MyShoppe Sales Migration
-- Run this SQL in your Supabase SQL Editor
-- (Run AFTER the main schema.sql)
-- ============================================

-- Sales table: records every product sale
CREATE TABLE IF NOT EXISTS sales (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  selling_price NUMERIC(12,0) NOT NULL,
  hpp NUMERIC(12,0) NOT NULL,
  total_revenue NUMERIC(14,0) NOT NULL,
  total_hpp NUMERIC(14,0) NOT NULL,
  total_profit NUMERIC(14,0) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Allow public access
CREATE POLICY "Allow all on sales" ON sales
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

-- Add sold count to products for quick reference
ALTER TABLE products ADD COLUMN IF NOT EXISTS total_sold INTEGER DEFAULT 0 NOT NULL;
