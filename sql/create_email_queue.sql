-- Email Queue Table
-- Tabel ini menyimpan queue email yang akan dikirim ke user
-- Bisa digunakan untuk retry mechanism dan tracking email status

CREATE TABLE IF NOT EXISTS email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  to_email TEXT NOT NULL,
  to_name TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  template_type TEXT CHECK (template_type IN ('booking_approved', 'booking_rejected', 'booking_confirmation', 'booking_cancelled')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE,
  last_attempt_at TIMESTAMP WITH TIME ZONE
);

-- Indexes untuk performance
CREATE INDEX IF NOT EXISTS idx_email_queue_status ON email_queue(status);
CREATE INDEX IF NOT EXISTS idx_email_queue_booking_id ON email_queue(booking_id);
CREATE INDEX IF NOT EXISTS idx_email_queue_created_at ON email_queue(created_at);

-- Enable Row Level Security
ALTER TABLE email_queue ENABLE ROW LEVEL SECURITY;

-- Policy: Admin can view all email queue
CREATE POLICY "Admin can view all email queue" ON email_queue
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.role = 'admin'
    )
  );

-- Policy: System can insert email queue (for triggers)
CREATE POLICY "System can insert email queue" ON email_queue
  FOR INSERT
  WITH CHECK (true);

-- Policy: System can update email queue (for retry mechanism)
CREATE POLICY "System can update email queue" ON email_queue
  FOR UPDATE
  USING (true);

-- Function untuk menambahkan email ke queue saat booking status berubah
CREATE OR REPLACE FUNCTION add_email_to_queue()
RETURNS TRIGGER AS $$
DECLARE
  email_subject TEXT;
  email_body TEXT;
  template TEXT;
BEGIN
  -- Hanya trigger jika status berubah ke approved atau rejected
  IF NEW.status IN ('approved', 'rejected') AND (OLD.status IS NULL OR OLD.status != NEW.status) THEN
    
    -- Set template type
    template := CASE 
      WHEN NEW.status = 'approved' THEN 'booking_approved'
      WHEN NEW.status = 'rejected' THEN 'booking_rejected'
    END;
    
    -- Set email subject
    email_subject := CASE 
      WHEN NEW.status = 'approved' THEN 'Booking Disetujui - ' || NEW.room_name
      WHEN NEW.status = 'rejected' THEN 'Booking Ditolak - ' || NEW.room_name
    END;
    
    -- Set email body
    email_body := 'Hi ' || NEW.user_name || ',

Booking Anda untuk:
- Ruangan: ' || NEW.room_name || '
- Tanggal: ' || TO_CHAR(NEW.booking_date, 'DD Mon YYYY') || '
- Waktu: ' || NEW.start_time || ' - ' || NEW.end_time || '
- Acara: ' || COALESCE(NEW.event_name, NEW.purpose, '-') || '

Status: ' || CASE 
  WHEN NEW.status = 'approved' THEN 'DISETUJUI ✓'
  WHEN NEW.status = 'rejected' THEN 'DITOLAK ✗'
END || '

' || COALESCE(NEW.rejection_reason, '') || '
' || COALESCE(NEW.admin_notes, '') || '

Terima kasih,
Tim Booking Room';
    
    -- Insert email to queue
    INSERT INTO email_queue (
      booking_id, 
      to_email, 
      to_name,
      subject, 
      body,
      template_type
    )
    VALUES (
      NEW.id,
      NEW.user_email,
      NEW.user_name,
      email_subject,
      email_body,
      template
    );
    
    -- Log activity
    RAISE NOTICE 'Email queued for booking % with status %', NEW.id, NEW.status;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Buat trigger untuk auto-queue email
DROP TRIGGER IF EXISTS booking_status_changed ON bookings;
CREATE TRIGGER booking_status_changed
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION add_email_to_queue();

-- Function untuk retry failed emails
CREATE OR REPLACE FUNCTION retry_failed_emails()
RETURNS INTEGER AS $$
DECLARE
  retry_count INTEGER;
BEGIN
  -- Update failed emails yang belum mencapai max attempts
  UPDATE email_queue
  SET 
    status = 'pending',
    last_attempt_at = NOW()
  WHERE 
    status = 'failed' 
    AND attempts < max_attempts
    AND (
      last_attempt_at IS NULL 
      OR last_attempt_at < NOW() - INTERVAL '1 hour'
    );
  
  GET DIAGNOSTICS retry_count = ROW_COUNT;
  
  RETURN retry_count;
END;
$$ LANGUAGE plpgsql;

-- Function untuk cleanup old sent emails (optional)
CREATE OR REPLACE FUNCTION cleanup_old_emails(days_to_keep INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM email_queue
  WHERE 
    status = 'sent' 
    AND sent_at < NOW() - (days_to_keep || ' days')::INTERVAL;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Function untuk mendapatkan statistik email
CREATE OR REPLACE FUNCTION get_email_stats()
RETURNS TABLE(
  total_emails BIGINT,
  pending_emails BIGINT,
  sent_emails BIGINT,
  failed_emails BIGINT,
  success_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) as total_emails,
    COUNT(*) FILTER (WHERE status = 'pending') as pending_emails,
    COUNT(*) FILTER (WHERE status = 'sent') as sent_emails,
    COUNT(*) FILTER (WHERE status = 'failed') as failed_emails,
    CASE 
      WHEN COUNT(*) > 0 THEN 
        ROUND(
          (COUNT(*) FILTER (WHERE status = 'sent')::NUMERIC / COUNT(*)::NUMERIC) * 100, 
          2
        )
      ELSE 0
    END as success_rate
  FROM email_queue;
END;
$$ LANGUAGE plpgsql;

-- Sample query untuk view email queue
-- SELECT * FROM email_queue ORDER BY created_at DESC LIMIT 10;

-- Query untuk retry failed emails
-- SELECT retry_failed_emails();

-- Query untuk cleanup old emails (hapus email yang sudah terkirim lebih dari 30 hari)
-- SELECT cleanup_old_emails(30);

-- Query untuk mendapatkan statistik
-- SELECT * FROM get_email_stats();

COMMENT ON TABLE email_queue IS 'Queue untuk email notifikasi ke user';
COMMENT ON COLUMN email_queue.booking_id IS 'Reference ke booking yang terkait';
COMMENT ON COLUMN email_queue.status IS 'Status email: pending, sent, failed';
COMMENT ON COLUMN email_queue.attempts IS 'Jumlah percobaan mengirim email';
COMMENT ON COLUMN email_queue.max_attempts IS 'Maksimum percobaan sebelum dianggap failed permanent';
