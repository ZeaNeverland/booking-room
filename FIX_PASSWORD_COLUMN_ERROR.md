# 🔧 Fix: Error Password Column di Tabel Users

## ❌ Error yang Muncul:

```
Insert error: {
  code: '23502', 
  details: null, 
  hint: null, 
  message: 'null value in column "password" of relation "users" violates not-null constraint'
}
```

## 🔍 Penyebab:

Tabel `users` memiliki kolom `password` yang NOT NULL, padahal:
- Password **TIDAK SEHARUSNYA** disimpan di tabel `users`
- Password sudah di-handle oleh **Supabase Auth** (`auth.users`)
- Tabel `users` hanya menyimpan data profil (name, role, status)

## ✅ Solusi:

### Step 1: Jalankan SQL Fix

1. Buka **Supabase Dashboard**
2. Klik **SQL Editor**
3. Jalankan file: `sql/fix_users_table_remove_password.sql`

SQL ini akan:
- ✅ Menghapus kolom `password` dari tabel `users`
- ✅ Menambahkan policy untuk INSERT
- ✅ Verify struktur tabel sudah benar

### Step 2: Verify Struktur Tabel

Setelah menjalankan SQL, pastikan struktur tabel seperti ini:

```sql
-- Check struktur tabel users
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;
```

**Expected Output:**
```
column_name  | data_type                   | is_nullable
-------------|-----------------------------|--------------
id           | uuid                        | NO
email        | text                        | NO
name         | text                        | YES
role         | text                        | NO
status       | text                        | YES
created_at   | timestamp with time zone    | YES
updated_at   | timestamp with time zone    | YES
last_login   | timestamp with time zone    | YES
```

**PENTING:** Kolom `password` TIDAK BOLEH ADA!

### Step 3: Test Login

1. Logout jika sedang login
2. Clear browser cache: `Ctrl + Shift + R`
3. Login kembali
4. Check console log harus muncul:
   ```
   ✅ User found: {id, email, name, role, status}
   atau
   📝 User not found, creating new entry...
   ✅ User created successfully: {id, email, name, role, status}
   ```

## 🛠️ Jika Masih Error:

### Option 1: Drop & Recreate Table

⚠️ **WARNING: Ini akan menghapus semua data di tabel users!**

```sql
-- Backup data terlebih dahulu
CREATE TABLE users_backup AS SELECT * FROM public.users;

-- Drop tabel users
DROP TABLE IF EXISTS public.users CASCADE;

-- Jalankan ulang create_users_table.sql
-- (Copy paste semua isi dari sql/create_users_table.sql)
```

### Option 2: Manual Alter Table

```sql
-- Hapus kolom password
ALTER TABLE public.users DROP COLUMN IF EXISTS password;

-- Verify
\d public.users
```

### Option 3: Create New Table (Recommended)

```sql
-- Rename tabel lama
ALTER TABLE public.users RENAME TO users_old;

-- Create tabel baru dengan struktur benar
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'staff', 'admin')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Copy data dari tabel lama (exclude password)
INSERT INTO public.users (id, email, name, role, status, created_at, updated_at, last_login)
SELECT id, email, name, role, status, created_at, updated_at, last_login
FROM users_old;

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Recreate policies (lihat create_users_table.sql untuk lengkapnya)
```

## 📋 Checklist:

- [ ] Backup data users (jika ada data penting)
- [ ] Jalankan `fix_users_table_remove_password.sql`
- [ ] Verify tidak ada kolom password
- [ ] Test login dengan user existing
- [ ] Test login dengan user baru
- [ ] Check console log tidak ada error

## 🎯 Struktur Database yang Benar:

```
auth.users (Supabase Auth)
├── id (UUID)
├── email
├── encrypted_password ← Password disimpan di SINI
├── email_confirmed_at
└── user_metadata

public.users (Profil User)
├── id (UUID) ← Foreign Key ke auth.users(id)
├── email
├── name
├── role (user/staff/admin)
├── status (active/inactive/suspended)
├── created_at
├── updated_at
└── last_login
```

## 🔐 Kenapa Password Tidak di Tabel Users?

1. **Security**: Password harus di-encrypt, Supabase Auth sudah handle ini
2. **Best Practice**: Separation of concerns
3. **Built-in Features**: Supabase Auth punya fitur reset password, email verification, dll
4. **Performance**: Auth table sudah dioptimasi untuk authentication

## 📞 Jika Masih Bermasalah:

1. Check console log untuk error detail
2. Verify RLS policies sudah benar
3. Check apakah trigger `handle_new_user()` aktif
4. Test insert manual di SQL Editor

---

**Status**: 🔧 Fix Ready  
**File**: `sql/fix_users_table_remove_password.sql`  
**Last Updated**: 2025-11-11
