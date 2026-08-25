-- Apply after 001_create_processos.sql. Existing production migrations stay immutable.
DROP POLICY IF EXISTS "Users can view their own processos" ON public.processos;
DROP POLICY IF EXISTS "Users can insert their own processos" ON public.processos;
DROP POLICY IF EXISTS "Users can update their own processos" ON public.processos;
DROP POLICY IF EXISTS "Users can delete their own processos" ON public.processos;

CREATE POLICY "Authenticated users can view their own processos"
  ON public.processos FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Authenticated users can insert their own processos"
  ON public.processos FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Authenticated users can update their own processos"
  ON public.processos FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Authenticated users can delete their own processos"
  ON public.processos FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE INDEX IF NOT EXISTS processos_user_id_idx ON public.processos (user_id);
CREATE INDEX IF NOT EXISTS processos_user_id_created_at_idx
  ON public.processos (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_processos_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS processos_set_updated_at ON public.processos;
CREATE TRIGGER processos_set_updated_at
  BEFORE UPDATE ON public.processos
  FOR EACH ROW EXECUTE FUNCTION public.set_processos_updated_at();
