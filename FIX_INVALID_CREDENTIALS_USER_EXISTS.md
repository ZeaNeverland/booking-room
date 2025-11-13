# 🚨 Fix: Invalid Login Credentials (User Sudah di Database)

## ❌ **Error yang Muncul:**

```
AuthApiError: Invalid login credentials
```

**Padahal user sudah ada di tabel `users`!**

---

## 🔍 **Penyebab:**

User ada di tabel **`public.users`** tapi **TIDAK ADA** di tabel **`auth.users`**

### **Kenapa Ini Terjadi?**

1. ✏️ User dibuat **manual** di database (bukan lewat Register)
2. 🗑️ User di-**delete** dari `auth.users` tapi masih di `public.users`
3. ⚠️ Ada **error** saat trigger auto-create user
4. 📊 Data di-**import** langsung ke database tanpa Supabase Auth

---

## ✅ **Solusi:**

### **Opsi 1: User Register Ulang (TERCEPAT)** ⭐

User harus **daftar ulang** melalui halaman Register:

1. Hapus user dari tabel `users` (jika perlu):
   ```sql
   DELETE FROM public.users WHERE email = 'user@example.com';
   ```

2. User **register** lagi dengan email & password yang sama

3. User akan otomatis dibuat di:
   - ✅ `auth.users` (dengan password ter-enkripsi)
   - ✅ `public.users` (via trigger)

---

### **Opsi 2: Admin Create User via Dashboard** 📊

**Cara Termudah untuk Admin:**

1. Buka **Supabase Dashboard**
2. Pilih project Anda
3. Klik **Authentication** → **Users**
4. Klik **"Add User"** atau **"Invite User"**
5. Masukkan:
   - Email
   - Password (atau Auto-generate)
   - Metadata (optional): `{ "name": "Nama User", "role": "user" }`
6. Klik **Create**

User akan otomatis:
- ✅ Dibuat di `auth.users`
- ✅ Trigger akan create di `public.users`
- ✅ Siap login!

---

### **Opsi 3: Cek User yang Bermasalah** 🔍

Jalankan SQL ini di Supabase SQL Editor:

```sql
-- Lihat user yang ada di users tapi tidak di auth
SELECT 
    u.email,
    u.name,
    u.role,
    u.created_at,
    'NEEDS RE-REGISTRATION' as status
FROM public.users u
LEFT JOIN auth.users au ON u.id = au.id
WHERE au.id IS NULL
ORDER BY u.created_at DESC;
```

---

### **Opsi 4: Bulk Delete & Re-register** 🗑️

Jika banyak user yang bermasalah:

```sql
-- Hapus semua user yang tidak ada di auth.users
DELETE FROM public.users
WHERE id NOT IN (SELECT id FROM auth.users);

-- Verify
SELECT COUNT(*) FROM public.users;
```

Lalu minta semua user untuk **register ulang**.

---

## 📋 **Struktur Database yang Benar:**

### **auth.users (Supabase Auth)**
```
- Managed by Supabase
- Password ter-enkripsi (bcrypt)
- Email verification
- Session management
```

### **public.users (Profile Data)**
```
- Dibuat otomatis via trigger
- Sinkron dengan auth.users by ID
- Data profil: name, role, status, etc
```

### **Flow yang Benar:**

```
User Register
    ↓
Supabase Auth creates user in auth.users
    ↓
Trigger auto-creates user in public.users
    ↓
User bisa login ✅
```

---

## 🛠️ **Pencegahan di Masa Depan:**

### ✅ **DO:**
- User register melalui form Register
- Admin create user via Supabase Dashboard
- Pastikan trigger `handle_new_user()` aktif

### ❌ **DON'T:**
- JANGAN insert manual ke `public.users`
- JANGAN delete user dari `auth.users` saja
- JANGAN import data langsung tanpa auth

---

## 🧪 **Verify Trigger Aktif:**

```sql
-- Check trigger exists
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- Should return: on_auth_user_created | INSERT | users | ...
```

Jika trigger tidak ada, jalankan ulang: `sql/create_users_table.sql`

---

## 🎯 **Error Message Baru:**

Setelah update kode, error message sekarang lebih jelas:

```
Akun dengan email user@example.com ditemukan di database, 
tetapi tidak terdaftar di sistem autentikasi. 
Silakan daftar ulang atau hubungi administrator.
```

---

## 💡 **Quick Fix untuk Admin:**

Jika Anda admin dan perlu fix user tertentu:

```sql
-- 1. Hapus dari public.users
DELETE FROM public.users WHERE email = 'user@example.com';

-- 2. Create via Supabase Dashboard (Authentication > Users)
-- Atau gunakan Supabase API:
```

```javascript
// Via Supabase Admin API
const { data, error } = await supabase.auth.admin.createUser({
  email: 'user@example.com',
  password: 'temporary_password_123',
  email_confirm: true,
  user_metadata: {
    name: 'User Name',
    role: 'user'
  }
});
```

---

## 📞 **Jika Masih Bermasalah:**

1. **Check trigger aktif:** `SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';`
2. **Check RLS policies:** Pastikan policy INSERT ada
3. **Check logs:** Lihat error di Supabase Dashboard > Logs
4. **Test create user:** Create test user via Dashboard

---

**File SQL Helper:** `sql/sync_users_to_auth.sql`  
**Status:** ✅ Error handling improved  
**Last Updated:** 2025-11-11
