# 🏢 Panduan Menambah Ruangan untuk Staff

## Overview
Staff dapat menambah, mengedit, dan mengelola ruangan di sistem booking melalui halaman Room Management.

---

## 🚀 Akses Halaman Room Management

### Cara 1: Via Staff Dashboard
1. Login sebagai **Staff**
2. Buka **Staff Dashboard**
3. Klik menu **"Add Room"** di sidebar
4. Klik tombol **"Go to Room Management"**

### Cara 2: Direct URL
- Navigate ke: `/staff/add-room`

### Cara 3: Via Room Availability
1. Buka **Room Availability** page
2. Klik tombol **"Tambah Ruangan"** di header

---

## ➕ Menambah Ruangan Baru

### Langkah-langkah:

1. **Klik tombol "Tambah Ruangan"** (biru, di pojok kanan atas)

2. **Isi Form Add Room:**
   
   **Required Fields (*):**
   - **Nama Ruangan**: Contoh: Room 101, Lab A, Meeting Room 1
   - **Tipe Ruangan**: Pilih dari dropdown
     - Classroom
     - Laboratory
     - Computer Lab
     - Science Lab
     - Library
     - Auditorium
     - Meeting Room
   - **Kapasitas**: Jumlah maksimal orang (angka)
   - **Lantai**: Nomor lantai (angka)
   - **Nama Gedung**: Contoh: Main Building, Science Building
   
   **Optional Fields:**
   - **Status**: Active (default), Inactive, Maintenance
   - **URL Gambar**: Link ke gambar ruangan (opsional)
   - **Fasilitas**: 
     - Ketik nama fasilitas
     - Klik "Tambah" atau tekan Enter
     - Ulangi untuk menambah fasilitas lain
     - Klik "×" untuk menghapus fasilitas

3. **Klik "Simpan Ruangan"**

4. **Success!** Toast notification akan muncul dan ruangan baru akan tampil di tabel

---

## ✏️ Mengedit Ruangan

### Langkah-langkah:

1. Cari ruangan yang ingin diedit di tabel
2. Klik tombol **Edit** (icon pensil) di kolom Aksi
3. Dialog Edit Room akan terbuka dengan data existing
4. Update informasi yang diperlukan
5. Klik **"Simpan Perubahan"**
6. Toast notification akan muncul dan tabel akan update

---

## 🗑️ Menghapus Ruangan

### Langkah-langkah:

1. Cari ruangan yang ingin dihapus di tabel
2. Klik tombol **Delete** (icon trash, merah) di kolom Aksi
3. Konfirmasi dengan klik **OK** di dialog
4. Toast notification akan muncul dan ruangan akan hilang dari tabel

⚠️ **Warning**: Penghapusan ruangan bersifat permanen!

---

## 🔍 Fitur Search & Filter

### Search:
- Ketik nama ruangan atau nama gedung di search box
- Real-time filtering

### Filter by Type:
- Pilih tipe ruangan dari dropdown
- Options: Semua Tipe, Classroom, Laboratory, dll.
- Kombinasi dengan search untuk hasil lebih spesifik

---

## 📊 Statistics Dashboard

Di bagian atas halaman, terdapat 4 kartu statistik:

1. **Total Ruangan**: Jumlah semua ruangan di sistem
2. **Active**: Jumlah ruangan dengan status Active
3. **Total Kapasitas**: Total kapasitas dari semua ruangan
4. **Tipe Ruangan**: Jumlah variasi tipe ruangan

---

## 📋 Tabel Room List

### Kolom-kolom:
- **Nama Ruangan**: Dengan emoji icon sesuai tipe
- **Tipe**: Jenis ruangan
- **Kapasitas**: Jumlah orang + "orang"
- **Lokasi**: Gedung, Lt. X
- **Fasilitas**: Badge dengan max 2 fasilitas (+N more jika lebih)
- **Status**: Badge berwarna (Green=Active, Gray=Inactive, Yellow=Maintenance)
- **Aksi**: Tombol Edit dan Delete

---

## 📝 Contoh Pengisian Form

### Contoh 1: Classroom
```
Nama Ruangan: Room 201
Tipe: Classroom
Kapasitas: 35
Lantai: 2
Nama Gedung: Main Building
Status: Active
Fasilitas: Projector, Whiteboard, AC, Sound System
```

### Contoh 2: Computer Lab
```
Nama Ruangan: Computer Lab A
Tipe: Computer Lab
Kapasitas: 30
Lantai: 1
Nama Gedung: Technology Building
Status: Active
Fasilitas: Computers (30 units), Projector, AC, Internet
```

### Contoh 3: Meeting Room
```
Nama Ruangan: Executive Meeting Room
Tipe: Meeting Room
Kapasitas: 15
Lantai: 3
Nama Gedung: Admin Building
Status: Active
Fasilitas: Table, Chairs, Projector, Whiteboard, Video Conference
```

### Contoh 4: Science Lab
```
Nama Ruangan: Lab 301
Tipe: Science Lab
Kapasitas: 25
Lantai: 3
Nama Gedung: Science Building
Status: Active
Fasilitas: Lab Equipment, Safety Gear, Demonstration Table, Sink
```

