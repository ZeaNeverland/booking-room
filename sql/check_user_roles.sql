-- =====================================================
-- CHECK USER ROLES IN DATABASE
-- =====================================================

-- Check all users and their roles
SELECT 
    id,
    email,
    name,
    role,
    status,
    created_at
FROM public.users
ORDER BY created_at DESC;

-- Check specific user
-- Ganti email sesuai kebutuhan
SELECT 
    id,
    email,
    name,
    role,
    status
FROM public.users
WHERE email = 'YOUR_EMAIL_HERE';

-- Update user to admin
-- Ganti email sesuai kebutuhan
UPDATE public.users
SET 
    role = 'admin',
    status = 'active',
    updated_at = NOW()
WHERE email = 'YOUR_EMAIL_HERE';

-- Verify update
SELECT 
    id,
    email,
    name,
    role,
    status
FROM public.users
WHERE email = 'YOUR_EMAIL_HERE';
