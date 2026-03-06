-- ============================================================
-- Multi-University Support Migration
-- Adds universities table, links users + buildings, seeds schools
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- 1. UNIVERSITIES TABLE
-- ──────────────────────────────────────────────────────────────
CREATE TABLE universities (
    id              VARCHAR(50)      PRIMARY KEY,
    name            VARCHAR(200)     NOT NULL,
    short_name      VARCHAR(50)      NOT NULL,
    mascot          VARCHAR(100),
    mascot_emoji    VARCHAR(10),
    primary_color   VARCHAR(7)       NOT NULL,
    secondary_color VARCHAR(7)       NOT NULL,
    primary_dark    VARCHAR(7),
    secondary_dark  VARCHAR(7),
    campus_lat      DOUBLE PRECISION NOT NULL,
    campus_lng      DOUBLE PRECISION NOT NULL,
    campus_zoom     INT              NOT NULL DEFAULT 16,
    created_at      TIMESTAMPTZ      NOT NULL DEFAULT now()
);

COMMENT ON TABLE universities IS 'Supported universities with branding and campus coordinates';

-- ──────────────────────────────────────────────────────────────
-- 2. ADD super_admin ROLE
-- ──────────────────────────────────────────────────────────────
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'super_admin';

-- ──────────────────────────────────────────────────────────────
-- 3. SEED UMD AS FIRST UNIVERSITY (must exist before FK backfill)
-- ──────────────────────────────────────────────────────────────
INSERT INTO universities (id, name, short_name, mascot, mascot_emoji, primary_color, secondary_color, primary_dark, secondary_dark, campus_lat, campus_lng, campus_zoom)
VALUES ('umd', 'University of Maryland', 'UMD', 'Terrapins', '🐢', '#E21833', '#FFD200', '#B5102A', '#E6BD00', 38.9897, -76.9426, 16);

-- ──────────────────────────────────────────────────────────────
-- 4. ADD university_id FK TO EXISTING TABLES (nullable first)
-- ──────────────────────────────────────────────────────────────
ALTER TABLE users     ADD COLUMN university_id VARCHAR(50) REFERENCES universities(id);
ALTER TABLE buildings ADD COLUMN university_id VARCHAR(50) REFERENCES universities(id);

-- ──────────────────────────────────────────────────────────────
-- 5. BACKFILL EXISTING DATA → UMD
-- ──────────────────────────────────────────────────────────────
UPDATE users     SET university_id = 'umd' WHERE university_id IS NULL;
UPDATE buildings SET university_id = 'umd' WHERE university_id IS NULL;

-- ──────────────────────────────────────────────────────────────
-- 6. MAKE COLUMNS NOT NULL
-- ──────────────────────────────────────────────────────────────
ALTER TABLE users     ALTER COLUMN university_id SET NOT NULL;
ALTER TABLE buildings ALTER COLUMN university_id SET NOT NULL;

-- ──────────────────────────────────────────────────────────────
-- 7. INDEXES
-- ──────────────────────────────────────────────────────────────
CREATE INDEX idx_users_university     ON users (university_id);
CREATE INDEX idx_buildings_university ON buildings (university_id);

-- ──────────────────────────────────────────────────────────────
-- 8. SEED ADDITIONAL UNIVERSITIES
-- ──────────────────────────────────────────────────────────────
INSERT INTO universities (id, name, short_name, mascot, mascot_emoji, primary_color, secondary_color, primary_dark, secondary_dark, campus_lat, campus_lng, campus_zoom) VALUES
('gatech',   'Georgia Institute of Technology', 'Georgia Tech', 'Yellow Jackets', '🐝', '#B3A369', '#003057', '#9A8A50', '#002040', 33.7756, -84.3963, 16),
('osu',      'The Ohio State University',       'Ohio State',   'Buckeyes',       '🌰', '#BB0000', '#666666', '#990000', '#4D4D4D', 40.0076, -83.0310, 16),
('ucla',     'University of California, Los Angeles', 'UCLA',   'Bruins',         '🐻', '#2774AE', '#FFD100', '#1D5A8C', '#E6BC00', 34.0689, -118.4452, 16),
('utaustin', 'The University of Texas at Austin', 'UT Austin',  'Longhorns',      '🤘', '#BF5700', '#FFFFFF', '#A64900', '#E0E0E0', 30.2849, -97.7341, 16);

