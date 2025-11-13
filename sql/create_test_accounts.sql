-- =====================================================
-- CREATE TEST ACCOUNTS (Admin, Staff, User)
-- =====================================================
-- PENTING: Akun harus dibuat di Supabase Dashboard DULU!
-- =====================================================

-- LANGKAH 1: Buat akun di Supabase Dashboard
-- =====================================================
-- 1. Buka Supabase Dashboard → Authentication → Users
-- 2. Klik "Add User" 3 kali untuk membuat 3 akun:
--
--    AKUN 1 (Admin):
--    - Email: admin@gmail.com
--    - Password: admin123
--    - ✅ CENTANG "Auto Confirm User"
--
--    AKUN 2 (Staff):
--    - Email: staff@gmail.com
--    - Password: staff123
--    - ✅ CENTANG "Auto Confirm User"
--
--    AKUN 3 (User):
--    - Email: user@gmail.com
--    - Password: user123
--    - ✅ CENTANG "Auto Confirm User"
--
-- 3. Setelah semua dibuat, jalankan SQL di bawah ini

-- =====================================================
-- LANGKAH 2: Update role di database
-- =====================================================

-- Confirm semua email
UPDATE auth.users
SET
    email_confirmed_at = NOW(),
    confirmed_at = NOW()
WHERE email IN ('admin@gmail.com', 'staff@gmail.com', 'user@gmail.com');

-- Insert/Update Admin
INSERT INTO public.users (id, email, name, role, status)
SELECT id, email, 'Admin User', 'admin', 'active'
FROM auth.users
WHERE email = 'admin@gmail.com'
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    name = 'Admin User',
    status = 'active',
    updated_at = NOW();

-- Insert/Update Staff
INSERT INTO public.users (id, email, name, role, status)
SELECT id, email, 'Staff User', 'staff', 'active'
FROM auth.users
WHERE email = 'staff@gmail.com'
ON CONFLICT (id) DO UPDATE SET
    role = 'staff',
    name = 'Staff User',
    status = 'active',
    updated_at = NOW();

-- Insert/Update Regular User
INSERT INTO public.users (id, email, name, role, status)
SELECT id, email, 'Regular User', 'user', 'active'
FROM auth.users
WHERE email = 'user@gmail.com'
ON CONFLICT (id) DO UPDATE SET
    role = 'user',
    name = 'Regular User',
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
WHERE u.email IN ('admin@gmail.com', 'staff@gmail.com', 'user@gmail.com')
ORDER BY 
    CASE u.role 
        WHEN 'admin' THEN 1
        WHEN 'staff' THEN 2
        WHEN 'user' THEN 3
    END;

-- =====================================================
-- Expected Result: Harus muncul 3 baris
-- =====================================================
-- 1. admin@gmail.com | Admin User | admin | active | true
-- 2. staff@gmail.com | Staff User | staff | active | true
-- 3. user@gmail.com  | Regular User | user | active | true
-- =====================================================

-- =====================================================
-- TROUBLESHOOTING
-- =====================================================

-- Cek apakah akun ada di auth.users
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE email IN ('admin@gmail.com', 'staff@gmail.com', 'user@gmail.com')
ORDER BY email;

-- Jika TIDAK ADA di auth.users:
-- HARUS buat akun di Supabase Dashboard dulu!
-- Tidak bisa login tanpa akun di auth.users!

-- Jika SUDAH ADA di auth.users tapi tidak ada di public.users:
-- Jalankan INSERT query di atas

-- Jika akun lama ada di public.users dengan email yang sama tapi UUID berbeda:
-- Hapus dulu akun lama, lalu jalankan INSERT query
-- DELETE FROM public.users WHERE email IN ('admin@gmail.com', 'staff@gmail.com', 'user@gmail.com');
-- Lalu jalankan INSERT query di atas lagi
