# 🔐 Panduan Quick Login Testing

## Status Saat Ini
✅ Quick Login buttons sudah ditampilkan di halaman login
✅ Universal Auth Mode AKTIF (`VITE_UNIVERSAL_LOGIN=true`)
✅ Debugging logs ditambahkan di console browser

## Cara Test Login

### Method 1: Tombol Quick Login (Termudah)
1. Buka browser ke: http://localhost:8081/login
2. Anda akan melihat 3 tombol Quick Login di bagian bawah form:
   - **Admin** (merah) - Tekan tombol atau angka `1`
   - **Staff** (biru) - Tekan tombol atau angka `2`  
   - **User** (hijau) - Tekan tombol atau angka `3`
3. Setelah klik, akan redirect otomatis:
   - Admin → `/admin/dashboard`
   - Staff → `/staff/dashboard`
   - User → `/` (homepage)

### Method 2: Login Manual
1. Buka: http://localhost:8081/login
2. Masukkan email dengan pattern:
   - `admin@example.com` → Login sebagai **Admin**
   - `staff@example.com` → Login sebagai **Staff**
   - `user@example.com` → Login sebagai **User**
3. Password: Apa saja (tidak dicek di universal mode)
4. Klik "Masuk"

### Method 3: Keyboard Shortcuts
Di halaman login:
- Tekan `Ctrl + Shift + A` → Toggle Quick Login buttons
- Tekan `1` → Quick login as Admin
- Tekan `2` → Quick login as Staff
- Tekan `3` → Quick login as User

## Cek Status Login

### Di Browser Console (F12):
```javascript
// Cek localStorage
JSON.parse(localStorage.getItem('mock_user'))

// Output expected:
// {
//   "id": "mock-1234567890",
//   "name": "Admin User",
//   "email": "admin@example.com",
//   "role": "admin"  // atau "staff" / "user"
// }
```

### Di Console Logs:
Setelah login, perhatikan console logs:
```
=== AuthProvider Initialized ===
useUniversalAuth: true
Universal auth login - User: {id: "...", role: "admin", ...}
Navigation - User state: {role: "admin", ...}
AdminRedirect - Current user: {role: "admin", ...}
AdminRedirect - Redirecting admin to dashboard
```

## Troubleshooting

### ❌ Tidak ter-redirect setelah login
**Solusi:**
1. Buka Console (F12)
2. Cek localStorage: `localStorage.getItem('mock_user')`
3. Jika null/undefined, coba clear cache: `localStorage.clear()` lalu login lagi
4. Refresh halaman: F5

### ❌ Stuck di halaman login setelah klik Quick Login
**Solusi:**
1. Check console untuk error messages
2. Pastikan tidak ada error di Network tab
3. Coba hard refresh: `Ctrl + F5`
4. Clear localStorage: `localStorage.clear()` lalu reload

### ❌ Role tidak sesuai (admin masuk ke user dashboard)
**Solusi:**
1. Logout dulu
2. Clear localStorage: `localStorage.clear()`
3. Login ulang dengan Quick Login button yang benar

### ❌ Quick Login buttons tidak muncul
**Solusi:**
- Tekan `Ctrl + Shift + A` untuk toggle
- Atau edit `showQuickLogin` di state menjadi `true` (sudah diset default)

## Testing Checklist

- [ ] Admin Quick Login → redirect ke `/admin/dashboard`
- [ ] Staff Quick Login → redirect ke `/staff/dashboard`
- [ ] User Quick Login → redirect ke `/` (homepage)
- [ ] Manual login dengan email `admin@example.com`
- [ ] Manual login dengan email `staff@example.com`
- [ ] Console logs menampilkan role yang benar
- [ ] localStorage berisi user data dengan role yang benar
- [ ] Navigation bar menampilkan nama & role yang benar
- [ ] Logout berfungsi dengan baik
- [ ] Setelah logout, localStorage di-clear

## Debug Commands

Jalankan di browser console (F12):

```javascript
// Cek current user
JSON.parse(localStorage.getItem('mock_user'))

// Manual set admin
localStorage.setItem('mock_user', JSON.stringify({
  id: 'debug-admin',
  name: 'Debug Admin',
  email: 'admin@debug.com',
  role: 'admin'
}));
window.location.reload();

// Manual set staff
localStorage.setItem('mock_user', JSON.stringify({
  id: 'debug-staff',
  name: 'Debug Staff',
  email: 'staff@debug.com',
  role: 'staff'
}));
window.location.reload();

// Clear all
localStorage.clear();
window.location.reload();
```

## Next Steps

Jika Quick Login berhasil:
1. ✅ Test semua fitur di Admin Dashboard
2. ✅ Test semua fitur di Staff Dashboard
3. ✅ Test permission/authorization untuk setiap role
4. ✅ Test logout functionality
5. ✅ Pastikan tidak ada memory leaks atau infinite loops

## Catatan Penting

⚠️ **Universal Auth Mode** aktif (`VITE_UNIVERSAL_LOGIN=true`)
- Tidak terkoneksi ke Supabase database
- Data disimpan di localStorage browser
- Password tidak dicek
- Cocok untuk development/testing
- **JANGAN** gunakan di production!

📝 Untuk production, set `VITE_UNIVERSAL_LOGIN=false` di `.env`
