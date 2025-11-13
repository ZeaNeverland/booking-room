# 📧 Panduan Setup Email Notification

## Ringkasan
Sistem ini menggunakan **EmailJS** untuk mengirim email notifikasi ke user ketika booking mereka di-approve atau di-reject oleh admin.

---

## 🚀 Langkah Setup EmailJS

### 1. Daftar ke EmailJS

1. Buka https://www.emailjs.com/
2. Klik **Sign Up** (gratis untuk 200 emails/bulan)
3. Verifikasi email Anda
4. Login ke dashboard EmailJS

### 2. Setup Email Service

1. Di dashboard EmailJS, klik **Email Services**
2. Klik **Add New Service**
3. Pilih email provider yang ingin Anda gunakan:
   - **Gmail** (paling mudah untuk development)
   - **Outlook/Hotmail**
   - **Yahoo**
   - **Custom SMTP** (untuk email domain sendiri)

#### Untuk Gmail:
1. Pilih **Gmail**
2. Klik **Connect Account**
3. Login dengan akun Gmail Anda
4. Allow access untuk EmailJS
5. **Catat Service ID** yang ditampilkan (contoh: `service_abc123`)

#### Untuk Custom SMTP:
1. Pilih **Custom SMTP**
2. Isi data SMTP server:
   - SMTP Server: smtp.yourdomain.com
   - Port: 587 (atau 465 untuk SSL)
   - Username: your-email@yourdomain.com
   - Password: your-password
3. Test connection
4. **Catat Service ID**

### 3. Buat Email Template

#### Template 1: Booking Status (Approval/Rejection)

1. Klik **Email Templates**
2. Klik **Create New Template**
3. Isi template dengan konten berikut:

**Template Name:** `Booking Status Notification`

**Subject:** 
```
{{subject}}
```

**Content (HTML):**
```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #333;">Hi {{user_name}},</h2>
  
  <p>Booking Anda telah diproses dengan detail sebagai berikut:</p>
  
  <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <table style="width: 100%;">
      <tr>
        <td style="padding: 8px; font-weight: bold;">Ruangan:</td>
        <td style="padding: 8px;">{{room_name}}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Tanggal:</td>
        <td style="padding: 8px;">{{booking_date}}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Waktu:</td>
        <td style="padding: 8px;">{{start_time}} - {{end_time}}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Acara:</td>
        <td style="padding: 8px;">{{event_name}}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Status:</td>
        <td style="padding: 8px; font-weight: bold; color: #2563eb;">{{status_text}}</td>
      </tr>
    </table>
  </div>
  
  {{#if message}}
  <div style="background-color: #fffbeb; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0;">
    <p style="margin: 0;"><strong>Catatan Admin:</strong></p>
    <p style="margin: 10px 0 0 0;">{{message}}</p>
  </div>
  {{/if}}
  
  <p style="margin-top: 30px;">Terima kasih telah menggunakan layanan booking kami.</p>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #6b7280; font-size: 12px;">
    Email ini dikirim otomatis oleh sistem. Jangan balas email ini.
  </p>
</div>
```

4. Klik **Save**
5. **Catat Template ID** (contoh: `template_xyz789`)

#### Template 2: Booking Confirmation (Optional)

Untuk email konfirmasi ketika user membuat booking baru:

1. Buat template baru
2. Gunakan content serupa tapi dengan pesan konfirmasi
3. **Catat Template ID** untuk confirmation template

### 4. Dapatkan Public Key

1. Klik menu **Account** di sidebar
2. Pilih **General**
3. Scroll ke **API Keys**
4. **Catat Public Key** (contoh: `aB1cD2eF3gH4iJ5k`)

---

## ⚙️ Konfigurasi Project

### 1. Setup Environment Variables

Buat file `.env` di root project (jika belum ada) dan tambahkan:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# EmailJS Configuration
VITE_EMAILJS_SERVICE_ID=service_abc123
VITE_EMAILJS_TEMPLATE_ID=template_xyz789
VITE_EMAILJS_CONFIRMATION_TEMPLATE_ID=template_confirmation_123
VITE_EMAILJS_PUBLIC_KEY=aB1cD2eF3gH4iJ5k
```

**⚠️ Penting:** Ganti value dengan credential EmailJS Anda yang sebenarnya!

### 2. Restart Development Server

Setelah menambahkan environment variables, restart server:

```bash
npm run dev
```

atau jika menggunakan Vite:

```bash
vite
```

---

## 🧪 Testing Email Notification

### Cara 1: Menggunakan Email Test Page (Recommended)

1. Login sebagai admin
2. Buka **Admin Dashboard**
3. Klik menu **Email Test** di sidebar
4. Masukkan email Anda di form test
5. Klik **Send Test Email**
6. Cek inbox email Anda

### Cara 2: Test Langsung di Booking Management

1. Login sebagai admin
2. Buka **Admin Dashboard** → **Bookings**
3. Pilih booking dengan status "pending"
4. Klik action menu (⋮) → **Approve** atau **Reject**
5. User akan menerima email notification

### Cara 3: Buat Booking Baru dan Approve

1. Login sebagai user biasa
2. Buka halaman **Booking**
3. Buat booking baru dengan email Anda
4. Logout dan login sebagai admin
5. Approve booking tersebut
6. Cek email Anda

---

## 📊 Monitoring Email

### Check Email Queue (Optional)

Jika Anda menggunakan database queue (SQL sudah disediakan):

1. Buka Supabase Dashboard
2. Pilih **SQL Editor**
3. Jalankan query:

```sql
-- Lihat semua email di queue
SELECT * FROM email_queue ORDER BY created_at DESC LIMIT 20;

