-- ============================================================
-- UMD Snack Stocker — Seed Data
-- Matches frontend mock data exactly
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- 1. ADMIN USER  (password: password123 — bcrypt hash)
-- ──────────────────────────────────────────────────────────────
INSERT INTO users (id, role, email, password_hash, first_name, last_name, directory_id)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'admin',
    'admin@umd.edu',
    -- bcrypt hash of 'password123'
    '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK',
    'Admin',
    'Administrator',
    'admin'
);

-- ──────────────────────────────────────────────────────────────
-- 2. BUILDINGS (matching buildings.ts)
-- ──────────────────────────────────────────────────────────────
INSERT INTO buildings (id, name, short_name, latitude, longitude, geo_polygon) VALUES
('mckeldin',            'McKeldin Library',                            'McKeldin',          38.9856, -76.9452,
 '{"type":"Polygon","coordinates":[[[-76.9457,38.9860],[-76.9447,38.9860],[-76.9447,38.9852],[-76.9457,38.9852],[-76.9457,38.9860]]]}'),
('stamp',               'Adele H. Stamp Student Union',               'Stamp',             38.9880, -76.9444,
 '{"type":"Polygon","coordinates":[[[-76.9449,38.9883],[-76.9439,38.9883],[-76.9439,38.9876],[-76.9449,38.9876],[-76.9449,38.9883]]]}'),
('iribe',               'Brendan Iribe Center for Computer Science',  'Iribe Center',      38.9888, -76.9365,
 '{"type":"Polygon","coordinates":[[[-76.9370,38.9891],[-76.9360,38.9891],[-76.9360,38.9884],[-76.9370,38.9884],[-76.9370,38.9891]]]}'),
('eppley',              'Eppley Recreation Center',                    'Eppley Rec',        38.9926, -76.9439,
 '{"type":"Polygon","coordinates":[[[-76.9445,38.9930],[-76.9433,38.9930],[-76.9433,38.9922],[-76.9445,38.9922],[-76.9445,38.9930]]]}'),
('kim',                 'A. James Clark Hall (Kim Building)',          'Kim / Clark Hall',  38.9898, -76.9404,
 '{"type":"Polygon","coordinates":[[[-76.9410,38.9901],[-76.9398,38.9901],[-76.9398,38.9894],[-76.9410,38.9894],[-76.9410,38.9901]]]}'),
('south-campus-dining', 'South Campus Dining Hall',                    '251 North',         38.9910, -76.9461,
 '{"type":"Polygon","coordinates":[[[-76.9467,38.9913],[-76.9455,38.9913],[-76.9455,38.9906],[-76.9467,38.9906],[-76.9467,38.9913]]]}'),
('xfinity',             'XFINITY Center',                              'XFINITY',           38.9949, -76.9418,
 '{"type":"Polygon","coordinates":[[[-76.9425,38.9955],[-76.9410,38.9955],[-76.9410,38.9942],[-76.9425,38.9942],[-76.9425,38.9955]]]}'),
('hornbake',            'Hornbake Library',                            'Hornbake',          38.9864, -76.9435,
 '{"type":"Polygon","coordinates":[[[-76.9440,38.9867],[-76.9430,38.9867],[-76.9430,38.9861],[-76.9440,38.9861],[-76.9440,38.9867]]]}');

-- ──────────────────────────────────────────────────────────────
-- 3. VENDING MACHINES (matching machine counts per building)
-- ──────────────────────────────────────────────────────────────
-- McKeldin: 3 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('mckeldin', 1, '1st Floor Lobby'),
('mckeldin', 2, '2nd Floor Hallway'),
('mckeldin', 3, 'Basement Level');

-- Stamp: 5 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('stamp', 1, '1st Floor Lobby'),
('stamp', 2, '2nd Floor Hallway'),
('stamp', 3, 'Basement Level'),
('stamp', 4, '3rd Floor Lounge'),
('stamp', 5, '1st Floor East Wing');

-- Iribe: 4 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('iribe', 1, '1st Floor Lobby'),
('iribe', 2, '2nd Floor Hallway'),
('iribe', 3, 'Basement Level'),
('iribe', 4, '3rd Floor Lounge');

-- Eppley: 2 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('eppley', 1, '1st Floor Lobby'),
('eppley', 2, '2nd Floor Hallway');

-- Kim: 3 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('kim', 1, '1st Floor Lobby'),
('kim', 2, '2nd Floor Hallway'),
('kim', 3, 'Basement Level');

-- South Campus Dining: 6 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('south-campus-dining', 1, '1st Floor Lobby'),
('south-campus-dining', 2, '2nd Floor Hallway'),
('south-campus-dining', 3, 'Basement Level'),
('south-campus-dining', 4, '3rd Floor Lounge'),
('south-campus-dining', 5, '1st Floor East Wing'),
('south-campus-dining', 6, 'Ground Floor Atrium');

-- XFINITY: 4 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('xfinity', 1, '1st Floor Lobby'),
('xfinity', 2, '2nd Floor Hallway'),
('xfinity', 3, 'Basement Level'),
('xfinity', 4, '3rd Floor Lounge');

-- Hornbake: 2 machines
INSERT INTO vending_machines (building_id, machine_number, floor_location) VALUES
('hornbake', 1, '1st Floor Lobby'),
('hornbake', 2, '2nd Floor Hallway');

