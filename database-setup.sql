-- ==========================================
-- EDU RESERVE DESK - DATABASE SETUP
-- ==========================================
-- Run all these SQL scripts in your Supabase SQL Editor
-- in the following order:

-- 1. Create Users table (if not exists via Supabase Auth)
-- 2. Create Classrooms table
-- 3. Create Bookings table  
-- 4. Create Email Queue table
-- 5. Create Notifications table

-- ==========================================
-- 1. CLASSROOMS TABLE
-- ==========================================
-- See: sql/create_classrooms_table.sql
-- This table stores all rooms/classrooms available for booking

-- ==========================================
-- 2. BOOKINGS TABLE
-- ==========================================
-- See: sql/create_bookings_table.sql
-- This table stores all booking requests and their status

-- ==========================================
-- 3. EMAIL QUEUE TABLE
-- ==========================================
-- See: sql/create_email_queue.sql
-- This table queues emails to be sent

-- ==========================================
-- QUICK SETUP INSTRUCTIONS
-- ==========================================

-- Step 1: Run sql/create_classrooms_table.sql
-- Step 2: Run sql/create_bookings_table.sql
-- Step 3: Run sql/create_email_queue.sql

-- Step 4: Verify tables created:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('classrooms', 'bookings', 'email_queue');

-- Step 5: Verify sample data (optional):
SELECT COUNT(*) as total_rooms FROM classrooms;
SELECT COUNT(*) as total_bookings FROM bookings;

-- ==========================================
-- TROUBLESHOOTING
-- ==========================================

-- If classrooms table doesn't exist:
-- Error: "relation classrooms does not exist"
-- Solution: Run sql/create_classrooms_table.sql

-- If bookings table doesn't exist:
-- Error: "relation bookings does not exist"  
-- Solution: Run sql/create_bookings_table.sql

-- For detailed setup guide, see:
-- - CLASSROOMS_TABLE_SETUP.md (for classrooms)
-- - DATABASE_SETUP.md (for general database setup)
