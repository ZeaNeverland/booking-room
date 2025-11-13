-- =====================================================
-- UBAH ROLE USER
-- =====================================================

-- =====================================================
-- QUICK UPDATES
-- =====================================================

-- 1. Ubah jadi ADMIN
UPDATE public.users 
SET role = 'admin',
    updated_at = NOW()
WHERE email = 'your-email@example.com';

-- 2. Ubah jadi STAFF
UPDATE public.users 
SET role = 'staff',
    updated_at = NOW()
WHERE email = 'your-email@example.com';

-- 3. Ubah jadi USER (regular user)
UPDATE public.users 
SET role = 'user',
    updated_at = NOW()
WHERE email = 'your-email@example.com';

-- =====================================================
-- BATCH UPDATE (Multiple Users)
-- =====================================================

-- Ubah beberapa user jadi staff
UPDATE public.users 
SET role = 'staff',
    updated_at = NOW()
WHERE email IN (
    'staff1@example.com',
    'staff2@example.com',
    'staff3@example.com'
);

-- Ubah semua user dengan domain tertentu jadi staff
UPDATE public.users 
SET role = 'staff',
    updated_at = NOW()
WHERE email LIKE '%@company.com';

-- =====================================================
-- UPDATE ROLE + STATUS
-- =====================================================

-- Jadikan admin dan aktifkan
UPDATE public.users 
SET role = 'admin',
    status = 'active',
    updated_at = NOW()
WHERE email = 'admin@example.com';

-- =====================================================
-- VIEW & VERIFY
-- =====================================================

-- Lihat semua user dengan role dan status
SELECT 
    email,
    name,
    role,
    status,
    created_at,
    last_login
FROM public.users 
ORDER BY 
    CASE role
        WHEN 'admin' THEN 1
        WHEN 'staff' THEN 2
        WHEN 'user' THEN 3
    END,
    created_at DESC;

-- Count user per role
SELECT 
    role,
    COUNT(*) as total,
    COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users
FROM public.users
GROUP BY role
ORDER BY 
    CASE role
        WHEN 'admin' THEN 1
        WHEN 'staff' THEN 2
        WHEN 'user' THEN 3
    END;

-- Cek user tertentu
SELECT 
    id,
    email,
    name,
    role,
    status,
    department,
    created_at,
    last_login
FROM public.users 
WHERE email = 'your-email@example.com';

-- =====================================================
-- EXAMPLES
-- =====================================================

-- Example 1: Buat admin baru
-- 1. User harus register dulu via UI
-- 2. Jalankan query ini:
UPDATE public.users 
SET role = 'admin', status = 'active'
WHERE email = 'newadmin@example.com';

-- Example 2: Promosikan user jadi staff
UPDATE public.users 
SET role = 'staff', 
    department = 'IT Support',
    updated_at = NOW()
WHERE email = 'promote-me@example.com';

-- Example 3: Demote admin jadi user
UPDATE public.users 
SET role = 'user',
    updated_at = NOW()
WHERE email = 'demote-me@example.com';

-- =====================================================
-- BULK OPERATIONS
-- =====================================================

-- Reset semua user jadi 'user' role (HATI-HATI!)
-- UNCOMMENT jika perlu:
/*
UPDATE public.users 
SET role = 'user'
WHERE role != 'admin';
*/

-- Set semua inactive user jadi active
UPDATE public.users 
SET status = 'active',
    updated_at = NOW()
WHERE status = 'inactive';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Cek apakah ada admin
SELECT COUNT(*) as admin_count 
FROM public.users 
WHERE role = 'admin' AND status = 'active';

-- Jika tidak ada admin, error! Set minimal 1 admin:
-- UPDATE public.users SET role = 'admin' WHERE email = 'your-email@example.com';

-- List semua admin dan staff
SELECT 
    role,
    email,
    name,
    status,
    last_login
FROM public.users 
WHERE role IN ('admin', 'staff')
ORDER BY role, email;
