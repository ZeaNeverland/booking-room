-- Fix: Hapus kolom password jika ada (password sudah di-handle oleh Supabase Auth)
-- Jalankan script ini di Supabase SQL Editor

-- 1. Hapus kolom password jika ada
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'password'
    ) THEN
        ALTER TABLE public.users DROP COLUMN password;
        RAISE NOTICE 'Column password dropped successfully';
    ELSE
        RAISE NOTICE 'Column password does not exist';
    END IF;
END $$;

-- 2. Tambahkan policy untuk INSERT (untuk auto-create user saat login)
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
CREATE POLICY "Enable insert for authenticated users"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 3. Tambahkan policy untuk service role (untuk trigger)
DROP POLICY IF EXISTS "Service role can insert users" ON public.users;
CREATE POLICY "Service role can insert users"
  ON public.users
  FOR INSERT
  TO service_role
  WITH CHECK (true);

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

-- 5. Verify policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE tablename = 'users'
ORDER BY policyname;

-- 6. Test insert (optional - uncomment untuk test)
-- INSERT INTO public.users (id, email, name, role, status)
-- VALUES (
--     gen_random_uuid(),
--     'test@example.com',
--     'Test User',
--     'user',
--     'active'
-- );
