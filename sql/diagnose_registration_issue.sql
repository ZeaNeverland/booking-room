-- ============================================
-- DIAGNOSE REGISTRATION ISSUE
-- Run ini untuk cek kenapa user tidak muncul di Supabase
-- ============================================

-- 1. CEK TRIGGER
SELECT 
    'TRIGGER CHECK' as check_type,
    trigger_name, 
    event_manipulation, 
    event_object_table, 
    action_statement,
    action_timing
FROM information_schema.triggers 
WHERE event_object_table = 'users'
    AND trigger_schema = 'auth';

-- 2. CEK FUNCTION
SELECT 
    'FUNCTION CHECK' as check_type,
    routine_name,
    routine_type,
    routine_schema
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user'
    AND routine_schema = 'public';

-- 3. CEK JUMLAH USER DI AUTH VS PUBLIC
SELECT 
    'USER COUNT' as check_type,
    (SELECT COUNT(*) FROM auth.users) as auth_users_count,
    (SELECT COUNT(*) FROM public.users) as public_users_count,
    (SELECT COUNT(*) FROM auth.users) - (SELECT COUNT(*) FROM public.users) as missing_users;

-- 4. CEK USER YANG BELUM ADA DI PUBLIC.USERS
SELECT 
    'MISSING USERS' as check_type,
    au.id,
    au.email,
    au.created_at as auth_created_at,
    au.email_confirmed_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
ORDER BY au.created_at DESC;

-- 5. CEK RLS POLICY UNTUK INSERT
SELECT 
    'RLS POLICY CHECK' as check_type,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'users'
    AND schemaname = 'public'
    AND cmd = 'INSERT';

-- 6. CEK APAKAH RLS ENABLED
SELECT 
    'RLS STATUS' as check_type,
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'users'
    AND schemaname = 'public';

-- 7. CEK STRUKTUR TABEL USERS
SELECT 
    'TABLE STRUCTURE' as check_type,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
    AND table_name = 'users'
ORDER BY ordinal_position;

-- ============================================
-- JIKA TRIGGER TIDAK ADA, BUAT ULANG:
-- ============================================

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Drop existing function if exists
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create function to handle new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, name, role, status, created_at, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
        COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
        'active',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- FIX RLS POLICY UNTUK INSERT
-- ============================================

-- Enable RLS if not enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing insert policy if exists
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authentication users" ON public.users;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;

-- Create new insert policy that allows:
-- 1. Service role (trigger)
-- 2. Authenticated user inserting their own record
CREATE POLICY "Enable insert for authenticated users and service role"
ON public.users
FOR INSERT
TO authenticated, service_role
WITH CHECK (
    -- Allow service role (trigger) to insert
    auth.role() = 'service_role'
    OR
    -- Allow authenticated user to insert their own record
    (auth.uid() = id AND auth.role() = 'authenticated')
);

-- ============================================
-- VERIFY HASIL
-- ============================================

SELECT 
    'VERIFICATION' as check_type,
    'Trigger created' as status,
    COUNT(*) as count
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

SELECT 
    'VERIFICATION' as check_type,
    'Function created' as status,
    COUNT(*) as count
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';

SELECT 
    'VERIFICATION' as check_type,
    'Insert policy created' as status,
    COUNT(*) as count
FROM pg_policies
WHERE tablename = 'users'
    AND cmd = 'INSERT';
