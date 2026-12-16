-- ============================================================================
-- Billzy Multi-Tenant Database Schema & Row-Level Security (RLS)
-- Idempotent PostgreSQL / Supabase Migration Script
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tables & Constraints
-- ----------------------------------------------------------------------------

-- Businesses (1:1 with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  currency_symbol TEXT NOT NULL DEFAULT '₹',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bills
CREATE TABLE IF NOT EXISTS public.bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number BIGINT NOT NULL,
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name_snapshot TEXT NOT NULL,
  customer_phone_snapshot TEXT NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_bills_business_bill_number UNIQUE (business_id, bill_number)
);

-- Bill Items
CREATE TABLE IF NOT EXISTS public.bill_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0)
);

-- ----------------------------------------------------------------------------
-- 2. Indexes for Fast Lookups
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_products_business_id
  ON public.products (business_id);

CREATE INDEX IF NOT EXISTS idx_customers_business_id
  ON public.customers (business_id);

CREATE INDEX IF NOT EXISTS idx_bills_business_id_created_at
  ON public.bills (business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_bills_customer_id
  ON public.bills (customer_id);

CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id
  ON public.bill_items (bill_id);

-- ----------------------------------------------------------------------------
-- 2b. Per-Business Sequential Bill Number Trigger
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.assign_business_bill_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.bill_number IS NULL OR NEW.bill_number <= 0 THEN
    PERFORM pg_advisory_xact_lock(hashtext(NEW.business_id::text));
    SELECT COALESCE(MAX(bill_number), 0) + 1
      INTO NEW.bill_number
      FROM public.bills
      WHERE business_id = NEW.business_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_business_bill_number ON public.bills;
CREATE TRIGGER trg_assign_business_bill_number
  BEFORE INSERT ON public.bills
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_business_bill_number();

-- ----------------------------------------------------------------------------
-- 3. Strict Row-Level Security (RLS)
-- ----------------------------------------------------------------------------

ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bill_items ENABLE ROW LEVEL SECURITY;

-- Policies: public.businesses (auth.uid() = id)
DROP POLICY IF EXISTS "businesses_select_own" ON public.businesses;
CREATE POLICY "businesses_select_own"
  ON public.businesses
  FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "businesses_insert_own" ON public.businesses;
CREATE POLICY "businesses_insert_own"
  ON public.businesses
  FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "businesses_update_own" ON public.businesses;
CREATE POLICY "businesses_update_own"
  ON public.businesses
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "businesses_delete_own" ON public.businesses;
CREATE POLICY "businesses_delete_own"
  ON public.businesses
  FOR DELETE
  USING (auth.uid() = id);

-- Policies: public.products (auth.uid() = business_id)
DROP POLICY IF EXISTS "products_select_own" ON public.products;
CREATE POLICY "products_select_own"
  ON public.products
  FOR SELECT
  USING (auth.uid() = business_id);

DROP POLICY IF EXISTS "products_insert_own" ON public.products;
CREATE POLICY "products_insert_own"
  ON public.products
  FOR INSERT
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "products_update_own" ON public.products;
CREATE POLICY "products_update_own"
  ON public.products
  FOR UPDATE
  USING (auth.uid() = business_id)
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "products_delete_own" ON public.products;
CREATE POLICY "products_delete_own"
  ON public.products
  FOR DELETE
  USING (auth.uid() = business_id);

-- Policies: public.customers (auth.uid() = business_id)
DROP POLICY IF EXISTS "customers_select_own" ON public.customers;
CREATE POLICY "customers_select_own"
  ON public.customers
  FOR SELECT
  USING (auth.uid() = business_id);

DROP POLICY IF EXISTS "customers_insert_own" ON public.customers;
CREATE POLICY "customers_insert_own"
  ON public.customers
  FOR INSERT
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "customers_update_own" ON public.customers;
CREATE POLICY "customers_update_own"
  ON public.customers
  FOR UPDATE
  USING (auth.uid() = business_id)
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "customers_delete_own" ON public.customers;
CREATE POLICY "customers_delete_own"
  ON public.customers
  FOR DELETE
  USING (auth.uid() = business_id);

-- Policies: public.bills (auth.uid() = business_id)
DROP POLICY IF EXISTS "bills_select_own" ON public.bills;
CREATE POLICY "bills_select_own"
  ON public.bills
  FOR SELECT
  USING (auth.uid() = business_id);

DROP POLICY IF EXISTS "bills_insert_own" ON public.bills;
CREATE POLICY "bills_insert_own"
  ON public.bills
  FOR INSERT
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "bills_update_own" ON public.bills;
CREATE POLICY "bills_update_own"
  ON public.bills
  FOR UPDATE
  USING (auth.uid() = business_id)
  WITH CHECK (auth.uid() = business_id);

DROP POLICY IF EXISTS "bills_delete_own" ON public.bills;
CREATE POLICY "bills_delete_own"
  ON public.bills
  FOR DELETE
  USING (auth.uid() = business_id);

-- Policies: public.bill_items (ownership verified via parent public.bills)
DROP POLICY IF EXISTS "bill_items_select_own" ON public.bill_items;
CREATE POLICY "bill_items_select_own"
  ON public.bill_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.bills
      WHERE bills.id = bill_items.bill_id
        AND bills.business_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "bill_items_insert_own" ON public.bill_items;
CREATE POLICY "bill_items_insert_own"
  ON public.bill_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.bills
      WHERE bills.id = bill_items.bill_id
        AND bills.business_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "bill_items_update_own" ON public.bill_items;
CREATE POLICY "bill_items_update_own"
  ON public.bill_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1
      FROM public.bills
      WHERE bills.id = bill_items.bill_id
        AND bills.business_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.bills
      WHERE bills.id = bill_items.bill_id
        AND bills.business_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "bill_items_delete_own" ON public.bill_items;
CREATE POLICY "bill_items_delete_own"
  ON public.bill_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM public.bills
      WHERE bills.id = bill_items.bill_id
        AND bills.business_id = auth.uid()
    )
  );
