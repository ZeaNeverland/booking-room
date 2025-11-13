-- =====================================================
-- CEK AKUN STAFF DI DATABASE
-- =====================================================

-- 1. Cek di tabel public.users
SELECT 
    id,
    email,
    name,
    role,
    status,
    created_at,
    last_login
FROM public.users
WHERE email LIKE '%staff%' OR role = 'staff'
ORDER BY created_at DESC;

-- 2. Cek di auth.users (Supabase Auth)
SELECT 
    id,
    email,
    encrypted_password IS NOT NULL as has_password,
    email_confirmed_at,
    confirmed_at,
    created_at,
    last_sign_in_at,
    raw_user_meta_data
FROM auth.users
WHERE email LIKE '%staff%'
ORDER BY created_at DESC;

-- 3. Cek mismatch: User di public.users tapi TIDAK di auth.users
SELECT 
    u.id,
    u.email,
    u.name,
    u.role,
    u.status,
    u.created_at,
    CASE 
        WHEN a.id IS NULL THEN '❌ NOT IN AUTH.USERS'
        ELSE '✅ IN AUTH.USERS'
    END as auth_status
FROM public.users u
LEFT JOIN auth.users a ON u.email = a.email
WHERE u.role = 'staff'
ORDER BY u.created_at DESC;

-- 4. Cek email confirmation status
SELECT 
    email,
    email_confirmed_at IS NOT NULL as email_confirmed,
    confirmed_at IS NOT NULL as account_confirmed,
    CASE
        WHEN email_confirmed_at IS NULL THEN '⚠️ EMAIL NOT CONFIRMED - Check inbox for verification email'
        ELSE '✅ EMAIL CONFIRMED'
    END as status_message
FROM auth.users
WHERE email LIKE '%staff%';
