# ⚡ Quick Start - Email Notification

## Setup dalam 5 Menit

### 1️⃣ Daftar EmailJS (1 menit)
- Buka: https://www.emailjs.com/
- Sign up (gratis)
- Verify email

### 2️⃣ Setup Email Service (2 menit)
1. Dashboard → **Email Services** → **Add New Service**
2. Pilih **Gmail** → **Connect Account** → Login
3. **Copy Service ID** (contoh: `service_abc123`)

### 3️⃣ Buat Template (1 menit)
1. Dashboard → **Email Templates** → **Create New Template**
2. Copy-paste template ini:

**Subject:**
```
{{subject}}
```

**Content:**
```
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

3. Save dan **copy Template ID**

### 4️⃣ Get Public Key (30 detik)
1. Dashboard → **Account** → **General**
2. **Copy Public Key**

### 5️⃣ Update .env (30 detik)
```env
VITE_EMAILJS_SERVICE_ID=service_abc123
VITE_EMAILJS_TEMPLATE_ID=template_xyz789
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

### 6️⃣ Restart Server
```bash
npm run dev
```

## ✅ Test
1. Login sebagai admin
2. Admin Dashboard → **Email Test**
3. Masukkan email Anda
4. Klik **Send Test Email**
5. Cek inbox! 📧

---

## 🎯 Cara Kerja

Ketika admin **approve/reject** booking di Admin Dashboard:
1. ✅ Status booking diupdate di database
2. 📧 Email otomatis dikirim ke user
3. 🔔 In-app notification dibuat
4. ✨ Toast notification muncul

## 📍 File-File Penting

- `src/lib/emailService.ts` - Email sending logic
- `src/components/admin/EmailTest.tsx` - Test page
- `src/components/admin/BookingManagement.tsx` - Integration
- `.env` - Configuration

## 🐛 Troubleshooting

**Email tidak terkirim?**
- Cek console browser untuk errors
- Pastikan .env sudah benar
- Restart development server
- Verify EmailJS service masih connected

**Variables tidak muncul?**
- Pastikan nama variable di template sama dengan code
- Contoh: `{{user_name}}` bukan `{{userName}}`

## 💰 Pricing
- **Free**: 200 emails/bulan ✅
- **Personal**: $10/bulan, 10K emails
- **Team**: $50/bulan, 50K emails

---

**Selesai!** 🎉 Sistem email notification sudah siap digunakan.

Untuk dokumentasi lengkap, lihat: `EMAIL_SETUP_GUIDE.md`
