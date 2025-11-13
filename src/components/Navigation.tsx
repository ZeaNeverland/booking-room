import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Calendar,
  LogIn,
  LogOut,
  User,
  Shield,
  Settings,
  FileCheck,
  RefreshCw,
  History
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DarkModeToggle from "./DarkModeToggle";

const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  // Debug: Log user state
  useEffect(() => {
    console.log('Navigation - User state:', user);
    console.log('Navigation - Is authenticated:', isAuthenticated);
  }, [user, isAuthenticated]);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    console.log('🚪 Logout button clicked');
    try {
      await logout();
      console.log('✅ Logout successful, navigating to home');
      navigate("/", { replace: true });
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  // Main navigation items (visible to all users)
  const navItems = [
    { path: "/", label: "Beranda" },
    { path: "/rooms", label: "Ruangan" },
    { path: "/booking", label: "Booking" },
    { path: "/booking-history", label: "Riwayat", icon: History },
    { path: "/prosedur", label: "Prosedur" },
    { path: "/jadwal-ruangan", label: "Jadwal" },
  ];

  // Additional navigation items for authenticated users
  const userNavItems = [
    { path: "/profile", label: "Profile", icon: User },
  ];

  // Additional navigation items for admin
  const adminNavItems = [
    { path: "/admin/dashboard", label: "Admin Dashboard", icon: Shield },
  ];

  // Check if user is admin
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-black/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-black/60">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500">
              <Calendar className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent">
              Booking Room
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {/* Show different navigation based on user role */}
            {isAdmin ? (
              // Admin-only navigation
              <>
                {adminNavItems.map((item) => (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant={isActive(item.path) ? "default" : "ghost"}
                      size="sm"
                      className={`transition-all duration-200 ${isActive(item.path)
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                    >
                      <item.icon className="h-4 w-4 mr-2" />
                      {item.label}
                    </Button>
                  </Link>
                ))}
                <DarkModeToggle />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="transition-all duration-200 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              // Regular user navigation
              <>
                {navItems.map((item) => (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant={isActive(item.path) ? "default" : "ghost"}
                      size="sm"
                      className={`transition-all duration-200 ${isActive(item.path)
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                    >
                      {item.icon && <item.icon className="h-4 w-4 mr-2" />}
                      {item.label}
                    </Button>
                  </Link>
                ))}

                <DarkModeToggle />

                {isAuthenticated ? (
                  <>
                    {userNavItems.map((item) => (
                      <Link key={item.path} to={item.path}>
                        <Button
                          variant={isActive(item.path) ? "default" : "ghost"}
                          size="sm"
                          className={`transition-all duration-200 ${isActive(item.path)
                            ? "bg-indigo-600 text-white hover:bg-indigo-700"
                            : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                            }`}
                        >
                          <item.icon className="h-4 w-4 mr-2" />
                          {item.label}
                        </Button>
                      </Link>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="transition-all duration-200 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <Link to="/auth">
                    <Button variant="default" size="sm" className="transition-all duration-200 bg-indigo-600 hover:bg-indigo-700">
                      <LogIn className="h-4 w-4 mr-2" />
                      Sign In
                    </Button>
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-gray-900 dark:text-white" />
            ) : (
              <Menu className="h-6 w-6 text-gray-900 dark:text-white" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800 animate-in slide-in-from-top-2">
            <div className="flex flex-col space-y-2">
              {/* Show different navigation based on user role */}
              {isAdmin ? (
                // Admin-only mobile navigation
                <>
                  {adminNavItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant={isActive(item.path) ? "default" : "ghost"}
                        size="sm"
                        className={`w-full justify-start transition-all duration-200 ${isActive(item.path)
                          ? "bg-indigo-600 text-white hover:bg-indigo-700"
                          : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                          }`}
                      >
                        <item.icon className="h-4 w-4 mr-2" />
                        {item.label}
                      </Button>
                    </Link>
                  ))}
                  <div className="flex justify-center py-2">
                    <DarkModeToggle />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start transition-all duration-200"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                // Regular user mobile navigation
                <>
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant={isActive(item.path) ? "default" : "ghost"}
                        size="sm"
                        className={`w-full justify-start transition-all duration-200 ${isActive(item.path)
                          ? "bg-indigo-600 text-white hover:bg-indigo-700"
                          : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                          }`}
                      >
                        {item.icon && <item.icon className="h-4 w-4 mr-2" />}
                        {item.label}
                      </Button>
                    </Link>
                  ))}

                  <div className="flex justify-center py-2">
                    <DarkModeToggle />
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      handleRefresh();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start transition-all duration-200"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>

                  {isAuthenticated ? (
                    <>
                      {userNavItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Button
                            variant={isActive(item.path) ? "default" : "ghost"}
                            size="sm"
                            className={`w-full justify-start transition-all duration-200 ${isActive(item.path)
                              ? "bg-indigo-600 text-white hover:bg-indigo-700"
                              : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                              }`}
                          >
                            <item.icon className="h-4 w-4 mr-2" />
                            {item.label}
                          </Button>
                        </Link>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full justify-start transition-all duration-200"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <Link
                      to="/auth"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button variant="default" size="sm" className="w-full justify-start transition-all duration-200 bg-indigo-600 hover:bg-indigo-700">
                        <LogIn className="h-4 w-4 mr-2" />
                        Sign In
                      </Button>
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navigation;