-- Create decks table
CREATE TABLE IF NOT EXISTS public.decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.decks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "decks_select_own" ON public.decks;
DROP POLICY IF EXISTS "decks_insert_own" ON public.decks;
DROP POLICY IF EXISTS "decks_update_own" ON public.decks;
DROP POLICY IF EXISTS "decks_delete_own" ON public.decks;

CREATE POLICY "decks_select_own" ON public.decks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "decks_insert_own" ON public.decks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "decks_update_own" ON public.decks
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "decks_delete_own" ON public.decks
  FOR DELETE USING (auth.uid() = user_id);
