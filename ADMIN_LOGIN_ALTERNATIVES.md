# Alternatif Login Admin

Dokumen ini menjelaskan berbagai cara untuk login sebagai admin dalam aplikasi Booking Room.

## 🎯 Metode Login Admin

### 1. **Quick Login Buttons** (Development Mode)
Tersedia di halaman `/login` untuk testing dan development.

**Cara Menggunakan:**
1. Buka halaman `/login`
2. Tekan **Ctrl + Shift + A** untuk menampilkan quick login buttons
3. Klik tombol **Admin** atau tekan angka **1** pada keyboard
4. Otomatis login sebagai admin dan redirect ke dashboard admin

**Keyboard Shortcuts:**
- `Ctrl + Shift + A` - Toggle quick login buttons
- `1` - Quick login as Admin (saat quick login ditampilkan)
- `2` - Quick login as Staff
- `3` - Quick login as User

**Keuntungan:**
- ✅ Sangat cepat untuk testing
- ✅ Tidak perlu mengingat kredensial
- ✅ Tersedia juga untuk Staff dan User role
- ✅ Bisa disembunyikan dengan keyboard shortcut

**Catatan:**
- Hanya untuk development/testing
- Sebaiknya dihilangkan di production
- Hidden by default, tekan Ctrl+Shift+A untuk menampilkan

---

### 2. **Admin Access Code** (/admin-access)
Halaman khusus untuk akses admin menggunakan kode rahasia.

**Cara Menggunakan:**
1. Buka halaman `/admin-access` atau klik link "Admin Access" di halaman login
2. Masukkan kode akses admin (default: `ADMIN2024`)
3. Klik "Akses Admin"
4. Otomatis login dan redirect ke dashboard admin

**Konfigurasi:**
```env
# File .env atau .env.local
VITE_ADMIN_ACCESS_CODE=ADMIN2024
```

**Keuntungan:**
- ✅ Lebih aman dari quick login
- ✅ Bisa dikonfigurasi kode aksesnya
- ✅ Cocok untuk demo atau emergency access

**Keamanan:**
- Ganti kode default di production
- Simpan kode di environment variable
- Jangan commit kode ke repository

---

### 3. **Login Normal dengan Kredensial Admin**
Login standar menggunakan email dan password admin yang terdaftar di database.

**Cara Menggunakan:**
1. Buka halaman `/login`
2. Masukkan email admin yang terdaftar
3. Masukkan password admin
4. Klik "Masuk"
5. Sistem akan mengenali role admin dan redirect ke dashboard admin

**Cara Membuat Akun Admin:**

#### Opsi A: Via Register dengan Role Admin
```tsx
// Di halaman register, pilih role "Admin" (jika tersedia)
// Atau update database setelah registrasi
```

#### Opsi B: Via Supabase Dashboard
1. Buka Supabase Dashboard
2. Pergi ke Authentication > Users
3. Klik user yang ingin dijadikan admin
4. Edit User Metadata, tambahkan:
```json
{
  "role": "admin",
  "name": "Administrator"
}
```

#### Opsi C: Via SQL
```sql
-- Update user metadata di Supabase
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@example.com';
```

---

## 🔧 Rekomendasi Berdasarkan Skenario

### Development/Testing
```
Gunakan: Quick Login Buttons
Alasan: Paling cepat dan praktis
```

### Demo/Presentasi
```
Gunakan: Admin Access Code
Alasan: Lebih profesional, mudah dijelaskan
```

### Production
```
Gunakan: Login Normal dengan Kredensial
Alasan: Paling aman dan standar
```

---

## 🛡️ Keamanan

### Untuk Production:
1. **Hapus Quick Login Buttons**
   ```tsx
   // Hapus atau komentar bagian ini di Login.tsx:
   {/* Quick Login Buttons for Testing/Development */}
   ```

2. **Proteksi Admin Access Code**
   - Gunakan kode yang kuat
   - Ganti secara berkala
   - Simpan di environment variable
   - Jangan share di public

3. **Gunakan Authentication Proper**
   - Implementasi Supabase Auth
   - Gunakan Row Level Security (RLS)
   - Validasi role di backend

---

## 📝 Contoh Penggunaan

### Quick Login (Development)
```typescript
// Klik tombol Admin di halaman login
// Otomatis membuat mock user:
{
  id: "quick-admin-1234567890",
  name: "Admin User",
  email: "admin@example.com",
  role: "admin"
}
```

### Admin Access Code
```typescript
// Input kode: ADMIN2024
// Membuat admin user:
{
  id: "admin-access-1234567890",
  name: "Administrator",
  email: "admin@system.com",
  role: "admin"
}
```

### Login Normal
```typescript
// Login dengan kredensial
email: "admin@company.com"
password: "********"
// Role diambil dari database/user_metadata
```

---

## 🔗 File Terkait

- `src/pages/Login.tsx` - Quick Login Buttons
- `src/pages/AdminAccess.tsx` - Admin Access Code Page
- `src/contexts/AuthContext.tsx` - Authentication Logic
- `src/App.tsx` - Route Configuration
- `.env.example` - Environment Variables

---

## ❓ Troubleshooting

### Quick Login tidak berfungsi
- Pastikan localStorage tidak diblokir browser
- Clear localStorage dan coba lagi
- Refresh halaman setelah login

### Admin Access Code salah
- Cek file `.env` atau `.env.local`
- Pastikan `VITE_ADMIN_ACCESS_CODE` sudah di-set
- Default code: `ADMIN2024`

### Role tidak terdeteksi setelah login
- Clear localStorage
- Logout dan login ulang
- Cek user metadata di Supabase

---

## 📞 Support

Jika ada masalah dengan login admin, hubungi:
- Development Team
- System Administrator
- IT Support