-- ──────────────────────────────────────────────────────────────
-- 4. SNACKS (matching snackCatalog.ts)
-- ──────────────────────────────────────────────────────────────
INSERT INTO snacks (id, name, category, default_price, emoji, color) VALUES
-- Row A — Chips
( 1, 'Doritos Nacho',    'chips',   1.75, '🔺', '#E53E3E'),
( 2, 'Lay''s Classic',   'chips',   1.50, '🥔', '#ECC94B'),
( 3, 'Cheetos Puffs',    'chips',   1.75, '🧀', '#ED8936'),
( 4, 'Ruffles',          'chips',   1.75, '🌊', '#4299E1'),
( 5, 'Pringles',         'chips',   2.00, '🥫', '#38A169'),
-- Row B — Candy
( 6, 'Snickers',         'candy',   1.50, '🍫', '#744210'),
( 7, 'KitKat',           'candy',   1.50, '🍫', '#C53030'),
( 8, 'M&M''s',           'candy',   1.25, '🟤', '#2B6CB0'),
( 9, 'Twix',             'candy',   1.50, '🍬', '#B7791F'),
(10, 'Reese''s PB Cup',  'candy',   1.75, '🥜', '#C05621'),
-- Row C — Drinks
(11, 'Coca-Cola',        'drinks',  2.00, '🥤', '#C53030'),
(12, 'Sprite',           'drinks',  2.00, '🍋', '#38A169'),
(13, 'Dr Pepper',        'drinks',  2.00, '🫗', '#6B21A8'),
(14, 'Gatorade Blue',    'drinks',  2.50, '💧', '#2563EB'),
(15, 'Dasani Water',     'drinks',  1.50, '💦', '#0EA5E9'),
-- Row D — Healthy
(16, 'Nature Valley',    'healthy', 1.25, '🌾', '#92400E'),
(17, 'Trail Mix',        'healthy', 2.25, '🥜', '#78350F'),
(18, 'Fruit Snacks',     'healthy', 1.00, '🍇', '#7C3AED'),
(19, 'Cashews',          'healthy', 2.50, '🌰', '#A16207'),
(20, 'Dried Mango',      'healthy', 2.00, '🥭', '#EA580C'),
-- Row E — Sweet
(21, 'Pop-Tarts',        'sweet',   1.50, '🍞', '#DC2626'),
(22, 'Oreos',            'sweet',   1.75, '🍪', '#1E293B'),
(23, 'Skittles',         'sweet',   1.25, '🌈', '#DC2626'),
(24, 'Starburst',        'sweet',   1.25, '🍬', '#EC4899'),
(25, 'Gummy Bears',      'sweet',   1.00, '🐻', '#F59E0B');

-- Reset sequence after explicit IDs
SELECT setval('snacks_id_seq', 25);

-- ──────────────────────────────────────────────────────────────
-- 5. VENDING SLOTS
-- Populate every machine with the standard 25-slot layout (A1–E5)
-- Each machine gets the same snacks in the same positions
-- with the default stock from snackCatalog.ts
-- ──────────────────────────────────────────────────────────────
DO $$
DECLARE
    m RECORD;
    slot_data TEXT[][] := ARRAY[
        -- slot_code, snack_id, price,  stock
        ['A1',  '1', '1.75',  '8'],
        ['A2',  '2', '1.50',  '5'],
        ['A3',  '3', '1.75',  '0'],
        ['A4',  '4', '1.75',  '3'],
        ['A5',  '5', '2.00',  '6'],
        ['B1',  '6', '1.50', '10'],
        ['B2',  '7', '1.50',  '7'],
        ['B3',  '8', '1.25', '12'],
        ['B4',  '9', '1.50',  '0'],
        ['B5', '10', '1.75',  '4'],
        ['C1', '11', '2.00', '15'],
        ['C2', '12', '2.00',  '9'],
        ['C3', '13', '2.00',  '6'],
        ['C4', '14', '2.50',  '0'],
        ['C5', '15', '1.50', '20'],
        ['D1', '16', '1.25',  '4'],
        ['D2', '17', '2.25',  '3'],
        ['D3', '18', '1.00',  '8'],
        ['D4', '19', '2.50',  '2'],
        ['D5', '20', '2.00',  '0'],
        ['E1', '21', '1.50',  '6'],
        ['E2', '22', '1.75',  '9'],
        ['E3', '23', '1.25', '11'],
        ['E4', '24', '1.25',  '7'],
        ['E5', '25', '1.00',  '0']
    ];
    i INT;
BEGIN
    FOR m IN SELECT id FROM vending_machines ORDER BY id LOOP
        FOR i IN 1..array_length(slot_data, 1) LOOP
            INSERT INTO vending_slots (machine_id, slot_code, snack_id, price, stock)
            VALUES (
                m.id,
                slot_data[i][1],
                slot_data[i][2]::INT,
                slot_data[i][3]::NUMERIC,
                slot_data[i][4]::INT
            );
        END LOOP;
    END LOOP;
END $$;

-- ──────────────────────────────────────────────────────────────
-- VERIFICATION QUERIES
-- ──────────────────────────────────────────────────────────────
-- Quick sanity check
SELECT 'Buildings: '   || count(*) FROM buildings;
SELECT 'Machines: '    || count(*) FROM vending_machines;
SELECT 'Snacks: '      || count(*) FROM snacks;
SELECT 'Slots: '       || count(*) FROM vending_slots;
SELECT 'Users: '       || count(*) FROM users;

-- Expect: 8 buildings, 29 machines, 25 snacks, 725 slots (29 machines × 25 slots), 1 admin user
