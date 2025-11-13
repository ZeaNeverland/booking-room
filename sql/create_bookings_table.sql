-- Create bookings table for storing room booking history
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    user_phone VARCHAR(50) NOT NULL,
    organization VARCHAR(255),
    room_name VARCHAR(255) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    event_description TEXT,
    attendees INTEGER NOT NULL CHECK (attendees > 0),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bookings_user_email ON bookings(user_email);
CREATE INDEX IF NOT EXISTS idx_bookings_room_name ON bookings(room_name);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);
-- Add composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_bookings_date_room ON bookings(booking_date, room_name);
CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings(booking_date, status);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to call the function before any update
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data (optional)
INSERT INTO bookings (user_name, user_email, user_phone, organization, room_name, event_name, event_description, attendees, booking_date, start_time, end_time, status) VALUES
('Ahmad Fauzi', 'ahmad.fauzi@example.com', '081234567890', 'PT Teknologi Maju', 'HALL', 'Seminar Teknologi 2025', 'Seminar tentang perkembangan teknologi terkini', 100, '2025-11-10', '09:00:00', '12:00:00', 'approved'),
('Siti Nurhaliza', 'siti.nurhaliza@example.com', '081234567891', 'Universitas Indonesia', 'L.1', 'Praktikum Pemrograman', 'Praktikum mata kuliah pemrograman web', 30, '2025-11-08', '13:00:00', '15:00:00', 'approved'),
('Budi Santoso', 'budi.santoso@example.com', '081234567892', 'Komunitas Developer', 'L.16', 'Workshop React', 'Workshop pengembangan aplikasi dengan React', 25, '2025-11-12', '10:00:00', '16:00:00', 'pending'),
('Maya Putri', 'maya.putri@example.com', '081234567893', 'SMK Negeri 1', 'Ruang 10', 'Rapat Koordinasi', 'Rapat koordinasi kegiatan sekolah', 15, '2025-11-07', '14:00:00', '16:00:00', 'approved'),
('Rizki Ramadan', 'rizki.ramadan@example.com', '081234567894', 'Start-up XYZ', 'OR1', 'Meeting Client', 'Pertemuan dengan klien potensial', 8, '2025-11-09', '09:00:00', '11:00:00', 'rejected'),
('Dewi Lestari', 'dewi.lestari@example.com', '081234567895', 'Yayasan Pendidikan', 'L.IPA', 'Pelatihan Guru', 'Pelatihan metode pengajaran IPA', 20, '2025-11-15', '08:00:00', '12:00:00', 'pending');

-- Add Row Level Security (RLS) policies if needed
-- Enable RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read bookings (for public history view)
CREATE POLICY "Allow public read access" ON bookings
    FOR SELECT
    USING (true);

-- Allow authenticated users to insert bookings
CREATE POLICY "Allow authenticated users to insert" ON bookings
    FOR INSERT
    WITH CHECK (true);

-- Allow users to update their own bookings (optional - based on email match)
CREATE POLICY "Allow users to update own bookings" ON bookings
    FOR UPDATE
    USING (user_email = current_setting('request.jwt.claims', true)::json->>'email');
