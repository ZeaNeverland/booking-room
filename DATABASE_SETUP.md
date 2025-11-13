# Setup Database untuk Booking History

## Langkah-langkah Setup

### 1. Buat Tabel `bookings` di Supabase

1. Login ke dashboard Supabase: https://supabase.com
2. Pilih project Anda
3. Buka menu **SQL Editor** di sidebar kiri
4. Buat query baru (New Query)
5. Copy dan paste isi file `sql/create_bookings_table.sql`
6. Klik **Run** untuk menjalankan query

### 2. Struktur Tabel Bookings

Tabel `bookings` memiliki kolom:
- `id` - UUID (Primary Key)
- `user_name` - Nama lengkap peminjam
- `user_email` - Email peminjam
- `user_phone` - Nomor telepon
- `organization` - Organisasi/Perusahaan (opsional)
- `room_name` - Nama ruangan yang dipinjam
- `event_name` - Nama acara
- `event_description` - Deskripsi acara (opsional)
- `attendees` - Jumlah peserta
- `booking_date` - Tanggal peminjaman
- `start_time` - Waktu mulai
- `end_time` - Waktu selesai
- `status` - Status booking (pending/approved/rejected/cancelled)
- `created_at` - Waktu pembuatan record
- `updated_at` - Waktu update terakhir

### 3. Status Booking

Ada 4 status yang tersedia:
- **pending** - Menunggu persetujuan
- **approved** - Disetujui
- **rejected** - Ditolak
- **cancelled** - Dibatalkan

### 4. Fitur yang Tersedia

#### Halaman Booking (`/booking`)
- Form pemesanan ruangan
- Validasi input
- Menyimpan data ke database dengan status "pending"
- Notifikasi sukses/error

#### Halaman Riwayat Peminjaman (`/booking-history`)
- Menampilkan semua peminjaman
- Filter berdasarkan status
- Pencarian berdasarkan nama, email, ruangan, atau acara
- Statistik peminjaman
- Tampilan responsif dengan tabel

### 5. Security (Row Level Security)

Script SQL sudah menyertakan RLS policies:
- Semua orang bisa membaca data bookings (untuk halaman history publik)
- User yang terautentikasi bisa membuat booking baru
- User hanya bisa update booking mereka sendiri

### 6. Testing

Setelah menjalankan SQL script, akan ada 6 sample data booking yang otomatis terinsert untuk testing.

### 7. Akses Halaman

- **Form Booking**: http://localhost:8082/booking (perlu login)
- **Riwayat Peminjaman**: http://localhost:8082/booking-history (publik)

## Troubleshooting

### Jika tabel sudah ada
Jika tabel `bookings` sudah ada, Anda bisa:
1. Drop tabel dulu: `DROP TABLE IF EXISTS bookings CASCADE;`
2. Kemudian jalankan ulang script create table

### Jika RLS Error
Pastikan RLS policies sudah diaktifkan. Cek di Supabase Dashboard > Authentication > Policies

### Jika Insert Gagal
- Pastikan semua kolom required terisi
- Check constraint untuk `attendees` harus > 0
- `start_time` harus lebih kecil dari `end_time`
- `status` harus salah satu dari: pending, approved, rejected, cancelled
