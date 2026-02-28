CREATE TABLE IF NOT EXISTS public.processos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_cliente TEXT NOT NULL,
  telefone TEXT,
  numero_processo TEXT,
  numero_pasta TEXT,
  observacoes TEXT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.processos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own processos"
  ON public.processos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own processos"
  ON public.processos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own processos"
  ON public.processos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own processos"
  ON public.processos FOR DELETE
  USING (auth.uid() = user_id);
