ALTER TABLE public.pecas
  ADD COLUMN codigo_original TEXT NOT NULL DEFAULT '',
  ADD COLUMN preco NUMERIC(10,2) NULL,
  ADD COLUMN imagem_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN fonte_url TEXT NOT NULL DEFAULT '',
  ADD CONSTRAINT pecas_preco_nonnegative CHECK (preco IS NULL OR preco >= 0);