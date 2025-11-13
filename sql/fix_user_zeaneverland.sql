-- ==========================================
-- FIX: User zeaneverland@gmail.com
-- ==========================================
-- User ada di public.users tapi tidak di auth.users

-- 1. Cek data user saat ini
SELECT * FROM public.users WHERE email = 'zeaneverland@gmail.com';

-- 2. HAPUS dari tabel users
DELETE FROM public.users WHERE email = 'zeaneverland@gmail.com';

-- 3. Verify sudah dihapus
SELECT * FROM public.users WHERE email = 'zeaneverland@gmail.com';
-- Should return: no rows

-- ==========================================
-- SETELAH MENJALANKAN SQL INI:
-- ==========================================
-- User HARUS REGISTER ULANG di halaman Register
-- dengan email: zeaneverland@gmail.com
-- dan password baru
--
-- Setelah register, user akan otomatis dibuat di:
-- 1. auth.users (Supabase Auth)
-- 2. public.users (via trigger)
--
-- Kemudian baru bisa LOGIN
-- ==========================================
