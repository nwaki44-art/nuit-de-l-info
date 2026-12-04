CREATE TABLE public.explorers (
  user_id uuid PRIMARY KEY,
  display_name text NOT NULL DEFAULT 'NEXORA Explorer' CHECK (char_length(display_name) BETWEEN 1 AND 120),
  saved_discoveries text[] NOT NULL DEFAULT '{}' CHECK (cardinality(saved_discoveries) <= 64),
  bookmarked_rooms text[] NOT NULL DEFAULT '{}' CHECK (cardinality(bookmarked_rooms) <= 20),
  unlocked_anomalies text[] NOT NULL DEFAULT '{}' CHECK (cardinality(unlocked_anomalies) <= 20),
  completed_objectives text[] NOT NULL DEFAULT '{}' CHECK (cardinality(completed_objectives) <= 64),
  last_portal text NOT NULL DEFAULT 'universe' CHECK (last_portal IN ('universe','challenges','studio','admin')),
  last_era text NOT NULL DEFAULT 'present' CHECK (last_era IN ('past','present','future')),
  last_room_id text NOT NULL DEFAULT 'room-ai' CHECK (char_length(last_room_id) <= 64),
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','fr','es','ar')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.explorers TO authenticated;
GRANT ALL ON public.explorers TO service_role;
ALTER TABLE public.explorers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner select" ON public.explorers FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert" ON public.explorers FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner update" ON public.explorers FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner delete" ON public.explorers FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);
CREATE OR REPLACE FUNCTION public.touch_explorers() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); NEW.created_at = OLD.created_at; RETURN NEW; END $$;
CREATE TRIGGER explorers_touch BEFORE UPDATE ON public.explorers FOR EACH ROW EXECUTE FUNCTION public.touch_explorers();