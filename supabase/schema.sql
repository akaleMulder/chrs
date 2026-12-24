-- Family Ledger v3.0.0 — Supabase Cloud Sync Schema
-- Run this entire script once in your Supabase Dashboard -> SQL Editor -> New Query -> Run

CREATE TABLE IF NOT EXISTS public.family_ledger_state (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.family_ledger_state ENABLE ROW LEVEL SECURITY;

-- Allow read/write access via the project's anon key for cross-device family sync.
-- Note: Keep your Supabase URL/key private and do not store sensitive personal data.
DROP POLICY IF EXISTS "Allow family ledger read" ON public.family_ledger_state;
DROP POLICY IF EXISTS "Allow family ledger insert" ON public.family_ledger_state;
DROP POLICY IF EXISTS "Allow family ledger update" ON public.family_ledger_state;

CREATE POLICY "Allow family ledger read"
  ON public.family_ledger_state
  FOR SELECT
  TO anon, authenticated
  USING (id = 'main');

CREATE POLICY "Allow family ledger insert"
  ON public.family_ledger_state
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (id = 'main');

CREATE POLICY "Allow family ledger update"
  ON public.family_ledger_state
  FOR UPDATE
  TO anon, authenticated
  USING (id = 'main')
  WITH CHECK (id = 'main');

-- Optional: enable Realtime broadcasts (app also polls automatically when visible)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.family_ledger_state;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Grant table privileges to anon/authenticated roles
GRANT SELECT, INSERT, UPDATE ON public.family_ledger_state TO anon, authenticated;
