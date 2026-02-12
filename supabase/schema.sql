-- ============================================
-- MyShoppe Database Schema
-- Run this SQL in your Supabase SQL Editor
-- ============================================

-- Drop existing policies & tables if re-running
DROP POLICY IF EXISTS "Allow all on settings" ON settings;
DROP POLICY IF EXISTS "Allow all on products" ON products;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS settings;

-- Settings table: stores global fee configuration
CREATE TABLE settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_fee_percent NUMERIC(5,2) DEFAULT 4.0 NOT NULL,
  service_fee_percent NUMERIC(5,2) DEFAULT 4.0 NOT NULL,
  fixed_fee NUMERIC(10,0) DEFAULT 0 NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table: stores all product data
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT,
  stock INTEGER DEFAULT 0 NOT NULL,
  hpp NUMERIC(12,0) NOT NULL,
  target_profit NUMERIC(12,2) NOT NULL,
  profit_type TEXT DEFAULT 'rupiah' NOT NULL CHECK (profit_type IN ('rupiah', 'percentage')),
  selling_price NUMERIC(12,0) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public access (no auth required)
CREATE POLICY "Allow all on settings" ON settings
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on products" ON products
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

-- Seed default settings row
INSERT INTO settings (admin_fee_percent, service_fee_percent, fixed_fee)
VALUES (4.0, 4.0, 0);
