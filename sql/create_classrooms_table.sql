-- Create rooms table for room management
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Classroom', 'Laboratory', 'Computer Lab', 'Science Lab', 'Library', 'Auditorium', 'Meeting Room')),
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  floor INTEGER NOT NULL DEFAULT 1,
  building TEXT NOT NULL,
  facilities TEXT, -- JSON string array: ["Projector", "Whiteboard", etc]
  image TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_type ON rooms(type);
CREATE INDEX IF NOT EXISTS idx_rooms_building ON rooms(building);
-- Add composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_rooms_type_status ON rooms(type, status);
CREATE INDEX IF NOT EXISTS idx_rooms_building_floor ON rooms(building, floor);

-- Enable Row Level Security (RLS)
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- Create policies for rooms table
-- Allow everyone to read rooms
CREATE POLICY "Allow public read access to rooms"
  ON rooms FOR SELECT
  USING (true);

-- Allow authenticated users with staff role to insert rooms
CREATE POLICY "Allow staff to insert rooms"
  ON rooms FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'staff'
    )
  );

-- Allow authenticated users with staff role to update rooms
CREATE POLICY "Allow staff to update rooms"
  ON rooms FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'staff'
    )
  );

-- Allow authenticated users with staff role to delete rooms
CREATE POLICY "Allow staff to delete rooms"
  ON rooms FOR DELETE
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'staff'
    )
  );

-- Insert sample data (optional - remove if not needed)
INSERT INTO rooms (name, type, capacity, floor, building, facilities, image, status) VALUES
  ('Room 101', 'Classroom', 30, 1, 'Main Building', '["Projector", "Whiteboard", "AC", "Sound System"]', 'https://images.unsplash.com/photo-1562774053-701939374585', 'active'),
  ('Lab A', 'Computer Lab', 40, 2, 'Technology Building', '["Computers", "Projector", "AC", "High-speed Internet"]', 'https://images.unsplash.com/photo-1580582932707-520aed937b7b', 'active'),
  ('Science Lab 1', 'Science Lab', 25, 3, 'Science Building', '["Lab Equipment", "Safety Cabinets", "Fume Hood", "Eye Wash Station"]', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d', 'active'),
  ('Auditorium', 'Auditorium', 200, 1, 'Main Building', '["Stage", "Sound System", "Lighting", "Projector", "AC"]', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04', 'active'),
  ('Meeting Room 301', 'Meeting Room', 15, 3, 'Administration Building', '["TV Screen", "Whiteboard", "Conference Table", "AC"]', 'https://images.unsplash.com/photo-1497366216548-37526070297c', 'active');

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to call the function
CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
