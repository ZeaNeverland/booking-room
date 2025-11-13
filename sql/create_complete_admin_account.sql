-- =====================================================
-- CREATE COMPLETE ADMIN ACCOUNT (Auth + Database)
-- =====================================================
-- Script ini akan membuat akun admin yang bisa login
-- =====================================================

-- CARA MUDAH: Lewat Supabase Dashboard
-- =====================================================
-- 1. Buka Supabase Dashboard
-- 2. Klik "Authentication" → "Users"
-- 3. Klik "Add User" → "Create new user"
-- 4. Isi data:
--    Email: admin@test.com
--    Password: admin123456
--    ✅ CENTANG "Auto Confirm User"
-- 5. Klik "Create User"
-- 6. Copy UUID dari user yang baru dibuat
-- 7. Jalankan query di bawah (ganti <USER_UUID> dengan UUID yang dicopy)

-- =====================================================
-- Update role jadi admin (setelah buat user di dashboard)
-- =====================================================

-- Ganti <USER_UUID> dengan UUID user yang dibuat
-- Ganti admin@test.com dengan email yang Anda gunakan

-- Confirm email (pastikan bisa login)
UPDATE auth.users
SET
    email_confirmed_at = NOW(),
    confirmed_at = NOW()
WHERE email = 'admin@test.com';

-- Insert ke public.users sebagai admin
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
WHERE email = 'admin@test.com'
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    name = 'Admin User',
    status = 'active',
    updated_at = NOW();

-- =====================================================
-- Atau gunakan UUID langsung jika sudah tahu
-- =====================================================

-- Contoh jika user dengan email sudah ada tapi role bukan admin:
UPDATE public.users
SET 
    role = 'admin',
    status = 'active',
    updated_at = NOW()
WHERE email = 'admin@test.com';

-- =====================================================
-- VERIFIKASI - Cek akun admin
-- =====================================================

SELECT
    u.id,
    u.email,
    u.name,
    u.role,
    u.status,
    a.email_confirmed_at IS NOT NULL as email_confirmed,
    a.created_at as auth_created_at
FROM public.users u
JOIN auth.users a ON u.id = a.id
WHERE u.role = 'admin'
ORDER BY u.created_at DESC;

-- =====================================================
-- Expected Result:
-- =====================================================
-- Harus muncul:
-- - email: admin@test.com (atau email Anda)
-- - role: admin
-- - status: active
-- - email_confirmed: true
-- =====================================================

-- =====================================================
-- TROUBLESHOOTING
-- =====================================================

-- Jika user HANYA ada di public.users tapi TIDAK ada di auth.users:
-- Maka HARUS buat user baru di Supabase Dashboard Authentication
-- TIDAK BISA login jika tidak ada di auth.users!

-- Cek user di auth.users:
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE email = 'admin@test.com';

-- Cek user di public.users:
SELECT id, email, name, role, status 
FROM public.users 
WHERE email = 'admin@test.com';

-- Jika ada di public.users tapi tidak ada di auth.users:
-- 1. Buat user baru di Supabase Dashboard dengan email YANG SAMA
-- 2. Setelah dibuat, UPDATE public.users untuk gunakan UUID yang baru:

-- DELETE public.users
-- WHERE email = 'admin@test.com';

-- INSERT INTO public.users (id, email, name, role, status)
-- SELECT id, email, 'Admin User', 'admin', 'active'
-- FROM auth.users
-- WHERE email = 'admin@test.com';
