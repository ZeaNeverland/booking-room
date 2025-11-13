import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import Home from "./pages/Home";
import Prosedur from "./pages/Prosedur";
import Syarat from "./pages/Syarat";
import Booking from "./pages/Booking";
import BookingHistory from "./pages/BookingHistory";
import Kalender from "./pages/Kalender";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import AdminAccess from "./pages/AdminAccess";
import AdminDashboard from "./pages/AdminDashboard";
import StaffProcessBookings from "./pages/staff/StaffProcessBookings";
import StaffRoomAvailability from "./pages/staff/StaffRoomAvailability";
import StaffAddRoom from "./pages/staff/StaffAddRoom";
import StaffManageSchedule from "./pages/staff/StaffManageSchedule";
import StaffReports from "./pages/staff/StaffReports";
import StaffNotifications from "./pages/staff/StaffNotifications";
import StaffSupport from "./pages/staff/StaffSupport";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffEmailTest from "./pages/staff/StaffEmailTest";
import AvailableRooms from "./pages/AvailableRooms";
import Profile from "./pages/Profile";
import JadwalRuangan from "./pages/Jadwal";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AdminRedirect } from "./components/AdminRedirect";

// Guard component to require authentication for protected routes
const RequireAuth: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return children;
};

// Guard component to require admin role
const RequireAdmin: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  console.log('RequireAdmin - isAuthenticated:', isAuthenticated);
  console.log('RequireAdmin - user:', user);
  console.log('RequireAdmin - loading:', loading);

  // Tampilkan loading saat masih mengecek auth
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    console.log('RequireAdmin - Not authenticated, redirecting to home');
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (user?.role !== "admin") {
    console.log('RequireAdmin - User is not admin, redirecting to home');
    return <Navigate to="/" replace />;
  }

  console.log('RequireAdmin - Access granted');
  return children;
};

// Guard component to require staff role
const RequireStaff: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  console.log('RequireStaff - isAuthenticated:', isAuthenticated);
  console.log('RequireStaff - user:', user);
  console.log('RequireStaff - loading:', loading);

  // Tampilkan loading saat masih mengecek auth
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    console.log('RequireStaff - Not authenticated, redirecting to home');
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (user?.role !== "staff" && user?.role !== "admin") {
    console.log('RequireStaff - User is not staff/admin, redirecting to home');
    return <Navigate to="/" replace />;
  }

  console.log('RequireStaff - Access granted');
  return children;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AdminRedirect />
          <Routes>
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin-access" element={<AdminAccess />} />
            <Route
              path="/profile"
              element={
                <Layout>
                  <RequireAuth>
                    <Profile />
                  </RequireAuth>
                </Layout>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <RequireAdmin>
                  <AdminDashboard />
                </RequireAdmin>
              }
            />
            <Route
              path="/staff/dashboard"
              element={
                <RequireStaff>
                  <StaffDashboard />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/bookings"
              element={
                <RequireStaff>
                  <StaffProcessBookings />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/availability"
              element={
                <RequireStaff>
                  <StaffRoomAvailability />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/add-room"
              element={
                <RequireStaff>
                  <StaffAddRoom />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/schedule"
              element={
                <RequireStaff>
                  <StaffManageSchedule />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/reports"
              element={
                <RequireStaff>
                  <StaffReports />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/notifications"
              element={
                <RequireStaff>
                  <StaffNotifications />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/support"
              element={
                <RequireStaff>
                  <StaffSupport />
                </RequireStaff>
              }
            />
            <Route
              path="/staff/email-test"
              element={
                <RequireStaff>
                  <StaffEmailTest />
                </RequireStaff>
              }
            />
            <Route path="/prosedur" element={<Layout><Prosedur /></Layout>} />
            <Route path="/syarat" element={<Layout><Syarat /></Layout>} />
            <Route path="/rooms" element={<Layout><AvailableRooms /></Layout>} />
            <Route
              path="/booking"
              element={
                <Layout>
                  <RequireAuth>
                    <Booking />
                  </RequireAuth>
                </Layout>
              }
            />
            <Route
              path="/booking-history"
              element={
                <Layout>
                  <BookingHistory />
                </Layout>
              }
            />
            <Route path="/kalender" element={<Layout><Kalender /></Layout>} />
            <Route path="/faq" element={<Layout><FAQ /></Layout>} />
            <Route path="/jadwal-ruangan" element={<Layout><JadwalRuangan /></Layout>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="/kontak" element={<Layout><NotFound /></Layout>} />
            <Route path="*" element={<Layout><NotFound /></Layout>} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;