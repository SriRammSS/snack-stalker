-- ============================================================
-- Add Carbon Footprint to Snacks (Sustainability)
-- kg CO2e per unit — based on category & product type
-- ============================================================

ALTER TABLE snacks ADD COLUMN IF NOT EXISTS carbon_kg_per_unit NUMERIC(6, 4) DEFAULT 0.25;

-- Backfill with category-based estimates (kg CO2e per item)
-- Chips: high packaging, processing ~0.35
-- Candy: moderate ~0.28
-- Drinks: water low ~0.08, soda ~0.32
-- Healthy: lower processing ~0.12
-- Sweet: moderate ~0.25
UPDATE snacks SET carbon_kg_per_unit = 0.35 WHERE category = 'chips';
UPDATE snacks SET carbon_kg_per_unit = 0.28 WHERE category = 'candy';
UPDATE snacks SET carbon_kg_per_unit = 0.12 WHERE category = 'healthy';
UPDATE snacks SET carbon_kg_per_unit = 0.25 WHERE category = 'sweet';

-- Drinks: per-product overrides
UPDATE snacks SET carbon_kg_per_unit = 0.32 WHERE name = 'Coca-Cola';
UPDATE snacks SET carbon_kg_per_unit = 0.30 WHERE name = 'Sprite';
UPDATE snacks SET carbon_kg_per_unit = 0.30 WHERE name = 'Dr Pepper';
UPDATE snacks SET carbon_kg_per_unit = 0.28 WHERE name = 'Gatorade Blue';
UPDATE snacks SET carbon_kg_per_unit = 0.08 WHERE name = 'Dasani Water';

-- Healthy items: lower carbon
UPDATE snacks SET carbon_kg_per_unit = 0.10 WHERE name = 'Nature Valley';
UPDATE snacks SET carbon_kg_per_unit = 0.09 WHERE name = 'Trail Mix';
UPDATE snacks SET carbon_kg_per_unit = 0.11 WHERE name = 'Fruit Snacks';
UPDATE snacks SET carbon_kg_per_unit = 0.15 WHERE name = 'Cashews';
UPDATE snacks SET carbon_kg_per_unit = 0.14 WHERE name = 'Dried Mango';
