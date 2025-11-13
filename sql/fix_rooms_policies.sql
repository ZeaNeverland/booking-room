-- Fix RLS Policies for Rooms Table
-- Run this if you can't add rooms

-- First, drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to rooms" ON rooms;
DROP POLICY IF EXISTS "Allow staff to insert rooms" ON rooms;
DROP POLICY IF EXISTS "Allow staff to update rooms" ON rooms;
DROP POLICY IF EXISTS "Allow staff to delete rooms" ON rooms;

-- Create simpler policies that work with your authentication

-- 1. Allow everyone to read rooms (for public viewing)
CREATE POLICY "Enable read access for all users"
  ON rooms FOR SELECT
  USING (true);

-- 2. Allow authenticated users to insert rooms
-- If you don't have a users table with role column, use this simpler version:
CREATE POLICY "Enable insert for authenticated users only"
  ON rooms FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- 3. Allow authenticated users to update rooms
CREATE POLICY "Enable update for authenticated users only"
  ON rooms FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- 4. Allow authenticated users to delete rooms
CREATE POLICY "Enable delete for authenticated users only"
  ON rooms FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Optional: If you have a users table with role='staff', use these instead:
/*
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON rooms;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON rooms;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON rooms;

CREATE POLICY "Enable insert for staff users"
  ON rooms FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'staff'
    )
  );

CREATE POLICY "Enable update for staff users"
  ON rooms FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'staff'
    )
  );

CREATE POLICY "Enable delete for staff users"
  ON rooms FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'staff'
    )
  );
*/

-- Verify RLS is enabled
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- Check if policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'rooms';
