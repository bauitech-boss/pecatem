CREATE TABLE public.pecas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  fabricante TEXT NOT NULL DEFAULT '',
  categoria TEXT NOT NULL DEFAULT '',
  descricao TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pecas TO anon, authenticated;
ALTER TABLE public.pecas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pecas_select" ON public.pecas FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "pecas_insert" ON public.pecas FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "pecas_update" ON public.pecas FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "pecas_delete" ON public.pecas FOR DELETE TO anon, authenticated USING (true);
INSERT INTO public.pecas (codigo, nome, fabricante, categoria, descricao) VALUES
('FO-4521', 'Filtro de óleo', 'Bosch', 'Filtros', 'Filtro de óleo para motores 1.0 a 2.0 flex.'),
('PF-1180', 'Pastilha de freio dianteira', 'Cobreq', 'Freios', 'Jogo de pastilhas dianteiras com indicador de desgaste.'),
('VL-3302', 'Vela de ignição', 'NGK', 'Ignição', 'Vela de ignição de platina, longa duração.');