-- ──────────────────────────────────────────────────────────────
-- 9. SEED BUILDINGS FOR GEORGIA TECH
-- ──────────────────────────────────────────────────────────────
INSERT INTO buildings (id, name, short_name, latitude, longitude, geo_polygon, university_id) VALUES
('gt-library',   'Price Gilbert Memorial Library',    'Price Gilbert',  33.7742, -84.3958,
 '{"type":"Polygon","coordinates":[[[-84.3963,33.7746],[-84.3953,33.7746],[-84.3953,33.7738],[-84.3963,33.7738],[-84.3963,33.7746]]]}', 'gatech'),
('gt-student',   'John Lewis Student Center',         'Student Center', 33.7735, -84.3985,
 '{"type":"Polygon","coordinates":[[[-84.3990,33.7739],[-84.3980,33.7739],[-84.3980,33.7731],[-84.3990,33.7731],[-84.3990,33.7739]]]}', 'gatech'),
('gt-coc',       'College of Computing',              'CoC',            33.7773, -84.3972,
 '{"type":"Polygon","coordinates":[[[-84.3977,33.7777],[-84.3967,33.7777],[-84.3967,33.7769],[-84.3977,33.7769],[-84.3977,33.7777]]]}', 'gatech'),
('gt-crc',       'Campus Recreation Center',          'CRC',            33.7754, -84.4034,
 '{"type":"Polygon","coordinates":[[[-84.4039,33.7758],[-84.4029,33.7758],[-84.4029,33.7750],[-84.4039,33.7750],[-84.4039,33.7758]]]}', 'gatech'),
('gt-klaus',     'Klaus Advanced Computing Building', 'Klaus',          33.7771, -84.3964,
 '{"type":"Polygon","coordinates":[[[-84.3969,33.7775],[-84.3959,33.7775],[-84.3959,33.7767],[-84.3969,33.7767],[-84.3969,33.7775]]]}', 'gatech');

-- ──────────────────────────────────────────────────────────────
-- 10. SEED BUILDINGS FOR OHIO STATE
-- ──────────────────────────────────────────────────────────────
INSERT INTO buildings (id, name, short_name, latitude, longitude, geo_polygon, university_id) VALUES
('osu-thompson', 'Thompson Library',            'Thompson',      40.0000, -83.0149,
 '{"type":"Polygon","coordinates":[[[-83.0154,40.0004],[-83.0144,40.0004],[-83.0144,39.9996],[-83.0154,39.9996],[-83.0154,40.0004]]]}', 'osu'),
('osu-union',    'Ohio Union',                  'Ohio Union',    39.9977, -83.0089,
 '{"type":"Polygon","coordinates":[[[-83.0094,39.9981],[-83.0084,39.9981],[-83.0084,39.9973],[-83.0094,39.9973],[-83.0094,39.9981]]]}', 'osu'),
('osu-dreese',   'Dreese Laboratories',         'Dreese',        40.0024, -83.0156,
 '{"type":"Polygon","coordinates":[[[-83.0161,40.0028],[-83.0151,40.0028],[-83.0151,40.0020],[-83.0161,40.0020],[-83.0161,40.0028]]]}', 'osu'),
('osu-rpac',     'Recreation & Physical Activity Center', 'RPAC', 40.0038, -83.0189,
 '{"type":"Polygon","coordinates":[[[-83.0194,40.0042],[-83.0184,40.0042],[-83.0184,40.0034],[-83.0194,40.0034],[-83.0194,40.0042]]]}', 'osu'),
