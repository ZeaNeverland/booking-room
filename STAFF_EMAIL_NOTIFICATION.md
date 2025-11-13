# 📧 Staff Email Notification System

## Overview
Sistem notifikasi email terintegrasi untuk staff yang memungkinkan pengiriman email otomatis ke user ketika booking di-approve atau di-reject.

---

## ✨ Fitur Lengkap

### 1. **Automatic Email on Booking Action**
- ✅ Email otomatis terkirim saat staff approve booking
- ❌ Email otomatis terkirim saat staff reject booking (dengan alasan)
- 🔔 In-app notification juga dibuat secara otomatis
- 📱 Toast notification untuk feedback instant

### 2. **Dual Notification System**
- **Email**: Via EmailJS (eksternal)
- **In-App**: Via notification service (internal database)
- **Toast**: UI feedback untuk staff

### 3. **Email Test Page**
- Test approval emails
- Test rejection emails
- Preview templates
- Configuration checker
- Accessible dari Staff Dashboard

---

## 🚀 Quick Start untuk Staff

### Langkah 1: Login sebagai Staff
```
Username: staff@example.com
Password: [your password]
```

### Langkah 2: Access Staff Dashboard
- Navigate ke `/staff/dashboard`
- Atau klik menu "Staff Dashboard" di navigation

### Langkah 3: Test Email (Optional)
1. Klik menu **"Test Email"** di sidebar
2. Masukkan email Anda
3. Test approval/rejection email
4. Verify email diterima

### Langkah 4: Process Real Bookings
1. Klik menu **"Process Bookings"**
2. Pilih booking dengan status **Pending**
3. Review booking details
4. Klik **Approve** atau **Reject**
5. Untuk reject: masukkan alasan penolakan
6. Email otomatis terkirim ke user!

---

## 📋 Workflow Diagram

```
┌─────────────────────┐
│  User Creates       │
│  Booking Request    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Status: PENDING    │
│  (Waiting for       │
│   staff review)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Staff Reviews      │
│  Booking Details    │
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌─────────┐  ┌─────────┐
│ APPROVE │  │ REJECT  │
└────┬────┘  └────┬────┘
     │            │
     ▼            ▼
┌─────────┐  ┌─────────┐
│ Update  │  │ Update  │
│ Status  │  │ Status  │
│ to      │  │ to      │
│Approved │  │Rejected │
└────┬────┘  └────┬────┘
     │            │
     ▼            ▼
┌─────────────────────┐
│ Send Email to User  │
│ (via EmailJS)       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Create In-App       │
│ Notification        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Show Toast to Staff │
│ "Email sent!"       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ User Receives:      │
│ • Email             │
│ • In-app notif      │
│ • Status updated    │
└─────────────────────┘
```

---

## 📧 Email Templates

### Approval Email
```
Subject: Booking Disetujui - [Room Name]

Hi [User Name],

Booking Anda untuk:
- Ruangan: [Room Name]
- Tanggal: [Date]
- Waktu: [Start Time] - [End Time]
- Acara: [Event Name]

Status: DISETUJUI ✓

Terima kasih,
Tim Booking Room
```

### Rejection Email
```
Subject: Booking Ditolak - [Room Name]

Hi [User Name],

Booking Anda untuk:
- Ruangan: [Room Name]
- Tanggal: [Date]
- Waktu: [Start Time] - [End Time]
- Acara: [Event Name]

Status: DITOLAK ✗

Alasan: [Rejection Reason dari Staff]

Terima kasih,
Tim Booking Room
```

---

## 🎯 Fitur-Fitur Technical

### Files Created/Modified:

1. **`src/lib/emailService.ts`** ✨ NEW
   - `sendBookingStatusEmail()` - Send approval/rejection emails
   - `sendBookingConfirmationEmail()` - Send confirmation emails
   - `sendTestEmail()` - Test email functionality

