import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export type UserRole = "user" | "staff" | "admin";

interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    department?: string;
    status?: string;
    cacheTime?: number; // Tambahkan timestamp untuk cache
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string, role?: UserRole) => Promise<{ success: boolean; error?: string; user?: User }>;
    register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
    updateProfile: (data: { name: string; email: string }) => Promise<void>;
    loading: boolean;
    syncUser?: (userId: string) => Promise<{ success: boolean; message?: string; error?: string }>;
    forceSync?: () => Promise<{ success: boolean; message?: string; error?: string }>; // Tambah fungsi force sync
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // ============================================
    // INITIALIZE AUTH SESSION
    // ============================================
    useEffect(() => {
        let mounted = true;

        const initAuth = async () => {
            try {
                console.log('🚀 Initializing auth...');
                console.time('⏱️ Auth initialization');

                // ✅ OPTIMIZATION: Load from localStorage first for instant UI
                const cachedUser = localStorage.getItem('user_data');
                if (cachedUser) {
                    try {
                        const userData: User = JSON.parse(cachedUser);

                        // Validasi cache (maksimal 1 jam)
                        if (userData.cacheTime && Date.now() - userData.cacheTime < 3600000) {
                            console.log('⚡ Loading cached user data:', userData.email);
                            setUser(userData);
                            if (mounted) setLoading(false);

                            // If it's admin-access user, skip Supabase verification
                            if (userData.id && userData.id.toString().startsWith('admin-access-')) {
                                console.log('✅ Admin access user detected, skipping Supabase verification');
                                console.timeEnd('⏱️ Auth initialization');
                                return;
                            }
                        } else {
                            console.log('⚠️ Cache expired, removing...');
                            localStorage.removeItem('user_data');
                        }
                    } catch (e) {
                        console.error('❌ Invalid cached user data');
                        localStorage.removeItem('user_data');
                    }
                }

                // Get current session from Supabase (only if not admin-access user)
                const { data: { session }, error } = await supabase.auth.getSession();

                console.timeEnd('⏱️ Auth initialization');

                if (error) {
                    console.error('❌ Error getting session:', error);
                    if (mounted) setLoading(false);
                    return;
                }

                if (session?.user) {
                    console.log('✅ Session found, loading user data...');
                    await loadUserData(session.user);
                } else {
                    console.log('⚠️ No active session');
                    setUser(null);
                    localStorage.removeItem('user_data');
                }
            } catch (error) {
                console.error('❌ Init auth error:', error);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        initAuth();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('🔔 Auth state changed:', event);

            if (event === 'SIGNED_IN' && session?.user) {
                await loadUserData(session.user);
            } else if (event === 'SIGNED_OUT') {
                setUser(null);
                localStorage.removeItem('user_data');
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // ============================================
    // LOAD USER DATA FROM DATABASE
    // ============================================
    const loadUserData = async (authUser: SupabaseUser) => {
        try {
            console.log('📥 Loading user data for:', authUser.email);

            // Load user data from database
            const { data: userRecord, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (error) {
                console.error('❌ Error loading user data:', error);

                // Jika user tidak ditemukan di public.users, coba sinkronkan
                if (error.code === 'PGRST116') { // Row not found error
                    console.log('⚠️ User not found in public.users, attempting sync...');
                    const syncResult = await syncUser(authUser.id);

                    if (syncResult.success) {
                        // Coba load lagi setelah sync
                        const { data: newUserRecord, error: newError } = await supabase
                            .from('users')
                            .select('*')
                            .eq('id', authUser.id)
                            .single();

                        if (newError || !newUserRecord) {
                            console.error('❌ Still failed to load user after sync:', newError);
                            return;
                        }

                        // Gunakan data baru
                        const userData = createUserData(authUser, newUserRecord);
                        setUser(userData);
                        localStorage.setItem('user_data', JSON.stringify(userData));
                        return;
                    }
                }
                return;
            }

            if (!userRecord) {
                console.error('❌ User not found in database');
                return;
            }

            // Check if account is active
            if (userRecord.status !== 'active') {
                console.error('❌ User account is not active');
                await supabase.auth.signOut();
                return;
            }

            const userData = createUserData(authUser, userRecord);
            console.log('✅ User data loaded:', userData);
            setUser(userData);
            localStorage.setItem('user_data', JSON.stringify(userData));
        } catch (error: any) {
            console.error('❌ Load user data error:', error);
            if (error.message.includes('timeout')) {
                console.error('⏰ User data loading timed out');
            }
        }
    };

    // Helper function to create user data object
    const createUserData = (authUser: SupabaseUser, userRecord: any): User => {
        return {
            id: authUser.id,
            name: userRecord.name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
            email: authUser.email!,
            role: (userRecord.role as UserRole) || 'user',
            department: userRecord.department,
            status: userRecord.status,
            cacheTime: Date.now() // Tambah timestamp
        };
    };

    // ============================================
    // LOGIN FUNCTION
    // ============================================
    const login = async (email: string, password: string, role?: UserRole): Promise<{ success: boolean; error?: string; user?: User }> => {
        try {
            console.log('🔐 Login attempt for:', email, 'with role:', role);
            console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);

            // Simple validation
            if (!email || !password) {
                return { success: false, error: 'Email dan password harus diisi' };
            }

            // Trim inputs
            const cleanEmail = email.trim().toLowerCase();
            const cleanPassword = password.trim();

            console.log('📧 Attempting login with email:', cleanEmail);

            // Sign in with Supabase
            const { data, error } = await supabase.auth.signInWithPassword({
                email: cleanEmail,
                password: cleanPassword,
            });

            if (error) {
                console.error('❌ Login error:', error);
                console.error('Error code:', error.status);
                console.error('Error message:', error.message);
                return {
                    success: false,
                    error: getErrorMessage(error.message)
                };
            }

            if (!data.user) {
                console.error('❌ No user data returned from Supabase');
                return {
                    success: false,
                    error: 'Login gagal. Silakan coba lagi.'
                };
            }

            console.log('✅ Auth successful, loading user data...');
            console.log('User ID:', data.user.id);
            console.log('User email:', data.user.email);

            // Load user data from database
            const { data: userRecord, error: userError } = await supabase
                .from('users')
                .select('*')
                .eq('id', data.user.id)
                .single();

            if (userError || !userRecord) {
                console.error('❌ Error loading user data:', userError);
                console.error('User ID that failed to load:', data.user.id);

                // Coba sinkronkan user jika tidak ditemukan
                console.log('⚠️ User not found in database, attempting sync...');
                const syncResult = await syncUser(data.user.id);

                if (syncResult.success) {
                    // Coba load lagi setelah sync
                    const { data: newUserRecord, error: newError } = await supabase
                        .from('users')
                        .select('*')
                        .eq('id', data.user.id)
                        .single();

                    if (newError || !newUserRecord) {
                        console.error('❌ Still failed to load user after sync:', newError);
                        return {
                            success: false,
                            error: 'Sinkronisasi gagal. Silakan coba login lagi atau hubungi admin.'
                        };
                    }

                    // Gunakan data baru
                    const userData = createUserData(data.user, newUserRecord);

                    // Validasi role
                    if (role && userData.role !== role) {
                        return {
                            success: false,
                            error: `Akun Anda terdaftar sebagai ${userData.role}, bukan ${role}`
                        };
                    }

                    setUser(userData);
                    localStorage.setItem('user_data', JSON.stringify(userData));
                    return { success: true, user: userData };
                } else {
                    // Sync failed
                    await supabase.auth.signOut();
                    return {
                        success: false,
                        error: 'User tidak ditemukan di database dan sinkronisasi gagal. Silakan coba register ulang atau hubungi admin.'
                    };
                }
            }

            console.log('✅ User data loaded:', userRecord);

            // Validasi role yang lebih ketat
            if (role && userRecord.role !== role) {
                console.warn('⚠️ Role mismatch:', userRecord.role, 'vs requested:', role);
                return {
                    success: false,
                    error: `Akun Anda terdaftar sebagai ${userRecord.role}, bukan ${role}`
                };
            }

            // Check if account is active
            if (userRecord.status !== 'active') {
                console.error('❌ Account not active');
                await supabase.auth.signOut();
                return {
                    success: false,
                    error: 'Akun tidak aktif'
                };
            }

            const userData = createUserData(data.user, userRecord);
            console.log('✅ Login successful:', userData);
            setUser(userData);
            localStorage.setItem('user_data', JSON.stringify(userData));

            return { success: true, user: userData };
        } catch (error: any) {
            console.error('❌ Login exception:', error);
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            return {
                success: false,
                error: 'Terjadi kesalahan. Silakan coba lagi.'
            };
        }
    };

    // ============================================
    // REGISTER FUNCTION
    // ============================================
    const register = async (
        name: string,
        email: string,
        password: string
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            console.log('📝 Attempting registration for:', email);

            // Validate input
            if (!name.trim() || !email.trim() || !password.trim()) {
                return { success: false, error: 'Semua field harus diisi' };
            }

            if (password.length < 6) {
                return { success: false, error: 'Password minimal 6 karakter' };
            }

            // Trim inputs
            const cleanName = name.trim();
            const cleanEmail = email.trim().toLowerCase();
            const cleanPassword = password.trim();

            console.log('📧 Creating user in auth with email:', cleanEmail);

            // Create user in Supabase Auth
            console.log('🚀 Creating user in auth...');
            const { data, error } = await supabase.auth.signUp({
                email: cleanEmail,
                password: cleanPassword,
                options: {
                    data: {
                        name: cleanName
                    }
                }
            });

            if (error) {
                console.error('❌ Registration error:', error);
                console.error('Error status:', error.status);
                console.error('Error code:', error.code);
                return {
                    success: false,
                    error: getErrorMessage(error.message)
                };
            }

            if (!data.user) {
                console.error('❌ No user returned from signup');
                return {
                    success: false,
                    error: 'Registrasi gagal. Silakan coba lagi.'
                };
            }

            console.log('✅ User created in auth.users:', data.user.id);

            // Wait a bit for trigger to create user in public.users
            console.log('⏳ Waiting for trigger...');
            await new Promise(resolve => setTimeout(resolve, 2000)); // Increased wait time

            // Verify user was created in database
            console.log('🔍 Verifying user in database...');
            const { data: userRecord, error: fetchError } = await supabase
                .from('users')
                .select('*')
                .eq('id', data.user.id)
                .single();

            if (fetchError || !userRecord) {
                console.warn('⚠️ User not found in database yet. This might be due to a trigger delay.');
                console.error('Fetch error:', fetchError);

                // Try manual sync
                const syncResult = await syncUser(data.user.id);
                if (!syncResult.success) {
                    return {
                        success: true,
                        error: 'Akun berhasil dibuat! Namun sinkronisasi dengan database gagal. Silakan gunakan tombol "Sinkronkan Akun" di halaman login.'
                    };
                }
            } else {
                console.log('✅ User verified in database');
            }

            console.log('✅ Registration successful');
            return { success: true };
        } catch (error: any) {
            console.error('❌ Registration exception:', error);
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);

            // Provide more specific error messages
            if (error.message?.includes('constraint')) {
                return {
                    success: false,
                    error: 'Data format tidak valid. Pastikan email belum terdaftar.'
                };
            } else if (error.message?.includes('duplicate')) {
                return {
                    success: false,
                    error: 'Email sudah terdaftar. Silakan login atau gunakan email lain.'
                };
            } else if (error.message?.includes('network')) {
                return {
                    success: false,
                    error: 'Koneksi ke server gagal. Periksa koneksi internet Anda.'
                };
            } else if (error.code) {
                // Handle specific PostgreSQL error codes
                switch (error.code) {
                    case '23505': // Duplicate key
                        return {
                            success: false,
                            error: 'Email sudah terdaftar. Silakan login atau gunakan email lain.'
                        };
                    case '23503': // Foreign key violation
                        return {
                            success: false,
                            error: 'Data tidak valid. Silakan periksa input Anda.'
                        };
                    case '23502': // Not null violation
                        return {
                            success: false,
                            error: 'Field yang diperlukan tidak boleh kosong.'
                        };
                    case '42501': // Insufficient privileges
                        return {
                            success: false,
                            error: 'Tidak memiliki izin untuk melakukan operasi ini. Hubungi administrator.'
                        };
                    default:
                        return {
                            success: false,
                            error: `Database error (${error.code}): ${error.message}`
                        };
                }
            }
            return {
                success: false,
                error: 'Terjadi kesalahan. Silakan coba lagi.'
            };
        }
    };

    // ============================================
    // LOGOUT FUNCTION
    // ============================================
    const logout = async () => {
        try {
            console.log('👋 Logging out...');

            // Check if user exists first
            const currentUser = user;
            console.log('Current user before logout:', currentUser);

            // Clear local state first
            setUser(null);
            localStorage.removeItem('user_data');

            // Then sign out from Supabase (if not admin-access user)
            if (currentUser && !currentUser.id.toString().startsWith('admin-access-')) {
                console.log('Signing out from Supabase...');
                await supabase.auth.signOut();
            } else {
                console.log('Admin-access user, skipping Supabase signout');
            }

            console.log('✅ Logged out successfully');
        } catch (error) {
            console.error('❌ Logout error:', error);
            // Force clear even if error
            setUser(null);
            localStorage.removeItem('user_data');
        }
    };

    // ============================================
    // UPDATE PROFILE FUNCTION
    // ============================================
    const updateProfile = async (data: { name: string; email: string }) => {
        if (!user) return;

        try {
            console.log('📝 Updating profile...');

            // Update in users table
            const { error } = await supabase
                .from('users')
                .update({
                    name: data.name.trim(),
                    email: data.email.trim().toLowerCase(),
                    updated_at: new Date().toISOString()
                })
                .eq('id', user.id);

            if (error) {
                console.error('❌ Error updating profile:', error);
                throw error;
            }

            // Update local state
            const updatedUser = {
                ...user,
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                cacheTime: Date.now() // Update cache time
            };

            setUser(updatedUser);
            localStorage.setItem('user_data', JSON.stringify(updatedUser));
            console.log('✅ Profile updated successfully');
        } catch (error) {
            console.error('❌ Update profile error:', error);
            throw error;
        }
    };

    // ============================================
    // MANUAL SYNC FUNCTION
    // ============================================
    const syncUser = async (userId: string) => {
        try {
            console.log('🔄 Attempting to sync user:', userId);

            // Get user data from auth
            const { data: authUser, error: authError } = await supabase.auth.getUser();

            if (authError || !authUser?.user) {
                // Try to get user by ID if current user fetch fails
                console.log('⚠️ Failed to get current auth user, trying to get user by ID...');
                const { data: specificUser, error: specificError } = await supabase.auth.admin.getUserById(userId);

                if (specificError || !specificUser) {
                    console.error('❌ Failed to get auth user by ID:', specificError);
                    return { success: false, error: 'Gagal mendapatkan data user dari auth' };
                }

                // Use the specific user data
                const name = specificUser.user.user_metadata?.name || specificUser.user.email?.split('@')[0] || 'User';
                const role = specificUser.user.user_metadata?.role || 'user';
                const email = specificUser.user.email?.toLowerCase();

                console.log('📧 User data from auth:', {
                    id: specificUser.user.id,
                    email: email,
                    name: name,
                    role: role
                });

                // Check if user already exists in public.users
                const { data: existingUser, error: existingError } = await supabase
                    .from('users')
                    .select('id')
                    .eq('id', userId)
                    .single();

                if (existingError || !existingUser) {
                    console.log('⚠️ User not found in public.users, creating entry...');

                    const { error: insertError } = await supabase
                        .from('users')
                        .insert({
                            id: specificUser.user.id,
                            email: email,
                            name: name,
                            role: role,
                            status: 'active'
                        });

                    if (insertError) {
                        console.error('❌ Failed to create user in public.users:', insertError);
                        console.error('Insert error code:', insertError.code);
                        console.error('Insert error details:', insertError.details);

                        // Provide more specific error messages
                        if (insertError.message?.includes('duplicate key') || insertError.code === '23505') {
                            return { success: false, error: 'User sudah ada di database' };
                        } else if (insertError.message?.includes('constraint')) {
                            return { success: false, error: 'Data tidak valid untuk disimpan' };
                        } else if (insertError.code === '23503') {
                            return { success: false, error: 'Foreign key constraint violation' };
                        } else if (insertError.code === '23502') {
                            return { success: false, error: 'Required field missing' };
                        } else if (insertError.code === '42501') {
                            return { success: false, error: 'Insufficient privileges' };
                        } else {
                            return { success: false, error: `Gagal membuat entry user di database: ${insertError.message}` };
                        }
                    }

                    console.log('✅ User synced successfully');
                    return { success: true, message: 'User berhasil disinkronkan' };
                } else {
                    console.log('✅ User already exists in public.users');
                    return { success: true, message: 'User sudah tersinkronisasi' };
                }
            }

            // Continue with normal flow if we got the current user
            const name = authUser.user.user_metadata?.name || authUser.user.email?.split('@')[0] || 'User';
            const role = authUser.user.user_metadata?.role || 'user';
            const email = authUser.user.email?.toLowerCase();

            console.log('📧 User data from auth:', {
                id: authUser.user.id,
                email: email,
                name: name,
                role: role
            });

            // Check if user exists in public.users
            const { data: publicUser, error: publicError } = await supabase
                .from('users')
                .select('id')
                .eq('id', userId)
                .single();

            if (publicError || !publicUser) {
                console.log('⚠️ User not found in public.users, creating entry...');

                const { error: insertError } = await supabase
                    .from('users')
                    .insert({
                        id: authUser.user.id,
                        email: email,
                        name: name,
                        role: role,
                        status: 'active'
                    });

                if (insertError) {
                    console.error('❌ Failed to create user in public.users:', insertError);
                    console.error('Insert error code:', insertError.code);
                    console.error('Insert error details:', insertError.details);

                    // Provide more specific error messages
                    if (insertError.message?.includes('duplicate key') || insertError.code === '23505') {
                        return { success: false, error: 'User sudah ada di database' };
                    } else if (insertError.message?.includes('constraint')) {
                        return { success: false, error: 'Data tidak valid untuk disimpan' };
                    } else if (insertError.code === '23503') {
                        return { success: false, error: 'Foreign key constraint violation' };
                    } else if (insertError.code === '23502') {
                        return { success: false, error: 'Required field missing' };
                    } else if (insertError.code === '42501') {
                        return { success: false, error: 'Insufficient privileges' };
                    } else {
                        return { success: false, error: `Gagal membuat entry user di database: ${insertError.message}` };
                    }
                }

                console.log('✅ User synced successfully');
                return { success: true, message: 'User berhasil disinkronkan' };
            } else {
                console.log('✅ User already exists in public.users');
                return { success: true, message: 'User sudah tersinkronisasi' };
            }
        } catch (error) {
            console.error('❌ Sync user error:', error);
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            return { success: false, error: `Terjadi kesalahan saat sinkronisasi: ${error.message}` };
        }
    };

    // ============================================
    // FORCE SYNC FUNCTION (untuk dipanggil dari UI)
    // ============================================
    const forceSync = async () => {
        try {
            console.log('🔄 Force sync requested...');

            // Get current user
            const { data: { user }, error: userError } = await supabase.auth.getUser();

            if (userError || !user) {
                return { success: false, error: 'Tidak ada user yang login' };
            }

            return await syncUser(user.id);
        } catch (error) {
            console.error('❌ Force sync error:', error);
            return { success: false, error: 'Terjadi kesalahan saat sinkronisasi' };
        }
    };

    // ============================================
    // HELPER: GET ERROR MESSAGE
    // ============================================
    const getErrorMessage = (error: string): string => {
        if (error.includes('Invalid login credentials')) {
            return 'Email atau password salah. Pastikan Anda sudah mendaftar. Jika sudah mendaftar tetapi masih gagal, coba register ulang dengan email yang sama.';
        }
        if (error.includes('Email not confirmed')) {
            return 'Email belum diverifikasi. Cek inbox Anda atau folder spam.';
        }
        if (error.includes('User already registered')) {
            return 'Email sudah terdaftar. Silakan login atau gunakan "Lupa Password".';
        }
        if (error.includes('Password should be at least')) {
            return 'Password minimal 6 karakter';
        }
        if (error.includes('Email address is invalid')) {
            return 'Format email tidak valid. Pastikan Anda memasukkan alamat email yang benar.';
        }
        if (error.includes('fetch')) {
            return 'Koneksi ke server gagal. Periksa koneksi internet Anda.';
        }
        if (error.includes('Database error')) {
            return 'Terjadi kesalahan database. Silakan coba lagi atau hubungi administrator.';
        }
        return error;
    };

    // ============================================
    // CONTEXT VALUE
    // ============================================
    const value: AuthContextType = {
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        updateProfile,
        loading,
        syncUser,
        forceSync // Tambah force sync ke context
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// ============================================
// EXPORT HOOK TO USE AUTH CONTEXT
// ============================================
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}