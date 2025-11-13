-- =====================================================
-- CREATE/FIX STAFF ACCOUNT
-- =====================================================
-- Script ini akan membuat akun staff baru atau memperbaiki yang sudah ada
-- =====================================================

-- GANTI NILAI INI SESUAI KEBUTUHAN:
-- Email staff yang akan dibuat/diperbaiki
-- Password default (user harus ganti setelah login pertama)

-- =====================================================
-- OPTION 1: CREATE STAFF VIA SUPABASE DASHBOARD
-- =====================================================
-- Cara paling aman: Buat user lewat Supabase Dashboard
-- 1. Buka Supabase Dashboard → Authentication → Users
-- 2. Click "Add User" → "Create new user"
-- 3. Isi:
--    - Email: rainazariaminerva@gmail.com (atau email staff lain)
--    - Password: StaffPassword123! (buat password kuat)
--    - Auto Confirm User: ✅ CENTANG INI (penting!)
--    - User Metadata (optional):
--      {
--        "name": "Raina Zaria Minerva",
--        "role": "staff"
--      }
-- 4. Click "Create User"
-- 5. Jalankan query di bawah untuk sync ke public.users

-- =====================================================
-- OPTION 2: CREATE STAFF VIA SQL (Jika Option 1 gagal)
-- =====================================================

-- Step 1: Buat user di auth.users menggunakan fungsi Supabase
-- NOTE: Fungsi ini mungkin tidak tersedia di semua Supabase projects
-- Jika error, gunakan OPTION 1 di atas

-- UNCOMMENT DAN GANTI EMAIL/PASSWORD:
/*
SELECT extensions.uuid_generate_v4() as new_user_id;
-- Copy UUID yang dihasilkan, lalu gunakan di query berikut:

-- Contoh menggunakan admin API (tidak bisa via SQL langsung)
-- Anda harus menggunakan Supabase Dashboard atau API
*/

-- =====================================================
-- OPTION 3: SYNC EXISTING AUTH USER KE PUBLIC.USERS
-- =====================================================
-- Jika user sudah ada di auth.users tapi tidak di public.users

-- Cek dulu apakah user ada di auth.users:
SELECT 
    id,
    email,
    raw_user_meta_data->>'name' as name,
    email_confirmed_at,
    created_at
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com'; -- GANTI EMAIL

-- Jika ada, insert ke public.users:
INSERT INTO public.users (id, email, name, role, status, created_at, updated_at)
SELECT 
    id,
    email,
    COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1)) as name,
    'staff' as role,
    'active' as status,
    created_at,
    NOW() as updated_at
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com' -- GANTI EMAIL
ON CONFLICT (id) DO UPDATE SET
    role = 'staff',
    status = 'active',
    updated_at = NOW();

-- =====================================================
-- OPTION 4: UPDATE EXISTING USER JADI STAFF
-- =====================================================
-- Jika user sudah ada di kedua tabel tapi role salah

UPDATE public.users
SET 
    role = 'staff',
    status = 'active',
    updated_at = NOW()
WHERE email = 'rainazariaminerva@gmail.com'; -- GANTI EMAIL

-- =====================================================
-- VERIFIKASI HASIL
-- =====================================================

-- Cek user di auth.users:
SELECT 
    id,
    email,
    email_confirmed_at IS NOT NULL as confirmed,
    created_at,
    raw_user_meta_data
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com'; -- GANTI EMAIL

-- Cek user di public.users:
SELECT 
    id,
    email,
    name,
    role,
    status,
    created_at
FROM public.users
WHERE email = 'rainazariaminerva@gmail.com'; -- GANTI EMAIL

-- Cek apakah match:
SELECT 
    a.id as auth_id,
    a.email as auth_email,
    a.email_confirmed_at IS NOT NULL as auth_confirmed,
    u.id as users_id,
    u.email as users_email,
    u.role,
    u.status,
    CASE
        WHEN a.id = u.id THEN '✅ IDs MATCH'
        ELSE '❌ IDs MISMATCH'
    END as id_status
FROM auth.users a
FULL OUTER JOIN public.users u ON a.email = u.email
WHERE a.email = 'rainazariaminerva@gmail.com' -- GANTI EMAIL
   OR u.email = 'rainazariaminerva@gmail.com';

-- =====================================================
-- TROUBLESHOOTING
-- =====================================================

-- Jika email_confirmed_at NULL, user belum konfirmasi email
-- Solusi: Confirm user manual:
UPDATE auth.users
SET 
    email_confirmed_at = NOW(),
    confirmed_at = NOW()
WHERE email = 'rainazariaminerva@gmail.com' -- GANTI EMAIL
  AND email_confirmed_at IS NULL;

-- Jika masih tidak bisa login, reset password via Dashboard:
-- 1. Buka Supabase Dashboard → Authentication → Users
-- 2. Cari user berdasarkan email
-- 3. Click "..." → "Reset Password"
-- 4. Copy temporary password atau send email

-- =====================================================
-- RECOMMENDED FLOW (PILIH YANG SESUAI):
-- =====================================================

/*
SCENARIO 1: User belum ada sama sekali
→ Gunakan OPTION 1 (Supabase Dashboard)

SCENARIO 2: User ada di auth.users tapi tidak di public.users
→ Gunakan OPTION 3 (Sync query)

SCENARIO 3: User ada di public.users tapi tidak di auth.users
→ Gunakan OPTION 1, lalu OPTION 3

SCENARIO 4: User ada di kedua tabel tapi role salah
→ Gunakan OPTION 4 (Update role)

SCENARIO 5: Email belum dikonfirmasi
→ Jalankan UPDATE di TROUBLESHOOTING section
*/

-- =====================================================
-- QUICK FIX: CREATE STAFF ACCOUNT NOW
-- =====================================================
-- Jika Anda tahu email sudah ada di auth.users:

DO $$
DECLARE
    v_email TEXT := 'rainazariaminerva@gmail.com'; -- GANTI EMAIL
    v_user_id UUID;
BEGIN
    -- Get user ID from auth.users
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE email = v_email;
    
    IF v_user_id IS NOT NULL THEN
        -- Confirm email if not confirmed
        UPDATE auth.users
        SET 
            email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
            confirmed_at = COALESCE(confirmed_at, NOW())
        WHERE id = v_user_id;
        
        -- Insert or update in public.users
        INSERT INTO public.users (id, email, name, role, status, created_at, updated_at)
        VALUES (
            v_user_id,
            v_email,
            COALESCE(
                (SELECT raw_user_meta_data->>'name' FROM auth.users WHERE id = v_user_id),
                split_part(v_email, '@', 1)
            ),
            'staff',
            'active',
            NOW(),
            NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
            role = 'staff',
            status = 'active',
            updated_at = NOW();
        
        RAISE NOTICE '✅ Staff account created/updated successfully for: %', v_email;
    ELSE
        RAISE NOTICE '❌ User not found in auth.users. Please create via Supabase Dashboard first.';
    END IF;
END $$;
