-- ============================================================
-- UMD Snack Stocker — Database Schema
-- PostgreSQL 15+
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ──────────────────────────────────────────────────────────────
-- ENUM TYPES
-- ──────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('student', 'admin');

CREATE TYPE snack_category AS ENUM ('chips', 'candy', 'drinks', 'healthy', 'sweet');

CREATE TYPE academic_year AS ENUM ('Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate');

-- ──────────────────────────────────────────────────────────────
-- 1. USERS
-- ──────────────────────────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role            user_role       NOT NULL,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    -- Common
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100)    NOT NULL,
    -- Student-specific (nullable for admins)
    directory_id    VARCHAR(50)     UNIQUE,
    dob             DATE,
    major           VARCHAR(100),
    year            academic_year,
    phone           VARCHAR(20),
    -- Timestamps
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE users IS 'All application users — students and administrators';

-- ──────────────────────────────────────────────────────────────
-- 2. BUILDINGS
-- ──────────────────────────────────────────────────────────────
CREATE TABLE buildings (
    id              VARCHAR(50)     PRIMARY KEY,   -- e.g. 'mckeldin', 'stamp'
    name            VARCHAR(200)    NOT NULL,
    short_name      VARCHAR(50)     NOT NULL,
    -- GeoJSON polygon stored as JSONB for map rendering
    geo_polygon     JSONB,
    -- Metadata
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE buildings IS 'UMD campus buildings that contain vending machines';

-- ──────────────────────────────────────────────────────────────
-- 3. VENDING MACHINES
-- ──────────────────────────────────────────────────────────────
CREATE TABLE vending_machines (
    id              SERIAL          PRIMARY KEY,
    building_id     VARCHAR(50)     NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    machine_number  INT             NOT NULL,  -- 1, 2, 3… within a building
    floor_location  VARCHAR(100),              -- e.g. '1st Floor Lobby'
    is_active       BOOLEAN         NOT NULL DEFAULT true,
    installed_at    TIMESTAMPTZ     NOT NULL DEFAULT now(),
    -- A building cannot have two machines with the same number
    UNIQUE (building_id, machine_number)
);

COMMENT ON TABLE vending_machines IS 'Individual vending machines inside buildings';

-- ──────────────────────────────────────────────────────────────
-- 4. SNACKS (product catalog)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE snacks (
    id              SERIAL          PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL UNIQUE,
    category        snack_category  NOT NULL,
    default_price   NUMERIC(5, 2)   NOT NULL CHECK (default_price >= 0),
    emoji           VARCHAR(10),               -- emoji placeholder for UI
    color           VARCHAR(7),                -- hex color e.g. '#E53E3E'
    image_url       VARCHAR(500),              -- future: real product image
    total_dispensed INT             NOT NULL DEFAULT 0,  -- running count of units sold
    is_active       BOOLEAN         NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE snacks IS 'Master catalog of snack products';
COMMENT ON COLUMN snacks.total_dispensed IS 'Running total of units dispensed across all machines';

-- ──────────────────────────────────────────────────────────────
-- 5. VENDING SLOTS (machine × slot_code × snack + stock)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE vending_slots (
    id              SERIAL          PRIMARY KEY,
    machine_id      INT             NOT NULL REFERENCES vending_machines(id) ON DELETE CASCADE,
    slot_code       VARCHAR(5)      NOT NULL,  -- e.g. 'A1', 'E5'
    snack_id        INT             NOT NULL REFERENCES snacks(id) ON DELETE RESTRICT,
    price           NUMERIC(5, 2)   NOT NULL CHECK (price >= 0),
    stock           INT             NOT NULL DEFAULT 0 CHECK (stock >= 0),
    max_stock       INT             NOT NULL DEFAULT 25 CHECK (max_stock > 0),
    -- Each machine has unique slot codes
    UNIQUE (machine_id, slot_code)
);

COMMENT ON TABLE vending_slots IS 'Slots inside a vending machine — links a snack to a physical position with stock';

-- ──────────────────────────────────────────────────────────────
-- 6. TRANSACTIONS (vend audit log)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE transactions (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    slot_id         INT             NOT NULL REFERENCES vending_slots(id) ON DELETE SET NULL,
    -- Denormalized for fast queries + historical accuracy
    building_id     VARCHAR(50)     NOT NULL REFERENCES buildings(id),
    machine_id      INT             NOT NULL REFERENCES vending_machines(id),
    snack_id        INT             NOT NULL REFERENCES snacks(id),
    slot_code       VARCHAR(5)      NOT NULL,
    snack_name      VARCHAR(100)    NOT NULL,
    price           NUMERIC(5, 2)   NOT NULL CHECK (price >= 0),
    -- Timestamp
    vended_at       TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE transactions IS 'Immutable audit log of every vend event';

-- ──────────────────────────────────────────────────────────────
-- 7. RESTOCK EVENTS (admin stock edits)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE restock_events (
    id              SERIAL          PRIMARY KEY,
    admin_id        UUID            NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    slot_id         INT             NOT NULL REFERENCES vending_slots(id) ON DELETE CASCADE,
    -- What changed
    previous_stock  INT             NOT NULL,
    new_stock       INT             NOT NULL,
    qty_change      INT             NOT NULL,  -- positive = restock, negative = manual removal
    -- Timestamp
    restocked_at    TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE restock_events IS 'Audit log for every admin stock modification';

-- ──────────────────────────────────────────────────────────────
-- 8. SESSIONS (for auth token management — future use)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE sessions (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255)    NOT NULL,
    expires_at      TIMESTAMPTZ     NOT NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now()
);

COMMENT ON TABLE sessions IS 'User session tokens for authentication';

-- ──────────────────────────────────────────────────────────────
-- INDEXES for query performance
-- ──────────────────────────────────────────────────────────────

-- Users
CREATE INDEX idx_users_role              ON users (role);
CREATE INDEX idx_users_directory_id      ON users (directory_id) WHERE directory_id IS NOT NULL;
CREATE INDEX idx_users_email             ON users (email);

-- Vending machines
CREATE INDEX idx_machines_building       ON vending_machines (building_id);

-- Vending slots
CREATE INDEX idx_slots_machine           ON vending_slots (machine_id);
CREATE INDEX idx_slots_snack             ON vending_slots (snack_id);
CREATE INDEX idx_slots_low_stock         ON vending_slots (stock) WHERE stock <= 3;

-- Transactions (analytics-heavy)
CREATE INDEX idx_txn_user                ON transactions (user_id);
CREATE INDEX idx_txn_building            ON transactions (building_id);
CREATE INDEX idx_txn_machine             ON transactions (machine_id);
CREATE INDEX idx_txn_snack               ON transactions (snack_id);
CREATE INDEX idx_txn_vended_at           ON transactions (vended_at DESC);
CREATE INDEX idx_txn_building_time       ON transactions (building_id, vended_at DESC);

-- Restock events
CREATE INDEX idx_restock_slot            ON restock_events (slot_id);
CREATE INDEX idx_restock_admin           ON restock_events (admin_id);
CREATE INDEX idx_restock_time            ON restock_events (restocked_at DESC);

-- Sessions
CREATE INDEX idx_sessions_user           ON sessions (user_id);
CREATE INDEX idx_sessions_expires        ON sessions (expires_at);

-- ──────────────────────────────────────────────────────────────
-- TRIGGER: auto-update updated_at on users table
-- ──────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
