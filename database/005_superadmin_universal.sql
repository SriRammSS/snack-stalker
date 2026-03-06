-- ──────────────────────────────────────────────────────────────
-- Migration 005 — Universal Super-Admin & Rebrand to Snack Stalker
-- ──────────────────────────────────────────────────────────────

-- 1. Allow super_admin users to have NULL university_id
ALTER TABLE users ALTER COLUMN university_id DROP NOT NULL;

-- 2. Create the universal super-admin account (not tied to any university)
--    password: password123 (same bcrypt hash)
--    First, remove the old UMD-bound super_admin role
UPDATE users SET role = 'admin' WHERE email = 'admin@umd.edu' AND role = 'super_admin';

-- 3. Insert a new universal super-admin
INSERT INTO users (id, role, email, password_hash, first_name, last_name, directory_id, university_id)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'super_admin',
  'superadmin@snackstalker.com',
  '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK',
  'Super',
  'Admin',
  'superadmin',
  NULL
) ON CONFLICT (id) DO UPDATE SET
  role = 'super_admin',
  email = 'superadmin@snackstalker.com',
  first_name = 'Super',
  last_name = 'Admin',
  directory_id = 'superadmin',
  university_id = NULL;

-- 4. Re-create UMD admin (the old one was reused for super_admin via ON CONFLICT)
INSERT INTO users (id, role, email, password_hash, first_name, last_name, directory_id, university_id)
VALUES (
  'a0000000-0000-0000-0000-000000000006',
  'admin',
  'admin@umd.edu',
  '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK',
  'Admin',
  'UMD',
  'umdadmin',
  'umd'
) ON CONFLICT DO NOTHING;

-- 5. Verification
SELECT 'Super admin: ' || email || ' | role: ' || role || ' | uni: ' || COALESCE(university_id, 'NONE')
  FROM users WHERE role = 'super_admin';
SELECT 'UMD admin:   ' || email || ' | role: ' || role
  FROM users WHERE email = 'admin@umd.edu';
