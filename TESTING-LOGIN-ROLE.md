# 🔍 Testing Login & Role System

## ✅ Yang Sudah Diperbaiki:

### 1. **AuthContext.tsx**
- ✅ Role dari `user_metadata` otomatis tersimpan ke `localStorage`
- ✅ Sinkronisasi role saat login/logout
- ✅ Console log untuk debugging

### 2. **Login.tsx**
- ✅ Tidak query tabel `profiles` lagi (fix error PGRST116)
- ✅ Role diambil dari `localStorage` yang sudah di-set AuthContext
- ✅ Auto-redirect berdasarkan role

## 🧪 Cara Testing:

### Step 1: Set Role di Supabase

Jalankan SQL ini di **Supabase SQL Editor**:

```sql
-- Update role untuk staff
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"staff"'
)
WHERE email = 'rainazariaminerva@gmail.com';

-- Verify
SELECT 
  email, 
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'name' as name
FROM auth.users
WHERE email = 'rainazariaminerva@gmail.com';
```

### Step 2: Clear Cache & Logout

1. Buka aplikasi
2. Logout jika sudah login
3. Clear browser cache:
   - Press `Ctrl + Shift + Delete`
   - Atau di Console: `localStorage.clear()`

### Step 3: Login & Check Console

1. Login dengan email: `rainazariaminerva@gmail.com`
2. Buka Developer Tools (F12)
3. Lihat di **Console**, harus ada log seperti:

```
Login successful - User metadata: {role: 'staff', name: 'Raina'}
Login successful - User role: staff
Auth state changed - User metadata: {role: 'staff', name: 'Raina'}
Auth state changed - Parsed role: staff
Auth state changed - User data: {id: '...', name: 'Raina', email: '...', role: 'staff'}
User saved to localStorage
```

### Step 4: Verify di Console

Di Console, ketik:

```javascript
// Check localStorage
const user = JSON.parse(localStorage.getItem('mock_user'));
console.log('User:', user);
console.log('Role:', user.role);

// Expected output:
// User: {id: "...", name: "Raina", email: "rainazariaminerva@gmail.com", role: "staff"}
// Role: "staff"
```

### Step 5: Check Redirect

Setelah login, URL harus:
- Staff → `http://localhost:8081/staff/dashboard`
- Admin → `http://localhost:8081/admin/dashboard`
- User → `http://localhost:8081/`

## 🎯 Expected Results:

| Email | Role di DB | Role di Console | Redirect URL |
|-------|------------|-----------------|--------------|
| rainazariaminerva@gmail.com | staff | staff | /staff/dashboard |
| admin@example.com | admin | admin | /admin/dashboard |
| user@example.com | user | user | / |

## 🐛 Troubleshooting:

### Role masih "user" padahal di database "staff"?

**Solusi:**
1. Logout dari aplikasi
2. Clear localStorage: `localStorage.clear()`
3. Clear cookies & cache
4. Restart browser
5. Login kembali
6. Check console log

### Console log tidak muncul?

**Solusi:**
1. Refresh page: `Ctrl + F5`
2. Hard reload: `Ctrl + Shift + R`
3. Check filter di Console (harus "All" atau "Info")

### Tidak redirect ke staff dashboard?

**Solusi:**
1. Check console: `const user = JSON.parse(localStorage.getItem('mock_user'));`
2. Verify `user.role === 'staff'`
3. Check Network tab untuk errors
4. Check Login.tsx line ~50 untuk redirect logic

### Error PGRST116 masih muncul?

**Solusi:**
- File Login.tsx sudah tidak query `profiles` lagi
- Clear cache dan restart dev server
- Check tidak ada file lain yang query `profiles`

## 📝 Debug Commands:

```javascript
// Clear all
localStorage.clear();

// Check current user
console.log(JSON.parse(localStorage.getItem('mock_user')));

// Force set role (for testing)
const user = JSON.parse(localStorage.getItem('mock_user'));
user.role = 'staff';
localStorage.setItem('mock_user', JSON.stringify(user));
console.log('Role updated to:', user.role);
```

## ✨ Testing Checklist:

- [ ] SQL query executed to update role
- [ ] Logout & clear cache
- [ ] Login successful
- [ ] Console shows correct role
- [ ] localStorage has correct role
- [ ] Redirect to correct dashboard
- [ ] Navigation menu shows staff/admin links
- [ ] Can access staff/admin pages

## 📚 Files Modified:

1. `src/contexts/AuthContext.tsx` - Added localStorage sync & console logs
2. `src/pages/Login.tsx` - Removed profiles query, use localStorage
3. SQL - Update user role in `auth.users.raw_user_meta_data`

---

**Status**: ✅ Fixed
**Last Updated**: 2025-11-10