-- Statistik email
SELECT * FROM get_email_stats();

-- Retry failed emails
SELECT retry_failed_emails();
```

---

## 🔧 Troubleshooting

### Email tidak terkirim

**Problem:** Email test gagal atau tidak ada error

**Solution:**
1. Cek console browser untuk error messages
2. Pastikan environment variables sudah diset dengan benar
3. Restart development server setelah update .env
4. Verify EmailJS service masih aktif dan connected
5. Cek quota EmailJS (free tier: 200 emails/bulan)

### Error: "Missing Supabase env vars"

**Solution:**
- Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sudah diset di `.env`

### Email masuk ke Spam

**Solution:**
1. Untuk development, mark email sebagai "Not Spam"
2. Untuk production:
   - Setup SPF/DKIM records untuk domain Anda
   - Gunakan dedicated SMTP service
   - Verify sender domain di EmailJS

### Rate Limit Exceeded

**Problem:** Muncul error 429 atau "quota exceeded"

**Solution:**
- Free tier EmailJS: 200 emails/bulan
- Upgrade ke paid plan jika perlu lebih banyak
- Atau gunakan service lain seperti SendGrid, Resend

### Email template tidak render variables

**Problem:** Variables seperti {{user_name}} muncul sebagai text

**Solution:**
1. Pastikan variable names di template EmailJS sama dengan yang dikirim dari code
2. Variables yang tersedia:
   - `to_email`
   - `user_name` / `to_name`
   - `room_name`
   - `booking_date`
   - `start_time`
   - `end_time`
   - `event_name`
   - `status` / `status_text`
   - `message`
   - `subject`

---

## 🎨 Customization

### Mengubah Email Template

1. Login ke EmailJS dashboard
2. Edit template yang sudah ada
3. Customize HTML/CSS sesuai brand Anda
4. Test perubahan dengan Email Test page

### Menambahkan Variables Baru

Di file `src/lib/emailService.ts`, update `templateParams`:

```typescript
const templateParams = {
  // ... existing params
  custom_field: 'custom value',
  another_field: data.newField
};
```

Kemudian tambahkan `{{custom_field}}` di template EmailJS.

### Menggunakan Multiple Templates

Buat template berbeda untuk setiap jenis email:
- Booking Approved → Template A
- Booking Rejected → Template B
- Booking Confirmation → Template C
- Booking Cancelled → Template D

Update code di `emailService.ts` untuk menggunakan template ID yang berbeda.

---

## 📝 Alternative: Setup dengan SendGrid

Jika Anda prefer SendGrid daripada EmailJS:

### 1. Daftar SendGrid
- https://sendgrid.com/
- Free tier: 100 emails/day

### 2. Install Package
```bash
npm install @sendgrid/mail
```

### 3. Setup Backend
SendGrid memerlukan backend server (tidak bisa dari client-side):
- Buat API endpoint di backend Node.js/Express
- Atau gunakan Supabase Edge Functions

### 4. Example Code
```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: 'user@example.com',
  from: 'noreply@yourdomain.com',
  subject: 'Booking Approved',
  html: '<strong>Your booking has been approved!</strong>',
};

await sgMail.send(msg);
```

---

## 🔒 Security Best Practices

1. **Jangan commit `.env` file ke git**
   - Sudah ada di `.gitignore`
   - Gunakan `.env.example` untuk template

2. **Protect API Keys**
   - EmailJS Public Key aman digunakan di client-side
   - Untuk production, pertimbangkan backend/edge functions

3. **Validate Email Addresses**
   - Code sudah include basic email validation
   - User email dari Supabase auth sudah terverifikasi

4. **Rate Limiting**
   - EmailJS automatically rate limit
   - Untuk custom implementation, tambahkan rate limit di backend

---

## 📚 Resources

- [EmailJS Documentation](https://www.emailjs.com/docs/)
- [EmailJS Template Variables](https://www.emailjs.com/docs/user-guide/dynamic-variables/)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [SendGrid Documentation](https://docs.sendgrid.com/)

---

## ✅ Checklist Setup

- [ ] Daftar ke EmailJS
- [ ] Setup email service (Gmail/SMTP)
- [ ] Buat email template
- [ ] Catat Service ID, Template ID, dan Public Key
- [ ] Update file `.env` dengan credentials
- [ ] Install package `@emailjs/browser`
- [ ] Restart development server
- [ ] Test email dengan Email Test page
- [ ] Test approval/rejection booking
- [ ] Verify email diterima dengan benar

---

## 💡 Tips

1. **Development**: Gunakan email pribadi Anda untuk testing
2. **Staging**: Setup dedicated test email account
3. **Production**: Gunakan professional email service dan domain
4. **Monitoring**: Setup email logging untuk track delivery status
5. **Backup**: Simpan copy credentials di secure location (password manager)

---

Jika ada pertanyaan atau issues, check console log browser dan EmailJS dashboard untuk error details.
