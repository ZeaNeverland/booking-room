import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

// Component to handle automatic redirection for admins
export const AdminRedirect = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Abaikan redirect jika user sedang di admin-access, auth, login, register
        const ignoredPaths = ['/admin-access', '/auth', '/login', '/register'];
        if (ignoredPaths.some(path => location.pathname.startsWith(path))) {
            console.log('AdminRedirect - Ignoring path:', location.pathname);
            return;
        }

        // Jangan redirect jika user masih null (masih loading)
        if (user === null) {
            console.log('AdminRedirect - User still null, skipping redirect');
            return;
        }

        // Debug log
        console.log('AdminRedirect - Current user:', user);
        console.log('AdminRedirect - Current path:', location.pathname);

        // Redirect admins to admin dashboard if they're on a non-admin page
        if (user?.role === "admin" &&
            location.pathname !== "/admin/dashboard" &&
            !location.pathname.startsWith("/admin/")) {
            console.log('AdminRedirect - Redirecting admin to dashboard');
            navigate("/admin/dashboard", { replace: true });
        }
        
        // Redirect staff to staff dashboard if they're on auth page or home
        if (user?.role === "staff" &&
            location.pathname !== "/staff/dashboard" &&
            !location.pathname.startsWith("/staff/") &&
            (location.pathname === "/auth" || location.pathname === "/")) {
            console.log('AdminRedirect - Redirecting staff to dashboard');
            navigate("/staff/dashboard", { replace: true });
        }
    }, [user, navigate, location]);

    return null; // This component doesn't render anything
};