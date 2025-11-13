-- ==========================================
-- OPTIONAL: Tambah Kolom Password ke Tabel Users
-- ==========================================
-- ⚠️ WARNING: Ini TIDAK DISARANKAN untuk production!
-- Password seharusnya hanya di-manage oleh Supabase Auth
-- Gunakan ini hanya untuk development/testing

-- 1. Tambah kolom password dengan default value
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS password TEXT DEFAULT 'managed_by_supabase_auth';

-- 2. Update existing users yang password-nya NULL
UPDATE public.users 
SET password = 'managed_by_supabase_auth' 
WHERE password IS NULL;

-- 3. Buat kolom password NOT NULL (optional)
-- ALTER TABLE public.users 
-- ALTER COLUMN password SET NOT NULL;

-- 4. Verify struktur tabel
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;

-- ==========================================
-- CATATAN PENTING:
-- ==========================================
-- 1. Password di tabel users TIDAK akan digunakan untuk login
-- 2. Login tetap menggunakan Supabase Auth (aman & ter-enkripsi)
-- 3. Kolom password hanya untuk keperluan display/reference
-- 4. JANGAN simpan password real user di kolom ini!
-- 5. Untuk keamanan maksimal, HAPUS kolom password dan gunakan Supabase Auth saja

-- ==========================================
-- ALTERNATIF LEBIH BAIK (RECOMMENDED):
-- ==========================================
-- Biarkan Supabase Auth handle password:
-- - Password ter-enkripsi dengan bcrypt
-- - Built-in security features
-- - Password reset otomatis
-- - Rate limiting
-- - Email verification
--
-- Tabel users hanya untuk profil:
-- - id, email, name, role, status, etc
-- - TANPA password!
