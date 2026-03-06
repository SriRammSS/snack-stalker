-- ============================================================
-- Add UMD Student Seed (for testing/demo)
-- ============================================================

-- UMD Student: student@umd.edu / password123
-- Can also log in with directory_id: umd12345
INSERT INTO users (id, role, email, password_hash, first_name, last_name, directory_id, university_id)
VALUES (
  'b0000000-0000-0000-0000-000000000001',
  'student',
  'student@umd.edu',
  -- bcrypt hash of 'password123'
  '$2b$12$PMfLUwNYeUhimfHQuowBnexzaeP/yzRuBF4tK4Hn29alcWnM7w5CK',
  'Test',
  'Student',
  'umd12345',
  'umd'
) ON CONFLICT (id) DO NOTHING;
