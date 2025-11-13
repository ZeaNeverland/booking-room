# 🔐 Quick Reference - Admin Login Methods

## Metode 1: Quick Login (Keyboard Shortcut) ⌨️
```
1. Buka /login
2. Tekan: Ctrl + Shift + A
3. Tekan: 1 (untuk Admin)
✅ Login sebagai Admin!
```

**Shortcut Keys:**
- `Ctrl + Shift + A` → Toggle quick login
- `1` → Admin
- `2` → Staff  
- `3` → User

---

## Metode 2: Admin Access Code 🔑
```
1. Buka /admin-access
2. Masukkan kode: ADMIN2024
3. Klik "Akses Admin"
✅ Login sebagai Admin!
```

**Konfigurasi:**
```env
VITE_ADMIN_ACCESS_CODE=ADMIN2024
```

---

## Metode 3: Login Normal 📧
```
1. Buka /login
2. Email: admin@example.com
3. Password: (your password)
4. Klik "Masuk"
✅ Login sebagai Admin!
```

**Buat Admin User:**
```sql
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@example.com';
```

---

## 🎯 Rekomendasi Cepat

| Skenario | Metode | Shortcut |
|----------|---------|----------|
| **Development** | Quick Login | `Ctrl+Shift+A` → `1` |
| **Demo** | Admin Access | `/admin-access` |
| **Production** | Normal Login | Email + Password |

---

## 🚀 Cara Tercepat (Development)
```
1. Buka halaman login
2. Tekan: Ctrl + Shift + A
3. Tekan: 1
4. Done! 🎉
```

---

## 🛡️ Keamanan Production

### ⚠️ HAPUS di Production:
1. Quick Login Buttons
2. Keyboard Shortcuts
3. Default Admin Access Code

### ✅ GUNAKAN di Production:
1. Supabase Authentication
2. Strong Passwords
3. Row Level Security (RLS)
4. Environment Variables

---

## 📱 Demo Credentials (jika dibutuhkan)

```bash
# Admin
Email: admin@demo.com
Password: Demo123!@#

# Staff
Email: staff@demo.com
Password: Demo123!@#

# User
Email: user@demo.com
Password: Demo123!@#
```

---

## 🔧 Troubleshooting

**Quick Login tidak muncul?**
→ Tekan `Ctrl + Shift + A`

**Admin Access Code salah?**
→ Cek file `.env`, default: `ADMIN2024`

**Role tidak terdeteksi?**
→ Logout, clear localStorage, login lagi

---

## 🎓 Tips & Tricks

1. **Secret Admin Panel**: Akses via `/admin-access`
2. **Hidden Features**: Tekan `Ctrl+Shift+A` di login
3. **Direct Access**: Bookmark `/admin-access` untuk akses cepat
4. **Environment Variable**: Ganti `VITE_ADMIN_ACCESS_CODE` untuk keamanan

---

## 📞 Need Help?

- 📖 Docs: `ADMIN_LOGIN_ALTERNATIVES.md`
- 💬 Support: Contact Development Team
- 🐛 Issues: Check console for errors
