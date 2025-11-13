-- =====================================================
-- FIX TRIGGER: handle_new_user() untuk support kolom password
-- =====================================================
-- Jalankan di Supabase SQL Editor
-- =====================================================

-- Drop trigger lama
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Drop function lama
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Buat function baru yang handle kolom password
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Check apakah kolom password exists di tabel users
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'password'
  ) THEN
    -- Jika kolom password ada, insert dengan default value
    INSERT INTO public.users (id, email, name, role, password)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
      COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
      'managed_by_supabase_auth'
    );
  ELSE
    -- Jika kolom password tidak ada, insert tanpa password
    INSERT INTO public.users (id, email, name, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
      COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    );
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error tapi jangan block registration
    RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Buat ulang trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- Verify trigger berhasil dibuat
-- =====================================================
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- =====================================================
-- Test function
-- =====================================================
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- =====================================================
-- SETELAH JALANKAN SCRIPT INI:
-- =====================================================
-- 1. ✅ Trigger akan otomatis handle kolom password
-- 2. ✅ Jika kolom password ada, akan diisi 'managed_by_supabase_auth'
-- 3. ✅ Jika kolom password tidak ada, skip saja
-- 4. ✅ Error tidak akan block registration
-- 5. ✅ Coba register user baru di aplikasi
