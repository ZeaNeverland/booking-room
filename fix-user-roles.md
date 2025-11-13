# Fix User Roles di Supabase

## Masalah
User dengan email `rainazariaminerva@gmail.com` seharusnya **staff** tapi login sebagai **user**.

## Penyebab
Role disimpan di `user_metadata` saat register, tapi mungkin tidak ter-update dengan benar di database.

## Solusi

### Opsi 1: Update via Supabase Dashboard (RECOMMENDED)

1. **Buka Supabase Dashboard** → https://supabase.com/dashboard
2. Pilih project Anda
3. Klik **Authentication** di sidebar kiri
4. Klik tab **Users**
5. Cari user dengan email `rainazariaminerva@gmail.com`
6. Klik icon **⋮** (three dots) di sebelah kanan user tersebut
7. Pilih **Edit User**
8. Di bagian **Raw User Meta Data**, pastikan ada field `role`:
   ```json
   {
     "name": "Raina Zaria Minerva",
     "role": "staff"
   }
   ```
9. Klik **Save**

### Opsi 2: Update via SQL Editor

1. Buka **SQL Editor** di Supabase Dashboard
2. Jalankan query ini:

```sql
-- Update user metadata untuk set role = staff
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"staff"'
)
WHERE email = 'rainazariaminerva@gmail.com';
```

3. Verify dengan query:
```sql
SELECT 
  email, 
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'name' as name
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com';
```

### Opsi 3: Update Semua User Sekaligus

Jika banyak user yang rolenya salah, update semua sekaligus:

```sql
-- List semua user dan rolenya
SELECT 
  email, 
  raw_user_meta_data->>'role' as current_role,
  raw_user_meta_data->>'name' as name
FROM auth.users
ORDER BY email;

-- Update role untuk user tertentu
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"staff"'
)
WHERE email IN (
  'rainazariaminerva@gmail.com',
  'staff@example.com'
);

-- Update role = admin untuk admin
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'
)
WHERE email = 'admin@example.com';
```

## Setelah Update

1. User harus **logout**
2. **Login kembali**
3. Role akan ter-update dari `user_metadata`

## Testing

Setelah fix, test dengan:
1. Login dengan email `rainazariaminerva@gmail.com`
2. Check di console browser: `console.log(user)` → role harus "staff"
3. Akses `/staff/dashboard` → harus bisa masuk
4. Akses `/admin/dashboard` → harus redirect (karena bukan admin)

## Note Penting

⚠️ **Role harus disimpan di `raw_user_meta_data` di tabel `auth.users`**, bukan di tabel custom!

Format yang benar:
```json
{
  "name": "Nama User",
  "role": "staff"  // atau "user" atau "admin"
}
```
