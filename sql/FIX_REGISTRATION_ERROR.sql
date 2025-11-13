-- =====================================================
-- FIX: Database error saving new user
-- =====================================================
-- Error: Trigger 'handle_new_user()' fails karena ada
-- kolom 'password' dengan constraint NOT NULL
-- =====================================================

-- SOLUSI 1: Hapus kolom password (RECOMMENDED) ✅
-- Password hanya di-manage oleh Supabase Auth, tidak perlu di tabel users

ALTER TABLE public.users DROP COLUMN IF EXISTS password CASCADE;

-- Verify kolom password sudah dihapus
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;

-- =====================================================
-- SOLUSI 2 (Alternatif): Set default value untuk password
-- Gunakan ini jika tidak mau hapus kolom password
-- =====================================================
/*
-- Buat kolom password nullable dengan default value
ALTER TABLE public.users 
ALTER COLUMN password DROP NOT NULL;

ALTER TABLE public.users 
ALTER COLUMN password SET DEFAULT 'managed_by_supabase_auth';

-- Update existing users
UPDATE public.users 
SET password = 'managed_by_supabase_auth' 
WHERE password IS NULL;
*/

-- =====================================================
-- Verify trigger masih aktif
-- =====================================================
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- =====================================================
-- Test registration setelah fix
-- =====================================================
-- 1. Jalankan SQL fix di atas
-- 2. Coba register user baru di aplikasi
-- 3. Check apakah user berhasil dibuat:

SELECT 
    id,
    email,
    name,
    role,
    status,
    created_at
FROM public.users
ORDER BY created_at DESC
LIMIT 5;

-- =====================================================
-- PENJELASAN ERROR:
-- =====================================================
/*
Error "Database error saving new user" terjadi karena:

1. Saat register, Supabase Auth membuat user di tabel auth.users
2. Trigger 'on_auth_user_created' otomatis dipanggil
3. Trigger memanggil function 'handle_new_user()' 
4. Function mencoba INSERT ke tabel public.users
5. PROBLEM: Tabel users punya kolom 'password' dengan NOT NULL
6. Function tidak menyertakan nilai untuk kolom 'password'
7. Database reject INSERT karena NOT NULL constraint
8. Error dikembalikan ke frontend

SOLUSI:
- Hapus kolom 'password' dari tabel users (RECOMMENDED)
- Atau set default value dan buat nullable
- Password HANYA dikelola oleh Supabase Auth (aman & ter-enkripsi)
*/

-- =====================================================
-- LANGKAH SETELAH FIX:
-- =====================================================
/*
1. ✅ Jalankan SOLUSI 1 (hapus kolom password)
2. ✅ Verify trigger masih aktif
3. ✅ Test registration di aplikasi
4. ✅ Check user berhasil dibuat di database
5. ✅ Confirm login berfungsi normal
*/
