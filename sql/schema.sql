CREATE TABLE IF NOT EXISTS ingredients (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  unit        TEXT NOT NULL,                       -- gram, ml, butir, pcs, dll
  pack_size   NUMERIC(14,3) NOT NULL CHECK (pack_size > 0),   -- isi per kemasan beli
  pack_price  NUMERIC(14,2) NOT NULL CHECK (pack_price >= 0), -- harga per kemasan
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id             SERIAL PRIMARY KEY,
  name           TEXT NOT NULL,
  yield_qty      NUMERIC(14,3) NOT NULL DEFAULT 1 CHECK (yield_qty > 0), -- hasil per batch
  yield_unit     TEXT NOT NULL DEFAULT 'pcs',
  labor_cost     NUMERIC(14,2) NOT NULL DEFAULT 0,  -- tenaga kerja per batch
  overhead_cost  NUMERIC(14,2) NOT NULL DEFAULT 0,  -- gas/listrik/dll per batch
  packaging_cost NUMERIC(14,2) NOT NULL DEFAULT 0,  -- kemasan per unit hasil
  selling_price  NUMERIC(14,2) NOT NULL DEFAULT 0,  -- harga jual per unit
  target_margin  NUMERIC(5,2)  NOT NULL DEFAULT 40, -- target margin (%)
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipe_items (
  id             SERIAL PRIMARY KEY,
  product_id     INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  ingredient_id  INT NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
  qty            NUMERIC(14,3) NOT NULL CHECK (qty > 0),
  UNIQUE (product_id, ingredient_id)
);

-- Satuan yang dipakai di resep (kosong = sama dengan satuan bahan)
ALTER TABLE recipe_items ADD COLUMN IF NOT EXISTS unit TEXT;
