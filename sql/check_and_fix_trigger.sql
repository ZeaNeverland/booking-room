-- ==========================================
-- CHECK & FIX: Trigger Auto-Create User
-- ==========================================

-- 1. CHECK: Apakah trigger ada?
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- Expected output: 
-- trigger_name: on_auth_user_created
-- event_manipulation: INSERT
-- event_object_table: users (di schema auth)
-- action_timing: AFTER

-- 2. CHECK: Apakah function ada?
SELECT 
    routine_name,
    routine_type,
    routine_definition
FROM information_schema.routines
WHERE routine_name = 'handle_new_user'
AND routine_schema = 'public';

-- 3. CHECK: Data di auth.users vs public.users
SELECT 
    'auth.users' as source,
    COUNT(*) as total
FROM auth.users
UNION ALL
SELECT 
    'public.users' as source,
    COUNT(*) as total
FROM public.users;

-- 4. CHECK: User yang ada di auth tapi tidak di public
SELECT 
    au.id,
    au.email,
    au.created_at,
    'Missing in public.users' as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
ORDER BY au.created_at DESC;

-- ==========================================
-- FIX: Recreate Trigger (jika tidak ada)
-- ==========================================

-- Drop existing trigger jika ada
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
    'active'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- SYNC: Sync existing users from auth to public
-- ==========================================

-- Insert users yang ada di auth.users tapi tidak di public.users
INSERT INTO public.users (id, email, name, role, status, created_at, updated_at)
SELECT 
    au.id,
    au.email,
    COALESCE(au.raw_user_meta_data->>'name', split_part(au.email, '@', 1)),
    COALESCE(au.raw_user_meta_data->>'role', 'user'),
    'active',
    au.created_at,
    au.updated_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- VERIFY: Check hasil sync
-- ==========================================

SELECT 
    'Synced Successfully' as status,
    COUNT(*) as total_users
FROM public.users;

-- Detail users
SELECT 
    u.email,
    u.name,
    u.role,
    u.status,
    u.created_at,
    'Synced' as source
FROM public.users u
ORDER BY u.created_at DESC
LIMIT 10;

-- ==========================================
-- TEST: Trigger berfungsi?
-- ==========================================
-- Setelah menjalankan semua SQL di atas:
-- 1. Coba register user baru via aplikasi
-- 2. Check apakah muncul di auth.users dan public.users
-- 3. Jika tidak muncul, cek logs error

-- Check logs trigger (jika ada):
SELECT * FROM pg_stat_activity 
WHERE query LIKE '%handle_new_user%';
