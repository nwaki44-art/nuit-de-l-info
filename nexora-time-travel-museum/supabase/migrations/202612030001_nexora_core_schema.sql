-- NEXORA Time Travel Museum — Complete PostgreSQL Schema & Row Level Security
-- Target Supabase Project: djpljicetvjgujlcdxfw

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  IF TG_OP = 'UPDATE' AND OLD.created_at IS NOT NULL THEN
    NEW.created_at = OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================================
-- 1. EXPLORERS (Authenticated User Passport & Coordinates)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.explorers (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'NEXORA Explorer' CHECK (char_length(display_name) BETWEEN 1 AND 120),
  saved_discoveries text[] NOT NULL DEFAULT '{}' CHECK (cardinality(saved_discoveries) <= 64),
  bookmarked_rooms text[] NOT NULL DEFAULT '{}' CHECK (cardinality(bookmarked_rooms) <= 20),
  unlocked_anomalies text[] NOT NULL DEFAULT '{}' CHECK (cardinality(unlocked_anomalies) <= 20),
  completed_objectives text[] NOT NULL DEFAULT '{}' CHECK (cardinality(completed_objectives) <= 64),
  last_portal text NOT NULL DEFAULT 'universe' CHECK (last_portal IN ('universe', 'challenges', 'studio', 'admin')),
  last_era text NOT NULL DEFAULT 'present' CHECK (last_era IN ('past', 'present', 'future')),
  last_room_id text NOT NULL DEFAULT 'room-ai' CHECK (char_length(last_room_id) <= 64),
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'fr', 'es', 'ar')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.explorers TO authenticated;
GRANT ALL ON public.explorers TO service_role;
ALTER TABLE public.explorers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select" ON public.explorers;
DROP POLICY IF EXISTS "Owner insert" ON public.explorers;
DROP POLICY IF EXISTS "Owner update" ON public.explorers;
DROP POLICY IF EXISTS "Owner delete" ON public.explorers;

CREATE POLICY "Owner select" ON public.explorers
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert" ON public.explorers
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner update" ON public.explorers
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner delete" ON public.explorers
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

