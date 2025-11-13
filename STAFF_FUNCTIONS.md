# 📋 Staff Functions - Email Notification System

## Overview
Staff dapat memproses booking dan mengirim notifikasi email otomatis ke user ketika booking di-approve atau di-reject.

---

## ✨ Fitur Staff Email Notification

### 1. **Automatic Email Notification**
Ketika staff approve/reject booking:
- ✅ Email otomatis terkirim ke user
- 🔔 In-app notification dibuat
- 📝 Rejection reason disertakan (jika ditolak)
- ✨ Toast notification untuk konfirmasi

### 2. **Dual Notification System**
- **Email**: Dikirim ke email user (via EmailJS)
- **In-App**: Notifikasi di aplikasi (via notification service)

---

## 🚀 Cara Menggunakan (Staff)

### Approve Booking:

1. Login sebagai **Staff**
2. Buka **Staff Dashboard** → **Process Bookings**
3. Pilih booking dengan status **Pending**
4. Klik tombol **Approve Booking**
5. Sistem akan:
   - Update status booking menjadi "approved"
   - Kirim email ke user
   - Buat in-app notification
   - Tampilkan toast success

### Reject Booking:

1. Login sebagai **Staff**
2. Buka **Staff Dashboard** → **Process Bookings**
3. Pilih booking dengan status **Pending**
4. Klik tombol **Reject Booking**
5. Masukkan **alasan penolakan** di modal
6. Klik **Reject Booking** di modal
7. Sistem akan:
   - Update status booking menjadi "rejected"
   - Simpan rejection reason
   - Kirim email dengan alasan penolakan
   - Buat in-app notification
   - Tampilkan toast success

---

## 📧 Email Template untuk Staff

Email yang dikirim memiliki format:

**Untuk Approval:**
```
Subject: Booking Disetujui - [Nama Ruangan]

Hi [Nama User],

Booking Anda untuk:
- Ruangan: [Nama Ruangan]
- Tanggal: [Tanggal]
- Waktu: [Start Time] - [End Time]
- Acara: [Event Name]

Status: DISETUJUI ✓

Terima kasih,
Tim Booking Room
```

**Untuk Rejection:**
```
Subject: Booking Ditolak - [Nama Ruangan]

Hi [Nama User],

Booking Anda untuk:
- Ruangan: [Nama Ruangan]
- Tanggal: [Tanggal]
- Waktu: [Start Time] - [End Time]
- Acara: [Event Name]

Status: DITOLAK ✗

Alasan: [Rejection Reason]

Terima kasih,
Tim Booking Room
```

---

## 🔧 Technical Implementation

### Files Modified:
1. **`src/pages/staff/StaffProcessBookings.tsx`**
   - Added email service integration
   - Added notification service integration
   - Enhanced approve/reject functions
   - Added toast notifications

### Functions Added:

#### `handleApproveBooking()`
```typescript
// 1. Update booking status to "approved"
// 2. Create in-app notification
// 3. Send email notification
// 4. Show toast notification
```

#### `handleRejectBooking()`
```typescript
// 1. Update booking status to "rejected"
// 2. Save rejection reason
// 3. Create in-app notification with reason
// 4. Send email notification with reason
// 5. Show toast notification
```

---

## 🎯 User Experience

### Dari Sisi User:
1. User membuat booking → Status: **Pending**
2. Staff approve/reject booking
3. User menerima:
   - 📧 Email notification
   - 🔔 In-app notification (bell icon di navbar)
   - 📱 Real-time status update

### Dari Sisi Staff:
1. Staff melihat list booking pending
2. Staff approve/reject dengan 1 klik
3. Staff mendapat konfirmasi:
   - ✅ "Booking approved and email sent to [User Name]"
   - ⚠️ "Booking approved but email notification failed" (jika email gagal)

---

## 🔒 Permissions & Access

### Staff dapat:
- ✅ View semua bookings (pending, approved, rejected)
- ✅ Approve booking yang pending
- ✅ Reject booking dengan alasan
- ✅ Cancel booking yang sudah approved
- ✅ Mengirim email notification otomatis
- ✅ Membuat in-app notifications

