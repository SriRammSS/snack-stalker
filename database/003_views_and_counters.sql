-- ============================================================
-- UMD Snack Stocker — Migration 003
-- Add dispensing counters + inventory views
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- 1. ADD total_dispensed TO snacks TABLE
--    Tracks how many units of each snack have been sold overall.
--    Incremented atomically on every vend.
-- ──────────────────────────────────────────────────────────────
ALTER TABLE snacks
    ADD COLUMN IF NOT EXISTS total_dispensed INT NOT NULL DEFAULT 0;

COMMENT ON COLUMN snacks.total_dispensed IS 'Running total of units dispensed across all machines';

-- Backfill from existing transactions
UPDATE snacks s
SET total_dispensed = COALESCE(sub.cnt, 0)
FROM (
    SELECT snack_id, COUNT(*) AS cnt
    FROM transactions
    GROUP BY snack_id
) sub
WHERE s.id = sub.snack_id;


-- ──────────────────────────────────────────────────────────────
-- 2. VIEW: building_inventory_view
--    Shows every slot in every machine in every building
--    with snack details and current stock.
--    This is the "which building has what items" view.
-- ──────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW building_inventory_view AS
SELECT
    b.id            AS building_id,
    b.name          AS building_name,
    b.short_name    AS building_short,
    vm.id           AS machine_id,
    vm.machine_number,
    vm.floor_location,
    vs.slot_code,
    s.id            AS snack_id,
    s.name          AS snack_name,
    s.emoji,
    s.category,
    vs.price,
    vs.stock        AS current_stock,
    vs.max_stock,
    CASE
        WHEN vs.stock = 0          THEN 'OUT_OF_STOCK'
        WHEN vs.stock <= 3         THEN 'LOW'
        WHEN vs.stock >= vs.max_stock THEN 'FULL'
        ELSE 'OK'
    END             AS stock_status
FROM buildings b
JOIN vending_machines vm ON vm.building_id = b.id
JOIN vending_slots vs    ON vs.machine_id  = vm.id
JOIN snacks s            ON s.id           = vs.snack_id
ORDER BY b.name, vm.machine_number, vs.slot_code;

COMMENT ON VIEW building_inventory_view IS
    'Complete inventory breakdown: building → machine → slot → snack with stock status';


-- ──────────────────────────────────────────────────────────────
-- 3. VIEW: snack_summary_view
--    Per-snack aggregate: total stock across all machines,
--    total dispensed, number of machines carrying this snack,
--    and out-of-stock count.
-- ──────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW snack_summary_view AS
SELECT
    s.id                           AS snack_id,
    s.name                         AS snack_name,
    s.emoji,
    s.category,
    s.default_price,
    s.total_dispensed,
    COUNT(vs.id)                   AS total_slots,
    SUM(vs.stock)                  AS total_stock_across_all_machines,
    SUM(vs.max_stock)              AS total_max_stock,
    COUNT(*) FILTER (WHERE vs.stock = 0) AS out_of_stock_slots,
    COUNT(*) FILTER (WHERE vs.stock <= 3 AND vs.stock > 0) AS low_stock_slots,
    ROUND(
        SUM(vs.stock)::NUMERIC / NULLIF(SUM(vs.max_stock), 0) * 100, 1
    )                              AS stock_fill_pct
FROM snacks s
LEFT JOIN vending_slots vs ON vs.snack_id = s.id
GROUP BY s.id, s.name, s.emoji, s.category, s.default_price, s.total_dispensed
ORDER BY s.total_dispensed DESC, s.name;

COMMENT ON VIEW snack_summary_view IS
    'Per-snack overview: total stock across campus, total dispensed, stock health';


-- ──────────────────────────────────────────────────────────────
-- 4. VIEW: building_snack_summary_view
--    Aggregated per-building per-snack stock totals.
--    Shows how much of each snack a building holds across
--    all its machines.
-- ──────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW building_snack_summary_view AS
SELECT
    b.id             AS building_id,
    b.name           AS building_name,
    b.short_name     AS building_short,
    s.id             AS snack_id,
    s.name           AS snack_name,
    s.emoji,
    s.category,
    COUNT(vs.id)     AS machines_carrying,
    SUM(vs.stock)    AS total_stock,
    SUM(vs.max_stock) AS total_max_stock,
    COUNT(*) FILTER (WHERE vs.stock = 0) AS empty_slots
FROM buildings b
JOIN vending_machines vm ON vm.building_id = b.id
JOIN vending_slots vs    ON vs.machine_id  = vm.id
JOIN snacks s            ON s.id           = vs.snack_id
GROUP BY b.id, b.name, b.short_name, s.id, s.name, s.emoji, s.category
ORDER BY b.name, s.name;

COMMENT ON VIEW building_snack_summary_view IS
    'Per-building per-snack aggregate stock — how much of each snack each building has';


-- ──────────────────────────────────────────────────────────────
-- 5. VIEW: building_dispensed_summary_view
--    How many of each snack was dispensed from each building
--    and each machine — driven by the transactions table,
--    so it updates automatically with every vend.
-- ──────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW building_dispensed_summary_view AS
SELECT
    b.id             AS building_id,
    b.name           AS building_name,
    b.short_name     AS building_short,
    vm.id            AS machine_id,
    vm.machine_number,
    vm.floor_location,
    s.id             AS snack_id,
    s.name           AS snack_name,
    s.emoji,
    COUNT(t.id)      AS times_dispensed,
    SUM(t.price)     AS total_revenue,
    MAX(t.vended_at) AS last_dispensed_at
FROM transactions t
JOIN buildings b          ON b.id  = t.building_id
JOIN vending_machines vm  ON vm.id = t.machine_id
JOIN snacks s             ON s.id  = t.snack_id
GROUP BY b.id, b.name, b.short_name, vm.id, vm.machine_number, vm.floor_location,
         s.id, s.name, s.emoji
ORDER BY b.name, vm.machine_number, COUNT(t.id) DESC;

COMMENT ON VIEW building_dispensed_summary_view IS
    'Per-building per-machine dispensing stats — how many of each snack was sold from where';


-- ──────────────────────────────────────────────────────────────
-- VERIFICATION
-- ──────────────────────────────────────────────────────────────
SELECT 'building_inventory_view rows: '        || count(*) FROM building_inventory_view;
SELECT 'snack_summary_view rows: '             || count(*) FROM snack_summary_view;
SELECT 'building_snack_summary_view rows: '    || count(*) FROM building_snack_summary_view;
SELECT 'building_dispensed_summary_view rows: ' || count(*) FROM building_dispensed_summary_view;
