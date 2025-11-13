-- =====================================================
-- FIX TABEL USERS (TANPA HAPUS DATA)
-- =====================================================
-- Script ini akan memperbaiki tabel users TANPA menghapus data
-- Jalankan step by step sesuai kebutuhan
-- =====================================================

-- =====================================================
-- STEP 1: HAPUS KOLOM PASSWORD (jika ada)
-- =====================================================
-- Password TIDAK BOLEH ada di tabel users!
-- Password dikelola oleh Supabase Auth di tabel auth.users

ALTER TABLE public.users DROP COLUMN IF EXISTS password CASCADE;
ALTER TABLE public.users DROP COLUMN IF EXISTS encrypted_password CASCADE;
ALTER TABLE public.users DROP COLUMN IF EXISTS hashed_password CASCADE;

-- =====================================================
-- STEP 2: PASTIKAN KOLOM WAJIB ADA
-- =====================================================

-- Tambah kolom jika belum ada (dengan default value)
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS id uuid PRIMARY KEY DEFAULT gen_random_uuid();

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS email text UNIQUE NOT NULL;

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT 'User';

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user';

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS department text;

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT NOW();

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT NOW();

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS last_login timestamptz;

-- =====================================================
-- STEP 3: ADD CONSTRAINT (jika belum ada)
-- =====================================================

-- Pastikan role hanya bisa 'user', 'staff', 'admin'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'users_role_check'
    ) THEN
        ALTER TABLE public.users 
        ADD CONSTRAINT users_role_check 
        CHECK (role IN ('user', 'staff', 'admin'));
    END IF;
END $$;

-- Pastikan status hanya bisa 'active', 'inactive', 'suspended'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'users_status_check'
    ) THEN
        ALTER TABLE public.users 
        ADD CONSTRAINT users_status_check 
        CHECK (status IN ('active', 'inactive', 'suspended'));
    END IF;
END $$;

-- =====================================================
-- STEP 4: CREATE/RECREATE TRIGGER
-- =====================================================

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Hapus fungsi lama jika ada
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Buat fungsi baru
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Insert user ke tabel public.users
    INSERT INTO public.users (
        id, 
        email, 
        name, 
        role, 
        status, 
        created_at, 
        updated_at
    ) VALUES (
        NEW.id,
        NEW.email,
        COALESCE(
            NEW.raw_user_meta_data->>'name',
            split_part(NEW.email, '@', 1)
        ),
        COALESCE(
            NEW.raw_user_meta_data->>'role',
            'user'
        ),
        'active',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        updated_at = NOW();
    
    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        -- Log error tapi jangan gagalkan insert di auth.users
        RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
        RETURN NEW;
END;
$$;

-- Buat trigger baru
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- STEP 5: UPDATE EXISTING DATA (jika perlu)
-- =====================================================

-- Set default value untuk role yang NULL
UPDATE public.users 
SET role = 'user' 
WHERE role IS NULL;

-- Set default value untuk status yang NULL
UPDATE public.users 
SET status = 'active' 
WHERE status IS NULL;

-- Set default value untuk name yang NULL atau kosong
UPDATE public.users 
SET name = split_part(email, '@', 1)
WHERE name IS NULL OR name = '';

-- Set updated_at untuk record lama yang NULL
UPDATE public.users 
SET updated_at = created_at 
WHERE updated_at IS NULL;

-- =====================================================
-- STEP 6: FIX RLS POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Users can update their own data" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;

-- Policy: User bisa lihat data sendiri
CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Policy: Admin & Staff bisa lihat semua
CREATE POLICY "Admin and staff can view all users"
    ON public.users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid()
            AND role IN ('admin', 'staff')
        )
    );

-- Policy: User bisa update data sendiri
CREATE POLICY "Users can update own profile"
    ON public.users
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Policy: System bisa insert (untuk trigger)
CREATE POLICY "System can insert users"
    ON public.users
    FOR INSERT
    WITH CHECK (true);

-- Policy: Admin bisa update semua
CREATE POLICY "Admin can update all users"
    ON public.users
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- =====================================================
-- STEP 7: VERIFIKASI HASIL
-- =====================================================

-- Cek struktur tabel
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'users'
ORDER BY ordinal_position;

-- Cek trigger
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND event_object_table = 'users'
  AND trigger_name = 'on_auth_user_created';

-- Cek RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE tablename = 'users';

-- Cek data users
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
    COUNT(CASE WHEN role = 'staff' THEN 1 END) as staff,
    COUNT(CASE WHEN role = 'user' THEN 1 END) as users,
    COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users
FROM public.users;

-- =====================================================
-- KESIMPULAN
-- =====================================================
/*
Setelah menjalankan script ini:
✅ Tabel users diperbaiki tanpa menghapus data
✅ Kolom password dihapus (jika ada)
✅ Semua kolom wajib ada dengan constraint
✅ Trigger dibuat/diperbaiki untuk auto-create user
✅ RLS policies diperbaiki untuk keamanan

TIDAK PERLU:
❌ Hapus tabel
❌ Buat tabel baru
❌ Hapus data users
❌ Re-register semua user

Data yang sudah ada TETAP AMAN! ✅
*/
