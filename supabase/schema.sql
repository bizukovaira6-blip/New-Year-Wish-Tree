-- Community Wish Tree — FINAL Supabase schema
-- Paste the whole file into Supabase Dashboard → SQL Editor → Run (fresh project).
--
-- Guarantees:
--   • Visitors (anon) can only INSERT ornaments — no UPDATE, no DELETE, no direct SELECT.
--   • The public view never exposes secret_wish or the raw user_id (only a SHA-256 owner_hash).
--   • One ornament per browser (UNIQUE user_id) — double-clicks/replays can't spam the tree.
--   • Text and coordinate limits are enforced in the database, not just the UI.

-- 1. Base table
CREATE TABLE public.ornaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id text NOT NULL UNIQUE CHECK (char_length(user_id) BETWEEN 8 AND 64),
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 40),
  shape text NOT NULL CHECK (shape IN ('round', 'custom')),
  quiz_answers jsonb NOT NULL,
  quiz_palette jsonb NOT NULL,
  drawing_data text NOT NULL CHECK (drawing_data LIKE 'data:image/%' AND char_length(drawing_data) < 1500000),
  public_greeting text NOT NULL CHECK (char_length(public_greeting) BETWEEN 1 AND 200),
  secret_wish text NOT NULL CHECK (char_length(secret_wish) BETWEEN 1 AND 300),
  new_year_tale text CHECK (char_length(new_year_tale) <= 1500),
  about_me text CHECK (char_length(about_me) <= 600),
  contact text CHECK (char_length(contact) <= 200),
  pos_x double precision NOT NULL CHECK (pos_x BETWEEN 0 AND 100),
  pos_y double precision NOT NULL CHECK (pos_y BETWEEN 0 AND 100)
);

-- 2. Public read-only view (no secret_wish, no raw user_id)
CREATE VIEW public.public_ornaments AS
SELECT
  id,
  created_at,
  encode(sha256(convert_to(user_id, 'UTF8')), 'hex') AS owner_hash,
  author_name,
  shape,
  quiz_answers,
  quiz_palette,
  drawing_data,
  public_greeting,
  new_year_tale,
  about_me,
  contact,
  pos_x,
  pos_y
FROM public.ornaments;

-- 3. Row Level Security: INSERT only. No UPDATE / DELETE / SELECT policies exist.
ALTER TABLE public.ornaments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert" ON public.ornaments
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(author_name) > 0 AND
    char_length(public_greeting) > 0 AND
    char_length(secret_wish) > 0
  );

-- Belt and braces: also strip the table privileges (Supabase grants them by default).
REVOKE ALL ON public.ornaments FROM anon, authenticated;
GRANT INSERT ON public.ornaments TO anon, authenticated;

REVOKE ALL ON public.public_ornaments FROM anon, authenticated;
GRANT SELECT ON public.public_ornaments TO anon, authenticated;

-- 4. Secret wish RPC — the raw user_id lives only in the author's browser
CREATE OR REPLACE FUNCTION public.get_my_secret_wish(p_user_id text)
RETURNS TABLE (ornament_id uuid, secret_wish text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, secret_wish
  FROM public.ornaments
  WHERE user_id = p_user_id;
$$;

REVOKE EXECUTE ON FUNCTION public.get_my_secret_wish(text) FROM public;
GRANT EXECUTE ON FUNCTION public.get_my_secret_wish(text) TO anon, authenticated;

-- 5. Optional sanity check — should list ONLY INSERT for anon on ornaments:
-- SELECT grantee, privilege_type FROM information_schema.role_table_grants
--   WHERE table_name = 'ornaments' AND grantee IN ('anon','authenticated');
