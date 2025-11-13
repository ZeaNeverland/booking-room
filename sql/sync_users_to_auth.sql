-- ==========================================
-- SYNC USERS: Dari tabel users ke auth.users
-- ==========================================
-- ⚠️ WARNING: Script ini TIDAK BISA menambahkan user ke auth.users
-- Karena auth.users di-manage oleh Supabase Auth dan memerlukan password hash

-- ==========================================
-- MASALAH:
-- ==========================================
-- User ada di tabel public.users tapi TIDAK ada di auth.users
-- Ini terjadi jika:
-- 1. User dibuat manual di database (bukan lewat register)
-- 2. User di-delete dari auth.users tapi masih ada di public.users
-- 3. Ada error saat trigger auto-create user

-- ==========================================
-- SOLUSI 1: User harus REGISTER ULANG
-- ==========================================
-- User yang ada di tabel users tapi tidak di auth.users
-- HARUS daftar ulang melalui halaman register

-- Cek user yang ada di users tapi tidak di auth.users:
SELECT 
    u.id,
    u.email,
    u.name,
    u.role,
    u.created_at,
    'NOT IN AUTH' as status
FROM public.users u
LEFT JOIN auth.users au ON u.id = au.id
WHERE au.id IS NULL
ORDER BY u.created_at DESC;

-- ==========================================
-- SOLUSI 2: Hapus dari tabel users
-- ==========================================
-- Jika user tidak perlu, hapus dari tabel users
-- (Uncomment untuk menjalankan)

-- DELETE FROM public.users
-- WHERE id NOT IN (SELECT id FROM auth.users);

-- ==========================================
-- SOLUSI 3: Admin Create User (RECOMMENDED)
-- ==========================================
-- Admin harus create user via Supabase Dashboard:
-- 1. Go to: Authentication > Users
-- 2. Klik "Add User"
-- 3. Masukkan email & password
-- 4. User akan otomatis dibuat di auth.users
-- 5. Trigger akan auto-create di public.users

-- Atau via SQL (tapi password harus di-hash manual):
-- INSERT INTO auth.users (
--     instance_id,
--     id,
--     aud,
--     role,
--     email,
--     encrypted_password,
--     email_confirmed_at,
--     created_at,
--     updated_at,
--     confirmation_token,
--     recovery_token
-- ) VALUES (
--     '00000000-0000-0000-0000-000000000000',
--     gen_random_uuid(),
--     'authenticated',
--     'authenticated',
--     'user@example.com',
--     crypt('password123', gen_salt('bf')), -- Requires pgcrypto extension
--     NOW(),
--     NOW(),
--     NOW(),
--     encode(gen_random_bytes(32), 'hex'),
--     encode(gen_random_bytes(32), 'hex')
-- );

-- ==========================================
-- SOLUSI 4: Update Email untuk Re-register
-- ==========================================
-- Jika ingin user register ulang dengan email yang sama:
-- 1. Hapus dari public.users
-- 2. User register ulang
-- 3. Data akan di-create otomatis

-- ==========================================
-- VERIFIKASI
-- ==========================================
-- Check users yang synchronized:
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN au.id IS NOT NULL THEN 1 END) as in_auth,
    COUNT(CASE WHEN au.id IS NULL THEN 1 END) as not_in_auth
FROM public.users u
LEFT JOIN auth.users au ON u.id = au.id;

-- Detail user yang belum sync:
SELECT 
    u.email,
    u.name,
    u.role,
    u.created_at as created_in_users_table,
    'Please re-register or contact admin' as action
FROM public.users u
LEFT JOIN auth.users au ON u.id = au.id
WHERE au.id IS NULL;

-- ==========================================
-- CATATAN PENTING:
-- ==========================================
-- 1. Password TIDAK BISA di-copy dari tabel users ke auth.users
-- 2. auth.users memerlukan bcrypt hash yang proper
-- 3. Best practice: User HARUS register melalui form register
-- 4. Admin bisa create user via Supabase Dashboard
-- 5. JANGAN create user manual di database!