('osu-knowlton', 'Knowlton Hall',               'Knowlton',      40.0020, -83.0125,
 '{"type":"Polygon","coordinates":[[[-83.0130,40.0024],[-83.0120,40.0024],[-83.0120,40.0016],[-83.0130,40.0016],[-83.0130,40.0024]]]}', 'osu');

-- ──────────────────────────────────────────────────────────────
-- 11. SEED BUILDINGS FOR UCLA
-- ──────────────────────────────────────────────────────────────
INSERT INTO buildings (id, name, short_name, latitude, longitude, geo_polygon, university_id) VALUES
('ucla-powell',    'Powell Library',               'Powell',       34.0716, -118.4421,
 '{"type":"Polygon","coordinates":[[[-118.4426,34.0720],[-118.4416,34.0720],[-118.4416,34.0712],[-118.4426,34.0712],[-118.4426,34.0720]]]}', 'ucla'),
('ucla-ackerman',  'Ackerman Student Union',       'Ackerman',     34.0704, -118.4441,
 '{"type":"Polygon","coordinates":[[[-118.4446,34.0708],[-118.4436,34.0708],[-118.4436,34.0700],[-118.4446,34.0700],[-118.4446,34.0708]]]}', 'ucla'),
('ucla-boelter',   'Boelter Hall',                 'Boelter',      34.0694, -118.4434,
 '{"type":"Polygon","coordinates":[[[-118.4439,34.0698],[-118.4429,34.0698],[-118.4429,34.0690],[-118.4439,34.0690],[-118.4439,34.0698]]]}', 'ucla'),
('ucla-wooden',    'John Wooden Recreation Center', 'Wooden Center', 34.0716, -118.4460,
 '{"type":"Polygon","coordinates":[[[-118.4465,34.0720],[-118.4455,34.0720],[-118.4455,34.0712],[-118.4465,34.0712],[-118.4465,34.0720]]]}', 'ucla'),
('ucla-engineering','Engineering VI',               'Eng VI',       34.0690, -118.4426,
 '{"type":"Polygon","coordinates":[[[-118.4431,34.0694],[-118.4421,34.0694],[-118.4421,34.0686],[-118.4431,34.0686],[-118.4431,34.0694]]]}', 'ucla');

-- ──────────────────────────────────────────────────────────────
-- 12. SEED BUILDINGS FOR UT AUSTIN
-- ──────────────────────────────────────────────────────────────
INSERT INTO buildings (id, name, short_name, latitude, longitude, geo_polygon, university_id) VALUES
('ut-pcl',    'Perry-Castaneda Library',       'PCL',            30.2826, -97.7382,
 '{"type":"Polygon","coordinates":[[[-97.7387,30.2830],[-97.7377,30.2830],[-97.7377,30.2822],[-97.7387,30.2822],[-97.7387,30.2830]]]}', 'utaustin'),
('ut-union',  'William C. Powers Student Activity Center', 'SAC', 30.2862, -97.7412,
 '{"type":"Polygon","coordinates":[[[-97.7417,30.2866],[-97.7407,30.2866],[-97.7407,30.2858],[-97.7417,30.2858],[-97.7417,30.2866]]]}', 'utaustin'),
('ut-gdc',    'Bill & Melinda Gates Computer Science Complex', 'GDC', 30.2862, -97.7366,
 '{"type":"Polygon","coordinates":[[[-97.7371,30.2866],[-97.7361,30.2866],[-97.7361,30.2858],[-97.7371,30.2858],[-97.7371,30.2866]]]}', 'utaustin'),
('ut-greg',   'Gregory Gymnasium',              'Gregory Gym',   30.2843, -97.7364,
 '{"type":"Polygon","coordinates":[[[-97.7369,30.2847],[-97.7359,30.2847],[-97.7359,30.2839],[-97.7369,30.2839],[-97.7369,30.2847]]]}', 'utaustin'),
('ut-eer',    'Engineering Education & Research Center', 'EER',   30.2885, -97.7356,
 '{"type":"Polygon","coordinates":[[[-97.7361,30.2889],[-97.7351,30.2889],[-97.7351,30.2881],[-97.7361,30.2881],[-97.7361,30.2889]]]}', 'utaustin');

