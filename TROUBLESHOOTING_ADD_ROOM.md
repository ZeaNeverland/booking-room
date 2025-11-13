# 🔧 Troubleshooting: Tidak Bisa Menambahkan Ruangan

## 🔍 Kemungkinan Penyebab & Solusi

### ❌ Masalah 1: Row Level Security (RLS) Policy
**Gejala**: Error "new row violates row-level security policy" atau tidak ada error tapi data tidak masuk

**Solusi**:
1. Buka Supabase Dashboard → SQL Editor
2. Run file `sql/fix_rooms_policies.sql`
3. Ini akan membuat policies yang lebih permisif untuk authenticated users

**Cek Manual di Supabase**:
```sql
-- Cek apakah RLS aktif
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'rooms';

-- Cek policies yang ada
SELECT * FROM pg_policies WHERE tablename = 'rooms';
```

---

### ❌ Masalah 2: Tabel Rooms Belum Ada
**Gejala**: Error "relation rooms does not exist"

**Solusi**:
1. Buka Supabase Dashboard → SQL Editor
2. Run file `sql/create_classrooms_table.sql`
3. Verify di Table Editor bahwa tabel `rooms` sudah ada

---

### ❌ Masalah 3: User Tidak Login / Tidak Authenticated
**Gejala**: Error "JWT expired" atau "Invalid token"

**Solusi**:
1. Logout dari aplikasi
2. Login kembali sebagai staff
3. Coba tambah ruangan lagi

**Cek di Browser Console (F12)**:
```javascript
// Paste di console untuk cek auth status
const { data: { user } } = await supabase.auth.getUser()
console.log('User:', user)
```

---

### ❌ Masalah 4: Supabase Keys Salah
**Gejala**: Error "Invalid API key"

**Solusi**:
1. Cek file `.env` di root project:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

2. Pastikan keys benar dari Supabase Dashboard → Settings → API
3. Restart dev server: `npm run dev`

---

### ❌ Masalah 5: Kolom Table Tidak Sesuai
**Gejala**: Error "column does not exist" atau "invalid input syntax"

**Cek Struktur Table di Supabase**:
```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'rooms'
ORDER BY ordinal_position;
```

**Struktur yang Benar**:
```sql
id          | uuid                 | NO  | gen_random_uuid()
name        | text                 | NO  |
type        | text                 | NO  |
capacity    | integer              | NO  |
floor       | integer              | NO  | 1
building    | text                 | NO  |
facilities  | text                 | YES |
image       | text                 | YES |
status      | text                 | YES | 'active'
created_at  | timestamp with time zone | YES | now()
updated_at  | timestamp with time zone | YES | now()
```

---

## 🧪 Testing Step by Step

### Step 1: Test Koneksi Supabase
```javascript
// Paste di Browser Console (F12)
const { data, error } = await supabase.from('rooms').select('count');
console.log('Data:', data, 'Error:', error);
```

**Expected**: `Data: [{count: 0}] Error: null`

### Step 2: Test Insert Manual
```javascript
// Paste di Browser Console (F12)
const { data, error } = await supabase
  .from('rooms')
  .insert([{
    name: 'Test Room',
    type: 'Classroom',
    capacity: 30,
    floor: 1,
    building: 'Test Building',
    facilities: '["Projector"]',
    status: 'active'
  }])
  .select();

console.log('Insert Result:', { data, error });
```

**Jika Error**:
- `new row violates row-level security policy` → Jalankan `sql/fix_rooms_policies.sql`
- `column "xxx" does not exist` → Struktur table salah, recreate table
- `relation "rooms" does not exist` → Table belum dibuat
- `JWT expired` → User belum login atau token expired

### Step 3: Test Auth Status
```javascript
// Paste di Browser Console (F12)
const { data: { user }, error } = await supabase.auth.getUser();
console.log('Auth User:', user);
console.log('Auth Error:', error);
console.log('User Role:', user?.user_metadata?.role);
```

**Expected**: User object dengan data lengkap

---

## 🔥 Quick Fix (Paling Sering Berhasil)

1. **Matikan RLS Sementara** (Testing Only):
```sql
-- Di Supabase SQL Editor
ALTER TABLE rooms DISABLE ROW LEVEL SECURITY;
```

2. **Test tambah ruangan**, jika berhasil berarti masalahnya di RLS Policy

3. **Aktifkan RLS kembali & fix policies**:
```sql
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
-- Lalu run sql/fix_rooms_policies.sql
```

---

## 📋 Checklist Debug

Cek satu per satu:

- [ ] Tabel `rooms` sudah ada di Supabase Table Editor
- [ ] User sudah login sebagai staff (cek di browser console)
- [ ] VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY benar di `.env`
- [ ] Dev server sudah restart setelah edit `.env`
- [ ] Browser console (F12) tidak ada error merah
- [ ] RLS policies sudah diset (run `sql/fix_rooms_policies.sql`)
- [ ] Network tab (F12 → Network) tidak ada error 401/403

---

## 💡 Cara Debug Lebih Lanjut

### 1. Lihat Detail Error di Console
Buka Browser Console (F12) saat menambah ruangan, lihat error lengkap:
- Error message lengkap
- Status code (401, 403, 500, dll)
- Response body dari Supabase

### 2. Cek Network Request
1. Buka F12 → Network Tab
2. Filter: "rooms"
3. Klik tombol "Simpan Ruangan"
4. Lihat request yang gagal:
   - Status Code
   - Response
   - Headers (cek Authorization token)

### 3. Test di Supabase Table Editor
1. Buka Supabase → Table Editor → rooms
2. Klik "Insert row" manual
3. Isi data manual
4. Jika bisa → masalah di code
5. Jika tidak bisa → masalah di database/RLS

---

## 🆘 Masih Belum Bisa?

### Opsi 1: Disable RLS (Development Only)
```sql
ALTER TABLE rooms DISABLE ROW LEVEL SECURITY;
```
⚠️ **WARNING**: Jangan lakukan ini di production!

### Opsi 2: Buat Policy Super Permissive (Development Only)
```sql
CREATE POLICY "Allow all operations for testing"
  ON rooms
  FOR ALL
  USING (true)
  WITH CHECK (true);
```

### Opsi 3: Recreate Table
```sql
-- Backup data dulu jika ada
CREATE TABLE rooms_backup AS SELECT * FROM rooms;

-- Drop & recreate
DROP TABLE rooms CASCADE;

-- Run sql/create_classrooms_table.sql lagi

-- Restore data
INSERT INTO rooms SELECT * FROM rooms_backup;
```

---

## 📞 Info untuk Debugging

Jika masih error, saya butuh info:

1. **Error message lengkap** dari browser console
2. **Status code** dari Network tab
3. **Apakah tabel rooms ada?** (screenshot Table Editor)
4. **Apakah user sudah login?** (hasil dari `supabase.auth.getUser()`)
5. **RLS enabled?** (hasil query `SELECT * FROM pg_policies WHERE tablename = 'rooms'`)

---

**Last Updated**: November 2025  
**Version**: 1.0
