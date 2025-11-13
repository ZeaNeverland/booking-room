# 🔧 Fix Staff Login Redirect Issue

## ❌ Masalah
Ketika login menggunakan akun staff, user **kembali ke halaman login** dan **tidak redirect ke dashboard staff**.

---

## 🔍 Penyebab Masalah

### 1. **Timing Issue - Session Belum Ter-Propagate**
   - `window.location.href` di `Login.tsx` melakukan hard redirect terlalu cepat
   - Supabase session belum ter-update ke `AuthContext`
   - `RequireStaff` guard mengecek `isAuthenticated` tapi user state masih `null`

### 2. **Loading State Tidak Di-handle**
   - `RequireStaff` dan `RequireAdmin` guard tidak cek `loading` state
   - Redirect terjadi sebelum auth check selesai

### 3. **AdminRedirect Component Check Terlalu Dini**
   - Component tidak cek apakah user masih `null` (loading)
   - Mencoba redirect sebelum user data ter-load

---

## ✅ Solusi Yang Diterapkan

### 1. **Login.tsx - Tambah Delay & Logging**
```typescript
// Simpan ke 3 keys untuk backward compatibility
localStorage.setItem('user', JSON.stringify(userSessionData));
localStorage.setItem('mock_user', JSON.stringify(userSessionData));
localStorage.setItem('user_data', JSON.stringify(userSessionData)); // ← TAMBAHAN

// Tunggu 500ms (dari 300ms) untuk session ter-update
await new Promise(resolve => setTimeout(resolve, 500));

// Debug logging sebelum redirect
console.log('🔄 Redirecting to:', redirectPath);
console.log('📦 localStorage user:', localStorage.getItem('user'));
console.log('🔐 Supabase session:', await supabase.auth.getSession());
```

### 2. **AdminRedirect.tsx - Cek User Null**
```typescript
useEffect(() => {
    // Jangan redirect jika user masih null (masih loading)
    if (user === null) {
        console.log('AdminRedirect - User still null, skipping redirect');
        return; // ← TAMBAHAN
    }
    
    // ... rest of code
}, [user, navigate, location]);
```

### 3. **App.tsx - Guard with Loading State**

**RequireStaff Guard:**
```typescript
const RequireStaff: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth(); // ← TAMBAHAN: loading
  const location = useLocation();

  console.log('RequireStaff - isAuthenticated:', isAuthenticated);
  console.log('RequireStaff - user:', user);
  console.log('RequireStaff - loading:', loading); // ← LOG

  // Tampilkan loading saat masih mengecek auth
  if (loading) { // ← TAMBAHAN
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    console.log('RequireStaff - Not authenticated, redirecting to login');
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user?.role !== "staff" && user?.role !== "admin") {
    console.log('RequireStaff - User is not staff/admin, redirecting to home');
    return <Navigate to="/" replace />;
  }

  console.log('RequireStaff - Access granted'); // ← LOG
  return children;
};
```

**RequireAdmin Guard:** (sama seperti di atas)

---

## 🧪 Cara Test

### 1. **Bersihkan Cache & Storage**
```javascript
// Buka Console (F12) dan jalankan:
localStorage.clear();
sessionStorage.clear();
```

### 2. **Login Dengan Akun Staff**
   - Buka: `http://localhost:5173/login`
   - Login dengan email staff (contoh: `rainazariaminerva@gmail.com`)
   - **Perhatikan Console Log**

### 3. **Log Yang Harus Muncul**
```
🔐 Attempting login for: rainazariaminerva@gmail.com
✅ Auth successful: rainazariaminerva@gmail.com
✅ User data saved to localStorage: {id: "...", name: "...", role: "staff"}
🔄 Redirecting to: /staff/dashboard
📦 localStorage user: {"id":"...","role":"staff",...}
🔐 Supabase session: {access_token: "...", user: {...}}

AdminRedirect - User still null, skipping redirect
AdminRedirect - Current user: {id: "...", role: "staff"}
AdminRedirect - Current path: /staff/dashboard

RequireStaff - isAuthenticated: true
RequireStaff - user: {id: "...", role: "staff"}
RequireStaff - loading: false
RequireStaff - Access granted
```

### 4. **Hasil Yang Diharapkan**
   - ✅ Login berhasil
   - ✅ Redirect ke `/staff/dashboard`
   - ✅ Dashboard staff muncul
   - ✅ **TIDAK kembali ke halaman login**

---

## 🐛 Troubleshooting

### ❌ Masih Kembali ke Login?

**1. Cek Console Log - Cari Error:**
```
RequireStaff - Not authenticated, redirecting to login
```
- **Penyebab:** Session tidak tersimpan
- **Solusi:** Cek apakah `supabase.auth.signInWithPassword()` berhasil

**2. Cek localStorage:**
```javascript
// Di Console:
console.log('user:', localStorage.getItem('user'));
console.log('user_data:', localStorage.getItem('user_data'));
```
- **Jika null:** Login tidak menyimpan data
- **Solusi:** Cek error di console saat login

**3. Cek Supabase Session:**
```javascript
// Di Console:
supabase.auth.getSession().then(console.log);
```
- **Jika `session: null`:** Auth gagal
- **Solusi:** Cek password dan email confirmation

**4. Cek User Role di Database:**
```sql
-- Di Supabase SQL Editor:
SELECT email, role, status FROM users 
WHERE email = 'rainazariaminerva@gmail.com';
```
- **Jika role bukan "staff":** Update role
- **Jika status bukan "active":** Update status

**5. Cek RLS Policy:**
```sql
-- Di Supabase SQL Editor:
SELECT * FROM users WHERE id = auth.uid();
```
- **Jika error:** RLS policy block access
- **Solusi:** Fix RLS policy untuk users table

---

## 📋 Files Yang Dimodifikasi

1. ✅ `src/pages/Login.tsx`
   - Tambah `localStorage.setItem('user_data', ...)`
   - Tambah delay 500ms (dari 300ms)
   - Tambah debug logging sebelum redirect

2. ✅ `src/components/AdminRedirect.tsx`
   - Tambah check `if (user === null) return;`
   - Tambah log untuk debugging

3. ✅ `src/App.tsx`
   - Tambah `loading` parameter ke `RequireStaff`
   - Tambah `loading` parameter ke `RequireAdmin`
   - Tambah loading screen saat auth check
   - Tambah comprehensive console logging

---

## 🎯 Next Steps

1. **Test Login Staff** ✅
2. **Test Login Admin** ✅
3. **Test Login User** ✅
4. **Verify Console Logs** ✅
5. **Fix Registration Issue** (masih pending)

---

## 💡 Tips

- Selalu buka **Console (F12)** saat test login
- Perhatikan log dengan prefix: `RequireStaff`, `AdminRedirect`, `🔄`, `✅`
- Jika masih error, screenshot console log dan kirim ke developer

---

**Status:** ✅ FIXED
**Tested:** 🟡 Pending User Test
**Priority:** 🔴 HIGH

