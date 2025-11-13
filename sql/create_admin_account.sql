-- =====================================================
-- CREATE ADMIN ACCOUNT
-- =====================================================
-- Script untuk membuat akun admin untuk testing
-- =====================================================

-- LANGKAH 1: Buat user di Supabase Dashboard dulu
-- =====================================================
-- 1. Buka Supabase Dashboard → Authentication → Users
-- 2. Click "Add User" → "Create new user"
-- 3. Isi:
--    Email: admin@example.com
--    Password: Admin123!@#
--    Auto Confirm User: ✅ CENTANG INI
-- 4. Click "Create User"
-- 5. Lalu jalankan query di bawah

-- =====================================================
-- LANGKAH 2: Update role jadi admin
-- =====================================================

-- Confirm email jika belum
UPDATE auth.users
SET
    email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    confirmed_at = COALESCE(confirmed_at, NOW())
WHERE email = 'admin@example.com';

-- Insert atau update di public.users sebagai admin
INSERT INTO public.users (id, email, name, role, status, created_at, updated_at)
SELECT
    id,
    email,
    'Admin User' as name,
    'admin' as role,
    'active' as status,
    created_at,
    NOW() as updated_at
FROM auth.users
WHERE email = 'admin@example.com'
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    status = 'active',
    updated_at = NOW();

-- =====================================================
-- VERIFIKASI
-- =====================================================

SELECT
    u.id,
    u.email,
    u.name,
    u.role,
    u.status,
    a.email_confirmed_at IS NOT NULL as email_confirmed
FROM public.users u
JOIN auth.users a ON u.id = a.id
WHERE u.email = 'admin@example.com';

-- =====================================================
-- Expected Result:
-- =====================================================
-- email: admin@example.com
-- role: admin
-- status: active
-- email_confirmed: true
-- =====================================================
