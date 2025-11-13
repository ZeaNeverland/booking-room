-- =====================================================
-- CEK STRUKTUR TABEL USERS
-- =====================================================

-- 1. Lihat kolom-kolom yang ada di tabel users
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'users'
ORDER BY ordinal_position;

-- 2. Cek apakah ada kolom 'password' (TIDAK BOLEH ADA!)
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_schema = 'public' 
              AND table_name = 'users' 
              AND column_name = 'password'
        ) THEN '❌ KOLOM PASSWORD ADA - HARUS DIHAPUS!'
        ELSE '✅ AMAN - Tidak ada kolom password'
    END as password_column_check;

-- 3. Cek constraint dan index
SELECT
    constraint_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'public'
  AND table_name = 'users';

-- 4. Cek trigger
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND event_object_table = 'users'
  AND trigger_name = 'on_auth_user_created';

-- 5. Cek fungsi handle_new_user
SELECT 
    proname as function_name,
    prosrc as function_body
FROM pg_proc
WHERE proname = 'handle_new_user';

-- =====================================================
-- STRUKTUR YANG BENAR (REFERENCE)
-- =====================================================
/*
Tabel users HARUS punya kolom:
✅ id (uuid, PRIMARY KEY) - Sama dengan auth.users.id
✅ email (text, UNIQUE, NOT NULL)
✅ name (text, NOT NULL)
✅ role (text, NOT NULL) - 'user', 'staff', atau 'admin'
✅ status (text, NOT NULL) - 'active', 'inactive', 'suspended'
✅ department (text, nullable)
✅ created_at (timestamptz)
✅ updated_at (timestamptz)
✅ last_login (timestamptz, nullable)

❌ TIDAK BOLEH ada kolom: password, encrypted_password, dll
   (Password dikelola oleh Supabase Auth di tabel auth.users)
*/

-- =====================================================
-- JIKA PERLU HAPUS KOLOM PASSWORD
-- =====================================================
-- UNCOMMENT jika ada kolom password:
/*
ALTER TABLE public.users DROP COLUMN IF EXISTS password CASCADE;
ALTER TABLE public.users DROP COLUMN IF EXISTS encrypted_password CASCADE;
*/

-- =====================================================
-- HASIL YANG DIHARAPKAN
-- =====================================================
/*
1. ✅ Tabel users ada dengan kolom yang benar
2. ✅ Tidak ada kolom password
3. ✅ Ada constraint unique di email
4. ✅ Ada trigger on_auth_user_created
5. ✅ Ada function handle_new_user()
*/
