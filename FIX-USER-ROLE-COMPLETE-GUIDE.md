# 🔧 Fix User Role Issue - Panduan Lengkap

## 📌 Masalah
Email `rainazariaminerva@gmail.com` yang seharusnya **STAFF** malah login sebagai **USER**.

## ✅ Solusi yang Sudah Dilakukan

### 1. Update AuthContext.tsx
- ❌ Dulu: `login(email, password, role)` - role dipilih user saat login
- ✅ Sekarang: `login(email, password)` - role diambil dari database

### 2. Update Login.tsx
- Hapus role selector
- Login langsung tanpa pilih role
- Role otomatis dari database

### 3. Update Register.tsx
- Hapus role selector
- Semua registrasi otomatis jadi "user"
- Staff/Admin harus dibuat manual

## 🎯 Cara Fix Data di Supabase

### Metode 1: Via Supabase Dashboard (PALING MUDAH)

1. Buka https://supabase.com/dashboard
2. Pilih project Anda
3. Klik **Authentication** → **Users**
4. Cari email `rainazariaminerva@gmail.com`
5. Klik **⋮** (three dots) → **Edit User**
6. Di **Raw User Meta Data**, pastikan:
   ```json
   {
     "name": "Raina Zaria Minerva",
     "role": "staff"
   }
   ```
7. Klik **Save**
8. User harus **logout & login ulang**

### Metode 2: Via SQL Editor

Buka **SQL Editor** di Supabase Dashboard dan jalankan:

```sql
-- 1. Cek role saat ini
SELECT 
  email, 
  raw_user_meta_data->>'role' as current_role,
  raw_user_meta_data->>'name' as name
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com';

-- 2. Update role menjadi staff
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"staff"'
)
WHERE email = 'rainazariaminerva@gmail.com';

-- 3. Verify update berhasil
SELECT 
  email, 
  raw_user_meta_data->>'role' as new_role,
  raw_user_meta_data->>'name' as name
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com';
```

### Metode 3: Update Banyak User Sekaligus

```sql
-- Update beberapa staff sekaligus
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"staff"'
)
WHERE email IN (
  'rainazariaminerva@gmail.com',
  'staff1@example.com',
  'staff2@example.com'
);

-- Update admin
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'
)
WHERE email = 'admin@example.com';
```

## 🧪 Testing Setelah Fix

### 1. Via Browser Console

1. Login dengan email yang sudah difix
2. Buka Developer Tools (F12)
3. Di Console, ketik:
   ```javascript
   // Check user object
   console.log('Current user:', JSON.parse(localStorage.getItem('mock_user')));
   
   // Or via Supabase session
   const { data } = await supabase.auth.getSession();
   console.log('Role:', data.session?.user?.user_metadata?.role);
   ```

### 2. Via Test Script

Jalankan test script:
```bash
node test-user-roles.cjs
```

⚠️ **Update password di script dengan password yang benar!**

### 3. Manual Testing

1. **Logout** dari aplikasi
2. **Login** dengan `rainazariaminerva@gmail.com`
3. Check URL setelah login:
   - ✅ `/staff/dashboard` → BENAR (role = staff)
   - ❌ `/` → SALAH (role masih user)
4. Coba akses menu staff
5. Check Navigation bar (harus ada menu staff)

## 📋 Checklist

- [ ] Update role di Supabase Dashboard atau SQL Editor
- [ ] User logout dari aplikasi
- [ ] User login kembali
- [ ] Check role di browser console
- [ ] Test akses `/staff/dashboard`
- [ ] Test akses `/staff/add-room`
- [ ] Verify Navigation menu muncul untuk staff

## 🔍 Troubleshooting

### Role masih salah setelah update?

1. **Hard refresh**: Ctrl + Shift + R
2. **Clear cache**: Clear browser cache & localStorage
3. **Logout & Login ulang**
4. **Check di SQL**:
   ```sql
   SELECT email, raw_user_meta_data 
   FROM auth.users 
   WHERE email = 'rainazariaminerva@gmail.com';
   ```

### Cannot access staff pages?

1. Check role di console
2. Check AuthContext:
   ```javascript
   const { user } = useAuth();
   console.log('User role:', user?.role);
   ```
3. Pastikan route guard di App.tsx sudah benar

### Login failed?

1. Check email & password benar
2. Check Supabase connection
3. Check console untuk error message
4. Verify user exists di Authentication > Users

## 📚 Reference

- **File yang diubah**:
  - `src/contexts/AuthContext.tsx` - Login tanpa parameter role
  - `src/pages/Login.tsx` - UI tanpa role selector
  - `src/pages/Register.tsx` - Auto register sebagai user

- **Role values yang valid**:
  - `"user"` - User biasa (default)
  - `"staff"` - Petugas/Staff
  - `"admin"` - Administrator

- **Lokasi penyimpanan role**:
  - Supabase: `auth.users.raw_user_meta_data.role`
  - Client: `user.user_metadata.role`

## ✨ Next Steps

Setelah fix:
1. Test dengan email staff lain
2. Update semua staff yang rolenya salah
3. Dokumentasi daftar email staff
4. Buat prosedur untuk tambah staff baru

---

**Last Updated**: 2025-11-10
**Status**: ✅ Fixed
