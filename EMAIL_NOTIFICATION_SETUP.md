# Setup Email Notification untuk Booking Approval

## Pilihan Metode Email Notification

### Metode 1: Menggunakan Supabase Edge Functions (Recommended)
**Kelebihan:**
- Terintegrasi dengan Supabase
- Gratis untuk usage terbatas
- Secure (API keys tidak exposed ke client)
- Bisa menggunakan SMTP atau service seperti SendGrid, Resend

### Metode 2: Menggunakan EmailJS (Mudah & Cepat)
**Kelebihan:**
- Setup sangat mudah
- Tidak perlu backend
- Free tier tersedia (200 emails/bulan)

### Metode 3: Menggunakan API Service (SendGrid, Resend, Mailgun)
**Kelebihan:**
- Profesional
- Reliable
- Template management

---

## Setup Metode 1: Supabase Edge Functions + Resend

### Langkah 1: Install Supabase CLI
```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Link project
supabase link --project-ref your-project-ref
```

### Langkah 2: Buat Edge Function
```bash
supabase functions new send-booking-email
```

### Langkah 3: Setup Resend
1. Daftar di https://resend.com (Free: 100 emails/day)
2. Verify domain atau gunakan domain testing
3. Dapatkan API Key

### Langkah 4: Set Secret di Supabase
```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key
```

### Langkah 5: Deploy Edge Function
```bash
supabase functions deploy send-booking-email
```

---

## Setup Metode 2: EmailJS (Tercepat)

### Langkah 1: Daftar di EmailJS
1. Buka https://www.emailjs.com/
2. Sign up (gratis 200 emails/bulan)
3. Verify email Anda

### Langkah 2: Setup Email Service
1. Masuk ke Dashboard EmailJS
2. Klik **Email Services** → **Add New Service**
3. Pilih provider (Gmail, Outlook, atau Custom SMTP)
4. Connect email Anda
5. Catat **Service ID**

### Langkah 3: Buat Email Template
1. Klik **Email Templates** → **Create New Template**
2. Buat template dengan variables:
```
Subject: Booking Anda {{status}} - {{room_name}}

Hi {{user_name}},

Booking Anda untuk:
- Ruangan: {{room_name}}
- Tanggal: {{booking_date}}
- Waktu: {{start_time}} - {{end_time}}
- Acara: {{event_name}}

Status: {{status_text}}

{{message}}

Terima kasih,
Tim Booking Room
```
3. Catat **Template ID**

### Langkah 4: Dapatkan Public Key
1. Klik **Account** → **General**
2. Catat **Public Key**

### Langkah 5: Install EmailJS Package
```bash
npm install @emailjs/browser
```

### Langkah 6: Setup Environment Variables
Tambahkan ke `.env`:
```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

---

## Setup Metode 3: SendGrid API

### Langkah 1: Daftar SendGrid
1. Buka https://sendgrid.com/ (Free: 100 emails/day)
2. Sign up dan verify email
3. Buat API Key di Settings → API Keys

### Langkah 2: Install Package
```bash
npm install @sendgrid/mail
```

### Langkah 3: Setup Backend Endpoint
Perlu backend server (Node.js, Express) karena tidak bisa langsung dari client

---

## Implementasi Database Trigger (Otomatis)

### Setup Database Function & Trigger
Jalankan SQL ini di Supabase SQL Editor:

```sql
-- Buat table untuk email queue
CREATE TABLE IF NOT EXISTS email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE
);

-- Index untuk query performance
CREATE INDEX idx_email_queue_status ON email_queue(status);
CREATE INDEX idx_email_queue_booking_id ON email_queue(booking_id);

-- Function untuk menambahkan email ke queue
CREATE OR REPLACE FUNCTION add_email_to_queue()
RETURNS TRIGGER AS $$
BEGIN
  -- Hanya trigger jika status berubah ke approved atau rejected
  IF NEW.status IN ('approved', 'rejected') AND (OLD.status IS NULL OR OLD.status != NEW.status) THEN
    INSERT INTO email_queue (booking_id, to_email, subject, body)
    VALUES (
      NEW.id,
      NEW.user_email,
      CASE 
        WHEN NEW.status = 'approved' THEN 'Booking Disetujui - ' || NEW.room_name
        WHEN NEW.status = 'rejected' THEN 'Booking Ditolak - ' || NEW.room_name
      END,
      'Hi ' || NEW.user_name || ',

Booking Anda untuk:
- Ruangan: ' || NEW.room_name || '
- Tanggal: ' || TO_CHAR(NEW.booking_date, 'DD Mon YYYY') || '
- Waktu: ' || NEW.start_time || ' - ' || NEW.end_time || '
- Acara: ' || NEW.event_name || '

Status: ' || CASE 
  WHEN NEW.status = 'approved' THEN 'DISETUJUI ✓'
  WHEN NEW.status = 'rejected' THEN 'DITOLAK ✗'
END || '

' || COALESCE(NEW.rejection_reason, '') || '

Terima kasih,
Tim Booking Room'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Buat trigger
DROP TRIGGER IF EXISTS booking_status_changed ON bookings;
CREATE TRIGGER booking_status_changed
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION add_email_to_queue();
```

---

## Rekomendasi

**Untuk Development/Testing:**
- Gunakan **EmailJS** (paling mudah, tidak perlu backend)

**Untuk Production:**
- Gunakan **Supabase Edge Functions + Resend** (lebih secure dan scalable)
- Atau setup backend dengan **SendGrid**

---

## Testing Email Notification

Setelah setup, test dengan:
1. Login sebagai admin
2. Buka Admin Dashboard → Booking Management
3. Approve/Reject booking
4. User akan menerima email notifikasi

---

## Troubleshooting

### Email tidak terkirim
- Cek spam folder
- Verifikasi email configuration
- Cek API key masih valid
- Cek quota/limit service

### Rate Limit
- EmailJS: 200 emails/bulan (free tier)
- Resend: 100 emails/hari (free tier)
- SendGrid: 100 emails/hari (free tier)

### Security
- Jangan simpan API keys di client-side code
- Gunakan environment variables
- Untuk production, gunakan backend/edge functions