2. **`src/pages/staff/StaffProcessBookings.tsx`** 🔧 UPDATED
   - Integrated email service
   - Enhanced `handleApproveBooking()` with email
   - Enhanced `handleRejectBooking()` with email + reason
   - Added toast notifications
   - Error handling

3. **`src/pages/staff/StaffEmailTest.tsx`** ✨ NEW
   - Dedicated email test page
   - Test approval/rejection emails
   - Configuration checker
   - Email preview

4. **`src/pages/staff/StaffDashboard.tsx`** 🔧 UPDATED
   - Added "Test Email" menu item
   - Routing to email test page

5. **`src/App.tsx`** 🔧 UPDATED
   - Added `/staff/email-test` route

6. **`src/components/admin/BookingManagement.tsx`** 🔧 UPDATED
   - Admin juga bisa kirim email notifications
   - Same functionality as staff

---

## 🔒 Security & Permissions

### Staff Dapat:
✅ View all bookings (all statuses)
✅ Approve pending bookings
✅ Reject pending bookings with reason
✅ Cancel approved bookings
✅ Send email notifications automatically
✅ Test email functionality
✅ Access email test page

### Staff Tidak Dapat:
❌ Delete bookings (admin only)
❌ Edit booking details directly
❌ Manage users
❌ Manage rooms
❌ Access admin dashboard
❌ Change email configuration

---

## 🧪 Testing Checklist

### Pre-Production Testing:
- [ ] EmailJS configured in `.env`
- [ ] EmailJS service active and connected
- [ ] Email template created with correct variables
- [ ] Development server restarted after `.env` update

### Staff Testing:
- [ ] Login as staff successfully
- [ ] Access Staff Dashboard
- [ ] Navigate to "Test Email" page
- [ ] Send test approval email → receive email
- [ ] Send test rejection email → receive email
- [ ] Navigate to "Process Bookings" page
- [ ] Approve a pending booking → verify email sent
- [ ] Reject a pending booking with reason → verify email sent
- [ ] Check in-app notifications created
- [ ] Verify toast notifications appear

### User Testing:
- [ ] Create booking as regular user
- [ ] Check booking status is "pending"
- [ ] Wait for staff approval/rejection
- [ ] Receive email notification
- [ ] Check in-app notification (bell icon)
- [ ] Verify email content is correct

---

## 📊 Statistics & Monitoring

### Email Delivery Tracking:
- Success: Toast shows "Email sent to [User Name]"
- Warning: Toast shows "Email notification failed"
- Error: Console logs error details

### EmailJS Quotas:
- **Free Tier**: 200 emails/month
- **Personal**: $10/month, 10K emails
- **Team**: $50/month, 50K emails

### Monitoring Best Practices:
1. Check EmailJS dashboard for delivery stats
2. Monitor console logs for errors
3. Test regularly with different email providers
4. Keep track of monthly quota usage

---

## 🐛 Troubleshooting

### Problem: Email tidak terkirim

**Symptoms:**
- Toast shows "Email notification failed"
- No email received in inbox

**Solutions:**
1. ✅ Check `.env` file has correct EmailJS credentials
2. ✅ Restart development server after `.env` changes
3. ✅ Verify EmailJS service is still connected in dashboard
4. ✅ Check email quota not exceeded (200/month for free)
5. ✅ Check spam/junk folder
6. ✅ Test with "Test Email" page first
7. ✅ Check browser console for detailed error messages

### Problem: Toast notification tidak muncul

**Solutions:**
1. ✅ Check `sonner` package installed
2. ✅ Verify `<Sonner />` component in App.tsx
3. ✅ Clear browser cache
4. ✅ Check browser console for errors

### Problem: In-app notification tidak muncul

**Solutions:**
1. ✅ Check notification service configuration
2. ✅ Verify user ID is correct
3. ✅ Refresh page
4. ✅ Check database for notification records

### Problem: Variables tidak muncul di email