DROP TRIGGER IF EXISTS explorers_touch ON public.explorers;
CREATE TRIGGER explorers_touch
  BEFORE UPDATE ON public.explorers
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================
-- 2. MUSEUM ROOMS (Mystery Rooms & 2046 Cinematic Chambers)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.museum_rooms (
  id text PRIMARY KEY,
  index_code text NOT NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL,
  domain text NOT NULL,
  horizon_year text NOT NULL DEFAULT '2046',
  room_type text NOT NULL DEFAULT 'both' CHECK (room_type IN ('mystery', 'cinematic', 'both')),
  cinematic_target_id text,
  motif text NOT NULL,
  theme_color text NOT NULL DEFAULT '#8B5CF6',
  secondary_color text DEFAULT '#38BDF8',
  hero_image text,
  secondary_image text,
  overview text NOT NULL,
  curator_brief text,
  verified_fact text,
  citation text,
  interactive_lab_title text,
  exhibit_ids text[] NOT NULL DEFAULT '{}',
  ambient_freq double precision NOT NULL DEFAULT 110,
  camera_default_pos jsonb NOT NULL DEFAULT '[0, 2.5, 9.5]'::jsonb,
  camera_default_target jsonb NOT NULL DEFAULT '[0, 0.4, 0]'::jsonb,
  secret_discovery jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_museum_rooms_sort ON public.museum_rooms (sort_order, index_code);

GRANT SELECT ON public.museum_rooms TO anon, authenticated;
GRANT ALL ON public.museum_rooms TO service_role;
ALTER TABLE public.museum_rooms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read museum_rooms" ON public.museum_rooms;
CREATE POLICY "Public read museum_rooms" ON public.museum_rooms
  FOR SELECT TO anon, authenticated USING (true);

DROP TRIGGER IF EXISTS museum_rooms_touch ON public.museum_rooms;
CREATE TRIGGER museum_rooms_touch
  BEFORE UPDATE ON public.museum_rooms
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================
-- 3. MUSEUM INSTALLATIONS (Interactive 3D Objects per Room)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.museum_installations (
  id text PRIMARY KEY,
  room_id text NOT NULL REFERENCES public.museum_rooms(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL,
  subtitle text NOT NULL,
  position jsonb NOT NULL DEFAULT '[0, 1, 0]'::jsonb,
  camera_offset jsonb NOT NULL DEFAULT '[0, 1.2, 4]'::jsonb,
  what_is_it text NOT NULL,
  how_it_works text NOT NULL,
  problem_solved text NOT NULL,
  impact_2046 text NOT NULL,
  diagram jsonb NOT NULL DEFAULT '{}'::jsonb,
  specs jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_museum_installations_room ON public.museum_installations (room_id, sort_order);

GRANT SELECT ON public.museum_installations TO anon, authenticated;
GRANT ALL ON public.museum_installations TO service_role;
ALTER TABLE public.museum_installations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read museum_installations" ON public.museum_installations;
CREATE POLICY "Public read museum_installations" ON public.museum_installations
  FOR SELECT TO anon, authenticated USING (true);

DROP TRIGGER IF EXISTS museum_installations_touch ON public.museum_installations;
CREATE TRIGGER museum_installations_touch
  BEFORE UPDATE ON public.museum_installations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================
-- 4. MUSEUM ARCHIVES (Time Machine Verified Exhibits)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.museum_archives (
  id text PRIMARY KEY,
  accession_number text NOT NULL UNIQUE,
  era text NOT NULL CHECK (era IN ('past', 'present', 'future')),
  year_label text NOT NULL,
  title text NOT NULL,
  domain text NOT NULL,
  contributors text NOT NULL,
  summary text NOT NULL,
  scientific_basis text NOT NULL,
  impact text NOT NULL,
  source_citation text NOT NULL,
  accent_hex text NOT NULL DEFAULT '#8B5CF6',
  room_id text REFERENCES public.museum_rooms(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_museum_archives_era ON public.museum_archives (era, sort_order);
CREATE INDEX IF NOT EXISTS idx_museum_archives_room ON public.museum_archives (room_id);

GRANT SELECT ON public.museum_archives TO anon, authenticated;
GRANT ALL ON public.museum_archives TO service_role;
ALTER TABLE public.museum_archives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read museum_archives" ON public.museum_archives;
CREATE POLICY "Public read museum_archives" ON public.museum_archives
  FOR SELECT TO anon, authenticated USING (true);

DROP TRIGGER IF EXISTS museum_archives_touch ON public.museum_archives;
CREATE TRIGGER museum_archives_touch
  BEFORE UPDATE ON public.museum_archives
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================
-- 5. DIGITAL ANOMALIES (Signal Transmissions)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.digital_anomalies (
  id text PRIMARY KEY,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  frequency text NOT NULL,
  origin_era text NOT NULL CHECK (origin_era IN ('past', 'present', 'future')),
  linked_room_id text REFERENCES public.museum_rooms(id) ON DELETE SET NULL,
  target_frequency_val integer NOT NULL DEFAULT 50,
  transmission_text text NOT NULL,
  cipher_hint text NOT NULL,
  decoded_insight text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_digital_anomalies_room ON public.digital_anomalies (linked_room_id);

GRANT SELECT ON public.digital_anomalies TO anon, authenticated;
GRANT ALL ON public.digital_anomalies TO service_role;
ALTER TABLE public.digital_anomalies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read digital_anomalies" ON public.digital_anomalies;
CREATE POLICY "Public read digital_anomalies" ON public.digital_anomalies
  FOR SELECT TO anon, authenticated USING (true);

-- ============================================================
-- 6. VISITOR PROGRESS (Per-Room Visits & Interactive Lab State)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.visitor_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL CHECK (char_length(session_id) BETWEEN 8 AND 128),
  room_id text NOT NULL REFERENCES public.museum_rooms(id) ON DELETE CASCADE,
  era text NOT NULL DEFAULT 'present' CHECK (era IN ('past', 'present', 'future')),
  visited_count integer NOT NULL DEFAULT 1 CHECK (visited_count >= 1),
  lab_state jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed boolean NOT NULL DEFAULT false,
  first_visited_at timestamptz NOT NULL DEFAULT now(),
  last_visited_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_visitor_progress_user_room
  ON public.visitor_progress (user_id, room_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_visitor_progress_session_room
  ON public.visitor_progress (session_id, room_id) WHERE user_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_visitor_progress_session ON public.visitor_progress (session_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.visitor_progress TO authenticated;
GRANT ALL ON public.visitor_progress TO service_role;
ALTER TABLE public.visitor_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select visitor_progress" ON public.visitor_progress;
DROP POLICY IF EXISTS "Owner insert visitor_progress" ON public.visitor_progress;
DROP POLICY IF EXISTS "Owner update visitor_progress" ON public.visitor_progress;
DROP POLICY IF EXISTS "Owner delete visitor_progress" ON public.visitor_progress;

CREATE POLICY "Owner select visitor_progress" ON public.visitor_progress
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert visitor_progress" ON public.visitor_progress
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner update visitor_progress" ON public.visitor_progress
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner delete visitor_progress" ON public.visitor_progress
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

DROP TRIGGER IF EXISTS visitor_progress_touch ON public.visitor_progress;
CREATE TRIGGER visitor_progress_touch
  BEFORE UPDATE ON public.visitor_progress
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================
-- 7. VISITOR DISCOVERIES (Exhibits, Bookmarks, Anomalies, Certificates, Objectives)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.visitor_discoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL CHECK (char_length(session_id) BETWEEN 8 AND 128),
  discovery_type text NOT NULL CHECK (discovery_type IN ('exhibit', 'room_bookmark', 'anomaly', 'secret_certificate', 'objective')),
  target_id text NOT NULL CHECK (char_length(target_id) BETWEEN 1 AND 128),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  discovered_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_visitor_discoveries_user
  ON public.visitor_discoveries (user_id, discovery_type, target_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_visitor_discoveries_session
  ON public.visitor_discoveries (session_id, discovery_type, target_id) WHERE user_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_visitor_discoveries_session ON public.visitor_discoveries (session_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.visitor_discoveries TO authenticated;
GRANT ALL ON public.visitor_discoveries TO service_role;
ALTER TABLE public.visitor_discoveries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select visitor_discoveries" ON public.visitor_discoveries;
DROP POLICY IF EXISTS "Owner insert visitor_discoveries" ON public.visitor_discoveries;
DROP POLICY IF EXISTS "Owner update visitor_discoveries" ON public.visitor_discoveries;
DROP POLICY IF EXISTS "Owner delete visitor_discoveries" ON public.visitor_discoveries;

CREATE POLICY "Owner select visitor_discoveries" ON public.visitor_discoveries
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert visitor_discoveries" ON public.visitor_discoveries
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner update visitor_discoveries" ON public.visitor_discoveries
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner delete visitor_discoveries" ON public.visitor_discoveries
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

-- ============================================================
-- 8. AI CONVERSATIONS & MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL CHECK (char_length(session_id) BETWEEN 8 AND 128),
  room_id text REFERENCES public.museum_rooms(id) ON DELETE SET NULL,
  era text CHECK (era IS NULL OR era IN ('past', 'present', 'future')),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'fr', 'es', 'ar')),
  title text NOT NULL DEFAULT 'NEXORA Curator Session',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_conversations (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_session ON public.ai_conversations (session_id, updated_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select ai_conversations" ON public.ai_conversations;
DROP POLICY IF EXISTS "Owner insert ai_conversations" ON public.ai_conversations;
DROP POLICY IF EXISTS "Owner update ai_conversations" ON public.ai_conversations;
DROP POLICY IF EXISTS "Owner delete ai_conversations" ON public.ai_conversations;

CREATE POLICY "Owner select ai_conversations" ON public.ai_conversations
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert ai_conversations" ON public.ai_conversations
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner update ai_conversations" ON public.ai_conversations
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owner delete ai_conversations" ON public.ai_conversations
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

DROP TRIGGER IF EXISTS ai_conversations_touch ON public.ai_conversations;
CREATE TRIGGER ai_conversations_touch
  BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content text NOT NULL,
  model text,
  room_context jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON public.ai_messages (conversation_id, created_at ASC);

GRANT SELECT, INSERT, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select ai_messages" ON public.ai_messages;
DROP POLICY IF EXISTS "Owner insert ai_messages" ON public.ai_messages;
DROP POLICY IF EXISTS "Owner delete ai_messages" ON public.ai_messages;

CREATE POLICY "Owner select ai_messages" ON public.ai_messages
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Owner insert ai_messages" ON public.ai_messages
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Owner delete ai_messages" ON public.ai_messages
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.user_id = (select auth.uid())));

-- ============================================================
-- 9. CHALLENGES, SUBMISSIONS, PROJECTS, CONTACT REQUESTS, CONFIG
-- ============================================================
CREATE TABLE IF NOT EXISTS public.challenges (
  id text PRIMARY KEY,
  index_code text NOT NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  tagline text NOT NULL,
  partner text NOT NULL,
  edition text NOT NULL,
  source_url text NOT NULL,
  category text NOT NULL,
  difficulty text NOT NULL,
  duration text NOT NULL,
  points integer NOT NULL DEFAULT 500,
  accent_hex text NOT NULL DEFAULT '#8B5CF6',
  overview text NOT NULL,
  scenario text NOT NULL,
  objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
  constraints jsonb NOT NULL DEFAULT '[]'::jsonb,
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_stack jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.challenges TO anon, authenticated;
GRANT ALL ON public.challenges TO service_role;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read challenges" ON public.challenges;
CREATE POLICY "Public read challenges" ON public.challenges
  FOR SELECT TO anon, authenticated USING (true);

DROP TRIGGER IF EXISTS challenges_touch ON public.challenges;
CREATE TRIGGER challenges_touch
  BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.challenge_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_code text NOT NULL UNIQUE,
  challenge_id text NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text,
  author_name text NOT NULL,
  author_email text,
  solution_url text NOT NULL,
  approach_summary text NOT NULL,
  stack text[] NOT NULL DEFAULT '{}',
  ai_review text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_challenge_submissions_challenge ON public.challenge_submissions (challenge_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_challenge_submissions_user ON public.challenge_submissions (user_id);

GRANT SELECT, INSERT ON public.challenge_submissions TO authenticated;
GRANT ALL ON public.challenge_submissions TO service_role;
ALTER TABLE public.challenge_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner select challenge_submissions" ON public.challenge_submissions;
DROP POLICY IF EXISTS "Owner insert challenge_submissions" ON public.challenge_submissions;

CREATE POLICY "Owner select challenge_submissions" ON public.challenge_submissions
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner insert challenge_submissions" ON public.challenge_submissions
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE IF NOT EXISTS public.showcase_projects (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  image text NOT NULL,
  metric text NOT NULL,
  tech text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.showcase_projects TO anon, authenticated;
GRANT ALL ON public.showcase_projects TO service_role;
ALTER TABLE public.showcase_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read showcase_projects" ON public.showcase_projects;
CREATE POLICY "Public read showcase_projects" ON public.showcase_projects
  FOR SELECT TO anon, authenticated USING (true);

DROP TRIGGER IF EXISTS showcase_projects_touch ON public.showcase_projects;
CREATE TRIGGER showcase_projects_touch
  BEFORE UPDATE ON public.showcase_projects
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  company text NOT NULL DEFAULT '',
  service text NOT NULL DEFAULT '',
  package_tier text NOT NULL DEFAULT '',
  budget text NOT NULL DEFAULT '',
  requirements text NOT NULL,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Review', 'Resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON public.contact_requests (status, created_at DESC);

GRANT ALL ON public.contact_requests TO service_role;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;
-- No anon/authenticated direct access to contact_requests (contains PII; accessed strictly via server routes).

DROP TRIGGER IF EXISTS contact_requests_touch ON public.contact_requests;
CREATE TRIGGER contact_requests_touch
  BEFORE UPDATE ON public.contact_requests
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.platform_config (
  id text PRIMARY KEY DEFAULT 'default',
  whatsapp_number text NOT NULL,
  whatsapp_default_message text NOT NULL,
  assistant_welcome text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.platform_config TO anon, authenticated;
GRANT ALL ON public.platform_config TO service_role;
ALTER TABLE public.platform_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read platform_config" ON public.platform_config;
CREATE POLICY "Public read platform_config" ON public.platform_config
  FOR SELECT TO anon, authenticated USING (true);
