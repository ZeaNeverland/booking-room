import { useLocation } from "react-router-dom";
import Navigation from "./Navigation";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  // Hide navbar and footer on auth and admin access pages
  const hideChrome = location.pathname === "/admin-access" || location.pathname === "/auth";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ScrollToTop />
      {/* Header */}
      {!hideChrome && <Navigation />}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      {!hideChrome && <Footer />}
    </div>
  );
};