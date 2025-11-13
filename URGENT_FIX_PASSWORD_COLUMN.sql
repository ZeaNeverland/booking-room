-- ==========================================
-- URGENT FIX: Hapus Kolom Password dari Tabel Users
-- ==========================================
-- Jalankan SQL ini di Supabase Dashboard > SQL Editor
-- Copy semua dan klik RUN

-- 1. Hapus kolom password
ALTER TABLE public.users DROP COLUMN IF EXISTS password CASCADE;

-- 2. Tambahkan INSERT policy (jika belum ada)
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
CREATE POLICY "Enable insert for authenticated users"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 3. Verify struktur tabel (output akan muncul di Results)
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;

-- Expected columns (TANPA password):
-- id, email, name, role, status, created_at, updated_at, last_login

-- 4. Verify tidak ada kolom password
SELECT COUNT(*) as password_column_exists
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
AND column_name = 'password';
-- Hasilnya harus 0 (nol)

-- Done! Silakan coba login lagi setelah menjalankan SQL ini.