**Solutions:**
1. ✅ Verify variable names in EmailJS template match code
2. ✅ Check template uses correct syntax: `{{variable_name}}`
3. ✅ Test template in EmailJS dashboard first

---

## 💡 Best Practices untuk Staff

### 1. Response Time
- ⏰ Respond to pending bookings dalam 24 jam
- ⏰ Prioritas untuk urgent bookings (hari ini/besok)
- ⏰ Set aside dedicated time untuk review bookings

### 2. Rejection Reasons
**Good Examples:**
- ✅ "Ruangan sudah dibooking untuk waktu tersebut oleh [User X]"
- ✅ "Kapasitas ruangan (max 30 orang) tidak mencukupi untuk 50 peserta"
- ✅ "Ruangan sedang maintenance pada tanggal 15-17 November"
- ✅ "Booking minimal 3 hari kerja sebelum tanggal acara"

**Bad Examples:**
- ❌ "Tidak bisa"
- ❌ "Ditolak"
- ❌ "Ruangan tidak tersedia" (terlalu vague)

### 3. Communication
- 📞 Follow up dengan phone/WhatsApp untuk bookings penting
- 💬 Be professional and helpful dalam rejection reasons
- 📧 Double-check email address valid sebelum approve

### 4. Quality Control
- 📋 Review booking details carefully sebelum approve
- 📅 Check calendar untuk conflicts
- 👥 Verify jumlah peserta sesuai kapasitas ruangan
- 🕐 Confirm timing tidak overlap dengan booking lain

---

## 📚 Related Documentation

- **`EMAIL_SETUP_GUIDE.md`** - Complete setup guide untuk EmailJS
- **`EMAIL_QUICKSTART.md`** - Quick 5-minute setup
- **`EMAIL_NOTIFICATION_SETUP.md`** - Different notification methods
- **`STAFF_FUNCTIONS.md`** - Complete staff functions guide
- **`src/lib/emailService.ts`** - Email service source code
- **`src/lib/notificationService.ts`** - Notification service

---

## 🎓 Training Materials

### For New Staff Members:

#### Week 1: Setup & Familiarization
- [ ] Receive staff account credentials
- [ ] Login and explore Staff Dashboard
- [ ] Read STAFF_FUNCTIONS.md
- [ ] Read this document (STAFF_EMAIL_NOTIFICATION.md)

#### Week 2: Testing
- [ ] Access Email Test page
- [ ] Send test emails to personal email
- [ ] Practice with dummy bookings
- [ ] Understand approval/rejection flow

#### Week 3: Shadow Existing Staff
- [ ] Observe real booking processing
- [ ] Learn common rejection reasons
- [ ] Understand conflict resolution
- [ ] Ask questions

#### Week 4: Independent Work
- [ ] Process real bookings independently
- [ ] Use judgment for approval/rejection
- [ ] Communicate with users as needed
- [ ] Report any issues to admin

---

## 🔄 Future Improvements

### Potential Enhancements:
1. 📱 SMS notifications (via Twilio)
2. 🔔 Push notifications (via Firebase)
3. 📊 Email analytics dashboard
4. 🤖 Auto-approval based on rules
5. 📝 Rejection reason templates
6. 🗓️ Scheduled email sending
7. 📧 Email queue management
8. 🔄 Retry failed emails automatically

---

## ✅ Summary

Sistem staff email notification sudah **100% ready** untuk production dengan fitur:

✅ Email otomatis saat approve/reject
✅ In-app notifications
✅ Toast feedback untuk staff
✅ Email test page
✅ Error handling
✅ Security & permissions
✅ Documentation lengkap

**Ready to use!** 🎉

---

## 📞 Support

Jika ada masalah atau pertanyaan:
1. Check troubleshooting section di atas
2. Review EMAIL_SETUP_GUIDE.md
3. Check console logs untuk error details
4. Contact admin/developer untuk technical issues

---

**Last Updated:** November 10, 2025
**Version:** 1.0.0
**Status:** ✅ Production Ready
