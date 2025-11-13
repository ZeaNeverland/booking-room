import { useAuth } from "@/contexts/AuthContext";
import { AdminLayout } from "@/components/admin/AdminLayout";

const AdminDashboard = () => {
    const { user } = useAuth();

    return (
        <AdminLayout>
            {/* The content is now handled by AdminLayout */}
            <div></div>
        </AdminLayout>
    );
};

export default AdminDashboard;