---

## 🎨 Status Ruangan

### Active (Green Badge)
- Ruangan siap digunakan
- Bisa dibooking oleh user
- Default status untuk ruangan baru

### Inactive (Gray Badge)
- Ruangan tidak aktif
- Tidak muncul di daftar booking
- Untuk ruangan yang sedang tidak digunakan

### Maintenance (Yellow Badge)
- Ruangan sedang dalam pemeliharaan
- Tidak bisa dibooking
- User akan melihat status maintenance

---

## 🛠️ Tips & Best Practices

### Naming Convention:
✅ **Good Examples:**
- Room 101, Room 201 (untuk classroom)
- Lab A, Lab B, Lab 301 (untuk lab)
- Meeting Room 1, Executive Meeting Room
- Computer Lab A, Computer Lab B

❌ **Bad Examples:**
- Ruang 1 (tidak deskriptif)
- R1, R2 (terlalu singkat)
- Lab (tidak spesifik)

### Kapasitas:
- Isi dengan kapasitas **maksimal** yang aman
- Consider physical distancing jika diperlukan
- Jangan overestimate capacity

### Fasilitas:
- List semua fasilitas yang tersedia
- Be specific: "Projector LCD", bukan hanya "Projector"
- Include teknologi: AC, WiFi, Sound System
- Include furniture: Tables, Chairs, Whiteboard

### Status Management:
- Set ke **Maintenance** jika sedang diperbaiki
- Set ke **Inactive** jika tidak digunakan sementara
- Keep **Active** untuk ruangan yang ready to use

---

## 🔐 Permissions

### Staff Dapat:
✅ View semua ruangan
✅ Add ruangan baru
✅ Edit informasi ruangan
✅ Delete ruangan
✅ Change room status
✅ Search dan filter ruangan

### Staff Tidak Dapat:
❌ Delete ruangan yang sedang di-booking (akan error)
❌ Edit ruangan milik admin (jika implementasi role-based)

---

## 🐛 Troubleshooting

### Problem: Tombol "Simpan Ruangan" tidak aktif

**Solution:**
- Cek semua required fields (*) sudah diisi
- Nama Ruangan tidak boleh kosong
- Nama Gedung tidak boleh kosong
- Kapasitas harus > 0

### Problem: Error saat menyimpan

**Solution:**
1. Check console browser untuk error message
2. Verify connection ke Supabase
3. Check database permissions
4. Reload page dan coba lagi

### Problem: Ruangan tidak muncul di list

**Solution:**
1. Check search filter
2. Check type filter
3. Refresh page (F5)
4. Verify ruangan tersimpan di database

### Problem: Gambar tidak muncul

**Solution:**
1. Verify URL gambar valid dan accessible
2. URL harus full path (https://...)
3. Gambar harus publicly accessible
4. Coba URL di browser untuk test

---

## 📊 Database Schema

Ruangan tersimpan di tabel `classrooms` dengan struktur:

```sql
classrooms {
  id: UUID (auto-generated)
  name: TEXT
  type: TEXT
  capacity: INTEGER
  floor: INTEGER
  building: TEXT
  facilities: JSON (array of strings)
  image: TEXT (nullable)
  status: TEXT (default: 'active')
  created_at: TIMESTAMP
}
```

---

## 🔄 Integration dengan Fitur Lain

### Booking System:
- Ruangan yang ditambahkan akan otomatis muncul di:
  - Booking page (untuk user)
  - Room Availability page (untuk staff)
  - Schedule Management
  - Reports

### Room Availability:
- Status ruangan mempengaruhi availability
- Inactive/Maintenance rooms tidak bisa dibooking

### Reports:
- Data ruangan digunakan dalam report generation
- Statistics berdasarkan tipe, kapasitas, dll.

---

## 📱 Mobile Responsive

Halaman Add Room fully responsive:
- Desktop: Full table view
- Tablet: Adjusted columns
- Mobile: Card view dengan scroll

---

## 🎓 Training Checklist

- [ ] Login sebagai staff
- [ ] Access Room Management page
- [ ] View room statistics
- [ ] Add test room
- [ ] Edit test room
- [ ] Delete test room
- [ ] Test search functionality
- [ ] Test filter by type
- [ ] Add room with facilities
- [ ] Change room status
- [ ] Verify room appears in booking system

---

## 📚 Related Documentation

- **STAFF_FUNCTIONS.md** - All staff functions
- **STAFF_EMAIL_NOTIFICATION.md** - Email notification system
- **DATABASE_SETUP.md** - Database configuration

---

## ✅ Summary

Staff sekarang memiliki **full control** untuk:
✅ Tambah ruangan baru dengan detail lengkap
✅ Edit informasi ruangan existing
✅ Delete ruangan yang tidak diperlukan
✅ Manage room status (Active, Inactive, Maintenance)
✅ Add/remove room facilities
✅ Search dan filter ruangan
✅ View room statistics

**Ready to use!** 🎉

---

**Last Updated:** November 10, 2025
**Version:** 1.0.0
**Status:** ✅ Production Ready
