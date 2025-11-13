-- TEMPORARY: Disable RLS for testing registration
-- WARNING: Only use this for testing, re-enable after fixing!

-- Disable RLS temporarily
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Check RLS status
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'users';

-- After testing, re-enable with:
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