### Staff tidak dapat:
- ❌ Delete bookings (hanya admin)
- ❌ Edit booking details langsung (hanya status)
- ❌ Access admin dashboard
- ❌ Manage users atau rooms

---

## 📊 Notification Tracking

### In-App Notifications:
- Tersimpan di database
- User dapat view di notification bell
- Mark as read functionality
- History tracking

### Email Notifications:
- Dikirim via EmailJS
- Status tracked (sent/failed)
- Error handling built-in
- Retry mechanism available (via admin)

---

## 🐛 Troubleshooting

### Email tidak terkirim:

**Solusi:**
1. Cek EmailJS configuration di `.env`
2. Verify EmailJS service masih aktif
3. Check email quota (free: 200/bulan)
4. Lihat console log untuk error details

### In-app notification tidak muncul:

**Solusi:**
1. Cek notification service configuration
2. Refresh halaman user
3. Check database untuk notification records

### Toast notification tidak muncul:

**Solusi:**
1. Pastikan sonner package terinstall
2. Check toast provider di App.tsx
3. Clear browser cache

---

## 📝 Best Practices untuk Staff

1. **Selalu berikan alasan yang jelas** saat reject booking
2. **Review booking details** sebelum approve/reject
3. **Check room availability** untuk tanggal/waktu yang diminta
4. **Respond cepat** untuk booking pending (dalam 24 jam)
5. **Gunakan rejection reason** yang profesional dan informatif

### Contoh Rejection Reasons yang Baik:
- ✅ "Ruangan sudah dibooking untuk waktu tersebut"
- ✅ "Kapasitas ruangan tidak mencukupi untuk jumlah peserta"
- ✅ "Ruangan sedang maintenance pada tanggal tersebut"
- ✅ "Mohon booking lebih awal (minimal 3 hari sebelumnya)"

### Contoh Rejection Reasons yang Kurang Baik:
- ❌ "Tidak bisa"
- ❌ "Ditolak"
- ❌ "Ruangan tidak tersedia" (terlalu umum)

---

## 🔄 Workflow Diagram

```
User Creates Booking
        ↓
   Status: PENDING
        ↓
Staff Reviews Booking
        ↓
    ┌───────┴───────┐
    ↓               ↓
 APPROVE         REJECT
    ↓               ↓
Update DB      Update DB
    ↓            + Reason
Send Email      Send Email
    ↓               ↓
Create Notif   Create Notif
    ↓               ↓
Toast Success  Toast Success
    ↓               ↓
User Notified  User Notified
```

---

## 📚 Related Documentation

- `EMAIL_SETUP_GUIDE.md` - Setup email notification
- `EMAIL_QUICKSTART.md` - Quick setup guide
- `EMAIL_NOTIFICATION_SETUP.md` - Detailed notification config
- `src/lib/emailService.ts` - Email service implementation
- `src/lib/notificationService.ts` - Notification service

---

## ✅ Testing Checklist untuk Staff

- [ ] Login sebagai staff
- [ ] View booking list
- [ ] Approve booking dan verify email diterima
- [ ] Reject booking dengan alasan dan verify email
- [ ] Check in-app notification di user account
- [ ] Verify toast notifications muncul
- [ ] Test dengan berbagai email providers (Gmail, Outlook, dll)
- [ ] Test dengan booking yang berbeda-beda

---

## 🎓 Training untuk Staff Baru

1. **Setup Access**: Admin memberikan role "staff"
2. **Login**: Login dengan credentials staff
3. **Dashboard Tour**: Explore Staff Dashboard menu
4. **Practice**: Coba approve/reject test bookings
5. **Email Check**: Verify email notifications terkirim
6. **Documentation**: Baca panduan ini dan EMAIL_SETUP_GUIDE.md

---

## 💡 Tips & Tricks

1. **Bulk Processing**: Staff bisa approve multiple bookings secara berurutan
2. **Filter by Status**: Gunakan filter untuk focus pada pending bookings
3. **Email Verification**: Cek email box sendiri dengan test booking
4. **Rejection Template**: Buat template rejection reasons yang sering digunakan
5. **Communication**: Follow up dengan user via phone/chat jika perlu clarification

---

Sistem staff notification sudah terintegrasi dengan email service dan siap digunakan! 🎉
