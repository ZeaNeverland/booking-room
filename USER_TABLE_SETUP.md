# 🎯 Setup Tabel Users & Fix Role Login

## 📌 Yang Sudah Dibuat:

### 1. File SQL: `sql/create_users_table.sql`
Tabel `users` untuk menyimpan:
- `id` (UUID, reference ke auth.users)
- `email` (TEXT, unique)
- `name` (TEXT)
- `role` (TEXT: user/staff/admin)
- `status` (TEXT: active/inactive/suspended)
- `created_at`, `updated_at`, `last_login`

### 2. Update AuthContext.tsx
- ✅ Sekarang ambil role dari tabel `users`
- ✅ Bukan dari `user_metadata` lagi
- ✅ Console log untuk debugging

## 🚀 Cara Setup:

### Step 1: Jalankan SQL di Supabase

1. Buka **Supabase Dashboard**
2. Klik **SQL Editor**
3. Copy paste semua isi file `sql/create_users_table.sql`
4. Klik **Run** / **Execute**

SQL akan:
- Create tabel `users`
- Set up Row Level Security (RLS)
- Create triggers auto-insert user saat register
- Create triggers update last_login
- Insert admin untuk `rainazariaminerva@gmail.com`

### Step 2: Verify Tabel Created

```sql
-- Check tabel users ada
SELECT * FROM public.users;

-- Check data admin
SELECT email, role, name, status 
FROM public.users 
WHERE email = 'rainazariaminerva@gmail.com';

-- Expected output:
-- email: rainazariaminerva@gmail.com
-- role: admin
-- name: Raina Zaria Minerva
-- status: active
```

### Step 3: Sync Existing Users

Jika ada user yang sudah terdaftar sebelumnya:

```sql
-- Insert semua existing auth.users ke tabel users
INSERT INTO public.users (id, email, name, role, status)
SELECT 
  id,
  email,
  COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1)),
  COALESCE(raw_user_meta_data->>'role', 'user'),
  'active'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Verify
SELECT COUNT(*) as total_users FROM public.users;
SELECT email, role FROM public.users ORDER BY created_at;
```

### Step 4: Update Role User Tertentu

```sql
-- Set sebagai admin
UPDATE public.users
SET role = 'admin'
WHERE email = 'rainazariaminerva@gmail.com';

-- Set sebagai staff
UPDATE public.users
SET role = 'staff'
WHERE email = 'staff@example.com';

-- Verify
SELECT email, role, name FROM public.users WHERE role IN ('admin', 'staff');
```

## 🧪 Testing:

### 1. Clear Cache & Logout
```javascript
// Di browser console (F12):
localStorage.clear();
```
Lalu logout dari aplikasi.

### 2. Login Kembali
Login dengan: `rainazariaminerva@gmail.com`

### 3. Check Console
Harus muncul log:
```
Init - User from DB: {role: "admin", name: "Raina Zaria Minerva"}
Init - Role: admin
Auth changed - User from DB: {role: "admin", name: "Raina Zaria Minerva"}
Auth changed - Role: admin
```

### 4. Verify di Console
```javascript
const user = JSON.parse(localStorage.getItem('mock_user'));
console.log('User:', user);
// Expected: {id: "...", name: "Raina Zaria Minerva", email: "...", role: "admin"}

console.log('Role:', user.role);
// Expected: "admin"
```

### 5. Check Redirect
- Admin → `/admin/dashboard`
- Staff → `/staff/dashboard`
- User → `/`

## 📊 Struktur Tabel Users:

```
public.users
├── id (UUID, PK, FK to auth.users)
├── email (TEXT, UNIQUE, NOT NULL)
├── name (TEXT)
├── role (TEXT: user|staff|admin, DEFAULT 'user')
├── status (TEXT: active|inactive|suspended, DEFAULT 'active')
├── created_at (TIMESTAMP)
├── updated_at (TIMESTAMP)
└── last_login (TIMESTAMP)
```

## 🔐 Row Level Security (RLS):

1. **User bisa lihat & update data sendiri**
2. **Admin bisa lihat & update semua user**
3. **Admin bisa delete user**

## ⚙️ Auto Triggers:

1. **`handle_new_user()`**
   - Otomatis insert ke `users` saat register
   - Ambil name & role dari `user_metadata`
   - Default role = 'user'

2. **`update_last_login()`**
   - Update `last_login` saat user login
   - Triggered dari `auth.sessions`

## 🎯 Role Management:

### Cara Ubah Role User:

```sql
-- Jadikan admin
UPDATE public.users SET role = 'admin' WHERE email = 'email@example.com';

-- Jadikan staff
UPDATE public.users SET role = 'staff' WHERE email = 'email@example.com';

-- Jadikan user biasa
UPDATE public.users SET role = 'user' WHERE email = 'email@example.com';

-- Suspend user
UPDATE public.users SET status = 'suspended' WHERE email = 'email@example.com';

-- Activate user
UPDATE public.users SET status = 'active' WHERE email = 'email@example.com';
```

### Batch Update:

```sql
-- Set multiple staff
UPDATE public.users 
SET role = 'staff' 
WHERE email IN (
  'staff1@example.com',
  'staff2@example.com',
  'staff3@example.com'
);
```

## 📋 Query Berguna:

```sql
-- List semua admin
SELECT * FROM public.users WHERE role = 'admin';

-- List semua staff
SELECT * FROM public.users WHERE role = 'staff';

-- Count per role
SELECT role, COUNT(*) as total 
FROM public.users 
GROUP BY role;

-- User yang terakhir login
SELECT email, name, role, last_login 
FROM public.users 
ORDER BY last_login DESC NULLS LAST 
LIMIT 10;

-- User yang belum pernah login
SELECT email, name, created_at 
FROM public.users 
WHERE last_login IS NULL;
```

## 🐛 Troubleshooting:

### Error: "relation 'users' does not exist"
**Solusi**: Jalankan `create_users_table.sql` di SQL Editor

### Role masih "user" setelah update
**Solusi**:
1. Logout
2. Clear localStorage: `localStorage.clear()`
3. Login kembali
4. Check console log

### Console log tidak muncul
**Solusi**:
1. Hard refresh: `Ctrl + Shift + R`
2. Check Console filter (set ke "All")
3. Restart dev server

### User tidak auto-insert saat register
**Solusi**:
1. Check trigger exists: `SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';`
2. Re-run SQL untuk create trigger

## ✅ Checklist:

- [ ] SQL file executed di Supabase
- [ ] Tabel `users` created
- [ ] Triggers installed
- [ ] Admin user inserted (`rainazariaminerva@gmail.com`)
- [ ] Existing users synced
- [ ] AuthContext.tsx updated
- [ ] Logout & clear cache
- [ ] Login berhasil dengan role admin
- [ ] Console log menunjukkan role yang benar
- [ ] Redirect ke `/admin/dashboard`

---

**Status**: ✅ Ready to use
**Last Updated**: 2025-11-10
