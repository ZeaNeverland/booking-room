# Setup Tabel Rooms - Panduan Cepat

## 🚨 Masalah: Ruangan Tidak Muncul?

Jika ruangan tidak muncul di halaman Staff Add Room, kemungkinan besar **tabel `rooms` belum dibuat di database Supabase**.

---

## ✅ Solusi: Buat Tabel Rooms

### Langkah 1: Buka Supabase Dashboard
1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Pilih project Anda
3. Klik **SQL Editor** di sidebar kiri

### Langkah 2: Jalankan SQL Script
1. Klik **New Query**
2. Copy semua isi file `sql/create_classrooms_table.sql`
3. Paste ke SQL Editor
4. Klik **Run** (atau tekan Ctrl+Enter)

### Langkah 3: Verifikasi
1. Klik **Table Editor** di sidebar
2. Pastikan tabel `rooms` sudah muncul
3. Klik tabel `rooms` untuk melihat 5 sample data

---

## 📋 Struktur Tabel Rooms

```sql
rooms {
  id UUID PRIMARY KEY
  name TEXT NOT NULL
  type TEXT (Classroom|Laboratory|Computer Lab|Science Lab|Library|Auditorium|Meeting Room)
  capacity INTEGER > 0
  floor INTEGER DEFAULT 1
  building TEXT NOT NULL
  facilities TEXT (JSON string array)
  image TEXT (URL)
  status TEXT (active|inactive|maintenance)
  created_at TIMESTAMP
  updated_at TIMESTAMP
}
```

---

## 🔐 Row Level Security (RLS) Policies

Script SQL sudah includes policies berikut:

1. **Public Read**: Semua orang bisa melihat ruangan
2. **Staff Insert**: Hanya staff yang bisa menambah ruangan
3. **Staff Update**: Hanya staff yang bisa edit ruangan
4. **Staff Delete**: Hanya staff yang bisa hapus ruangan

---

## 📝 Sample Data

Script akan otomatis menambahkan 5 ruangan contoh:
- Room 101 (Classroom) - 30 capacity
- Lab A (Computer Lab) - 40 capacity
- Science Lab 1 (Science Lab) - 25 capacity
- Auditorium (Auditorium) - 200 capacity
- Meeting Room 301 (Meeting Room) - 15 capacity

Jika tidak ingin sample data, hapus bagian `INSERT INTO` sebelum menjalankan SQL.

---

## 🧪 Testing Setelah Setup

### 1. Cek di Browser
```
1. Refresh halaman Staff Add Room
2. Anda harus melihat 5 ruangan sample
3. Coba tambah ruangan baru
4. Coba edit ruangan
5. Coba hapus ruangan (test only)
```

### 2. Cek di Supabase
```
1. Buka Table Editor → classrooms
2. Verify data muncul
3. Cek kolom created_at dan updated_at
```

---

## 🔧 Troubleshooting

### Problem: Error saat run SQL
**Solusi**: 
- Pastikan tidak ada typo
- Pastikan table `users` sudah ada (untuk RLS policies)
- Cek di bagian "Logs" untuk detail error

### Problem: Masih tidak muncul setelah run SQL
**Solusi**:
```javascript
1. Buka Browser Console (F12)
2. Refresh halaman
3. Cek error message
4. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah benar di .env
```

### Problem: Permission denied saat tambah ruangan
**Solusi**:
- Pastikan user login sebagai staff
- Cek di tabel `users`: kolom `role` harus = 'staff'
- Verify RLS policies sudah jalan

### Problem: Facilities tidak muncul
**Solusi**:
- Facilities disimpan sebagai JSON string
- Format: `["Item 1", "Item 2", "Item 3"]`
- Code sudah handle JSON.parse otomatis

---

## 📊 Indexes (Sudah Included)

Script membuat 3 indexes untuk performa:
- `idx_rooms_status` - Filter by status
- `idx_rooms_type` - Filter by type
- `idx_rooms_building` - Search by building

---

## ⚙️ Auto-Update Timestamp

Script includes trigger yang otomatis update `updated_at` setiap kali row di-update.

---

## 🎯 Next Steps

Setelah tabel rooms dibuat:

1. ✅ **Test Staff Add Room**: Tambah, edit, delete ruangan
2. ✅ **Test Room Availability**: Cek apakah ruangan muncul di booking page
3. ✅ **Test Booking**: Coba booking ruangan yang baru ditambahkan
4. ✅ **Train Staff**: Kirim STAFF_ADD_ROOM_GUIDE.md ke staff

---

## 📚 Related Documentation

- `STAFF_ADD_ROOM_GUIDE.md` - Panduan lengkap untuk staff
- `sql/create_classrooms_table.sql` - SQL script lengkap
- `DATABASE_SETUP.md` - Setup database umum

---

## 💡 Tips

1. **Backup Data**: Sebelum run SQL di production, backup dulu
2. **Sample Data**: Hapus sample data di production jika tidak perlu
3. **Permissions**: Test RLS policies dengan user berbeda (student, staff, admin)
4. **Images**: Gunakan URL dari CDN atau Supabase Storage untuk performa
5. **Facilities**: Maksimal 10-15 facilities per room untuk UX terbaik

---

## ❓ Butuh Bantuan?

Jika masih ada masalah:
1. Cek Browser Console untuk error JavaScript
2. Cek Supabase Logs untuk error database
3. Verify connection ke Supabase dengan test query
4. Pastikan semua environment variables sudah set

---

**Created**: November 2025  
**Version**: 1.0  
**Status**: Production Ready ✅
