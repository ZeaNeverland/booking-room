import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

const RoleSelection: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showLoginForm, setShowLoginForm] = useState<boolean>(false);
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [showSyncButton, setShowSyncButton] = useState<boolean>(false);
  const navigate = useNavigate();
  const { login, syncUser } = useAuth();

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setShowLoginForm(true);
    setMessage('');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Validate inputs
      if (!name || !email || !password) {
        setMessage('Please fill in all fields');
        setLoading(false);
        return;
      }

      if (password.length < 6) {
        setMessage('Password must be at least 6 characters');
        setLoading(false);
        return;
      }

      // Create account with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
      });

      if (authError) {
        console.error('❌ Auth registration error:', authError);
        setMessage(`Registration failed: ${authError.message}`);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setMessage('Failed to create account');
        setLoading(false);
        return;
      }

      console.log('✅ Auth user created:', authData.user.id);

      // Create user record in database
      const { error: dbError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          role: selectedRole, // Use selected role (admin/staff/user)
          status: 'active'
        });

      if (dbError) {
        console.error('❌ Database error:', dbError);
        console.error('Database error code:', dbError.code);
        console.error('Database error details:', dbError.details);
        console.error('Database error hint:', dbError.hint);

        // Provide more specific error message
        if (dbError.message?.includes('duplicate key')) {
          setMessage('Account already exists in database. Please try logging in instead.');
        } else if (dbError.message?.includes('constraint')) {
          setMessage('Invalid data format. Please check your input and try again.');
        } else if (dbError.code === '23505') {
          // PostgreSQL duplicate key error
          setMessage('Email already registered. Please try logging in or use a different email.');
        } else if (dbError.code === '23503') {
          // PostgreSQL foreign key violation
          setMessage('Invalid data provided. Please check your input and try again.');
        } else if (dbError.code === '23502') {
          // PostgreSQL not null violation
          setMessage('Required field missing. Please fill in all fields.');
        } else if (dbError.code === '42501') {
          // PostgreSQL insufficient privileges
          setMessage('Insufficient permissions. Please contact administrator.');
        } else {
          setMessage(`Database error: ${dbError.message || 'Failed to save user data. Please contact support.'}`);
        }
        setLoading(false);
        return;
      }

      console.log('✅ Account created successfully with role:', selectedRole);
      setMessage('✅ Account created successfully! You can now sign in.');
      setLoading(false);

      // Switch to login mode after 2 seconds
      setTimeout(() => {
        setIsSignUp(false);
        setMessage('');
      }, 2000);

    } catch (error: any) {
      console.error('❌ Registration exception:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      setMessage(`Error: ${error.message || 'An error occurred during registration'}`);
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setShowSyncButton(false);

    try {
      // Login with provided credentials
      const result = await login(email, password, selectedRole as 'admin' | 'staff' | 'user');

      if (result.success && result.user) {
        setMessage('Login successful!');

        console.log('🔍 Login result user:', result.user);
        console.log('🔍 User role from database:', result.user.role);

        // Navigate based on actual user role from database
        setTimeout(() => {
          const userRole = result.user?.role;
          console.log('🚀 Redirecting based on role:', userRole);

          if (userRole === 'admin') {
            console.log('✅ Redirecting to admin dashboard');
            navigate('/admin/dashboard');
          } else if (userRole === 'staff') {
            console.log('✅ Redirecting to staff dashboard');
            navigate('/staff/dashboard');
          } else {
            console.log('✅ Redirecting to home page');
            navigate('/');
          }
        }, 500);
      } else {
        const errorMsg = result.error || 'Login failed. Please check your credentials.';
        setMessage(errorMsg);
        // If account doesn't exist, suggest creating one
        if (errorMsg.toLowerCase().includes('invalid') || errorMsg.toLowerCase().includes('credentials') || errorMsg.toLowerCase().includes('salah')) {
          setMessage('❌ Email atau password salah. Pastikan Anda sudah mendaftar. Jika sudah mendaftar tetapi masih gagal, coba register ulang dengan email yang sama.');
        } else if (errorMsg.includes('tidak ditemukan di database') || errorMsg.includes('disinkronkan') || errorMsg.includes('sinkronisasi gagal')) {
          // Show sync button for database sync issues
          setMessage('❌ User tidak ditemukan di database. Coba klik tombol "Sinkronkan Akun" di bawah atau register ulang.');
          setShowSyncButton(true);
        } else if (errorMsg.includes('Email address is invalid') || errorMsg.includes('format email tidak valid')) {
          setMessage('❌ Format email tidak valid. Pastikan Anda memasukkan alamat email yang benar.');
        }
        setLoading(false);
      }
    } catch (error: any) {
      const errorMsg = error.message || 'An error occurred';
      setMessage(errorMsg);
      if (errorMsg.toLowerCase().includes('invalid') || errorMsg.toLowerCase().includes('credentials') || errorMsg.toLowerCase().includes('salah')) {
        setMessage('❌ Email atau password salah. Pastikan Anda sudah mendaftar. Jika sudah mendaftar tetapi masih gagal, coba register ulang dengan email yang sama.');
      } else if (errorMsg.includes('Email address is invalid') || errorMsg.includes('format email tidak valid')) {
        setMessage('❌ Format email tidak valid. Pastikan Anda memasukkan alamat email yang benar.');
      }
      setLoading(false);
    }
  };

  const handleSyncUser = async () => {
    setLoading(true);
    setMessage('');
    setShowSyncButton(false);

    try {
      // First, try to login to get the user ID
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        setMessage(`❌ Gagal login untuk sinkronisasi: ${error.message}`);
        setLoading(false);
        return;
      }

      if (!data.user) {
        setMessage('❌ Gagal mendapatkan data user');
        setLoading(false);
        return;
      }

      // Call sync function
      const syncResult = await syncUser?.(data.user.id);

      if (syncResult?.success) {
        setMessage(`✅ ${syncResult.message}. Silakan coba login lagi.`);
      } else {
        setMessage(`❌ ${syncResult?.error || 'Gagal sinkronisasi'}`);
      }
    } catch (error: any) {
      setMessage(`❌ Error saat sinkronisasi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {showLoginForm
                ? (isSignUp ? 'Create Account' : 'Sign In')
                : 'Select Your Role'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {showLoginForm
                ? `${isSignUp ? 'Create new account' : 'Sign in'} as ${selectedRole === 'admin' ? 'Administrator' : selectedRole === 'staff' ? 'Staff' : 'User'}`
                : 'Choose your role to continue'
              }
            </p>
            {showLoginForm && !isSignUp && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                ⚠️ Make sure you have created an account first
              </p>
            )}
          </div>

          {!showLoginForm ? (
            <>
              {/* Role Options */}
              <div className="space-y-4 mb-6">
                {/* Admin Role */}
                <div
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${selectedRole === 'admin'
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20 shadow-lg'
                    : 'border-gray-200 dark:border-gray-700 hover:border-red-300 dark:hover:border-red-700 hover:shadow-md'
                    }`}
                  onClick={() => handleRoleSelect('admin')}
                >
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${selectedRole === 'admin' ? 'bg-red-500 scale-110' : 'bg-gray-200 dark:bg-gray-700'
                      }`}>
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Administrator</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Full system access and controls</p>
                    </div>
                  </div>
                </div>

                {/* Staff Role */}
                <div
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${selectedRole === 'staff'
                    ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 shadow-lg'
                    : 'border-gray-200 dark:border-gray-700 hover:border-yellow-300 dark:hover:border-yellow-700 hover:shadow-md'
                    }`}
                  onClick={() => handleRoleSelect('staff')}
                >
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${selectedRole === 'staff' ? 'bg-yellow-500 scale-110' : 'bg-gray-200 dark:bg-gray-700'
                      }`}>
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Staff</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Manage bookings and rooms</p>
                    </div>
                  </div>
                </div>

                {/* User Role */}
                <div
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${selectedRole === 'user'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 shadow-lg'
                    : 'border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-700 hover:shadow-md'
                    }`}
                  onClick={() => handleRoleSelect('user')}
                >
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${selectedRole === 'user' ? 'bg-green-500 scale-110' : 'bg-gray-200 dark:bg-gray-700'
                      }`}>
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Book rooms and view schedules</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Text */}
              <div className="text-center mb-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Click on a role to continue
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 font-medium">
                  💡 New user? You can create an account in the next step
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Login/SignUp Form */}
              <form onSubmit={isSignUp ? handleSignUp : handleLogin} className="space-y-6">
                {/* Name Input (Sign Up Only) */}
                {isSignUp && (
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                    />
                  </div>
                )}

                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    placeholder={isSignUp ? "Min. 6 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  />
                </div>

                {/* Message */}
                {message && (
                  <div className={`p-4 rounded-lg ${message.includes('successful')
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                    }`}>
                    <p className="text-sm font-medium">{message}</p>
                  </div>
                )}

                {/* Sync Button */}
                {showSyncButton && (
                  <div className="mt-2">
                    <button
                      onClick={handleSyncUser}
                      className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm disabled:opacity-50"
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Syncing...
                        </span>
                      ) : 'Sinkronkan Sekarang'}
                    </button>
                    <p className="text-xs mt-2 text-gray-600 text-center">Klik tombol di atas untuk mencoba sinkronisasi manual</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg ${selectedRole === 'admin'
                    ? 'bg-red-600 hover:bg-red-700'
                    : selectedRole === 'staff'
                      ? 'bg-yellow-600 hover:bg-yellow-700'
                      : 'bg-green-600 hover:bg-green-700'
                    } text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {isSignUp ? 'Creating account...' : 'Signing in...'}
                    </span>
                  ) : (
                    isSignUp ? 'Create Account' : 'Sign In'
                  )}
                </button>

                {/* Toggle Sign In / Sign Up */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setMessage('');
                      setName('');
                      setPassword('');
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                  >
                    {isSignUp
                      ? 'Already have an account? Sign in'
                      : "Don't have an account? Create one"}
                  </button>
                </div>

                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginForm(false);
                    setIsSignUp(false);
                    setSelectedRole('');
                    setName('');
                    setEmail('');
                    setPassword('');
                    setMessage('');
                  }}
                  className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                >
                  ← Back to role selection
                </button>
              </form>
            </>
          )}

          {/* Footer */}
          <div className="mt-6 text-center border-t border-gray-200 dark:border-gray-700 pt-6">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors font-medium"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;