-- ──────────────────────────────────────────────────────────────
-- 13. SEED VENDING MACHINES + SLOTS FOR NEW UNIVERSITIES
-- Each building gets 2 machines, each machine gets 25 default slots
-- ──────────────────────────────────────────────────────────────
DO $$
DECLARE
    b RECORD;
    m_id INT;
    slot_data TEXT[][] := ARRAY[
        ['A1',  '1', '1.75'], ['A2',  '2', '1.50'], ['A3',  '3', '1.75'], ['A4',  '4', '1.75'], ['A5',  '5', '2.00'],
        ['B1',  '6', '1.50'], ['B2',  '7', '1.50'], ['B3',  '8', '1.25'], ['B4',  '9', '1.50'], ['B5', '10', '1.75'],
        ['C1', '11', '2.00'], ['C2', '12', '2.00'], ['C3', '13', '2.00'], ['C4', '14', '2.50'], ['C5', '15', '1.50'],
        ['D1', '16', '1.25'], ['D2', '17', '2.25'], ['D3', '18', '1.00'], ['D4', '19', '2.50'], ['D5', '20', '2.00'],
        ['E1', '21', '1.50'], ['E2', '22', '1.75'], ['E3', '23', '1.25'], ['E4', '24', '1.25'], ['E5', '25', '1.00']
    ];
    i INT;
    mn INT;
BEGIN
    FOR b IN
        SELECT id FROM buildings
        WHERE university_id IN ('gatech', 'osu', 'ucla', 'utaustin')
        ORDER BY id
    LOOP
        FOR mn IN 1..2 LOOP
            INSERT INTO vending_machines (building_id, machine_number, floor_location)
            VALUES (b.id, mn, CASE mn WHEN 1 THEN '1st Floor Lobby' ELSE '2nd Floor Hallway' END)
            RETURNING id INTO m_id;

            FOR i IN 1..array_length(slot_data, 1) LOOP
                INSERT INTO vending_slots (machine_id, slot_code, snack_id, price, stock, max_stock)
                VALUES (m_id, slot_data[i][1], slot_data[i][2]::INT, slot_data[i][3]::NUMERIC, 25, 25);
            END LOOP;
        END LOOP;
    END LOOP;
END $$;

-- ──────────────────────────────────────────────────────────────
-- 14. SEED ADMIN ACCOUNTS FOR NEW UNIVERSITIES
-- password: password123 (same bcrypt hash as UMD admin)
-- ──────────────────────────────────────────────────────────────
INSERT INTO users (id, role, email, password_hash, first_name, last_name, directory_id, university_id) VALUES
('a0000000-0000-0000-0000-000000000002', 'admin', 'admin@gatech.edu',
 '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK', 'Admin', 'GT', 'gtadmin', 'gatech'),
('a0000000-0000-0000-0000-000000000003', 'admin', 'admin@osu.edu',
 '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK', 'Admin', 'OSU', 'osuadmin', 'osu'),
('a0000000-0000-0000-0000-000000000004', 'admin', 'admin@ucla.edu',
 '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK', 'Admin', 'UCLA', 'uclaadmin', 'ucla'),
('a0000000-0000-0000-0000-000000000005', 'admin', 'admin@utexas.edu',
 '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK', 'Admin', 'UT', 'utadmin', 'utaustin');

-- Update existing UMD admin to super_admin
UPDATE users SET role = 'super_admin' WHERE email = 'admin@umd.edu';

-- ──────────────────────────────────────────────────────────────
-- VERIFICATION
-- ──────────────────────────────────────────────────────────────
SELECT 'Universities: ' || count(*) FROM universities;
SELECT 'Buildings: '     || count(*) FROM buildings;
SELECT 'Machines: '      || count(*) FROM vending_machines;
SELECT 'Slots: '         || count(*) FROM vending_slots;
SELECT 'Admins: '        || count(*) FROM users WHERE role IN ('admin', 'super_admin');
