import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { User, Mail, Phone, CalendarDays, Award, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";

const Profile = () => {
    const { user, isAuthenticated, logout, updateProfile } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    // States for form editing
    const [isEditingPersonalInfo, setIsEditingPersonalInfo] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [isConfiguringNotifications, setIsConfiguringNotifications] = useState(false);

    // Form data states
    const [personalInfo, setPersonalInfo] = useState({
        name: user?.name || "",
        email: user?.email || ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true
    });

    useEffect(() => {
        // Redirect if user is not authenticated
        if (!isAuthenticated) {
            navigate("/login");
        } else {
            setIsLoading(false);
        }
    }, [isAuthenticated, navigate]);

    const testConnection = async () => {
        try {
            console.log("Testing Supabase connection...");
            toast.info("Menguji koneksi ke database...");

            // Test 1: Check if we can access the bookings table
            const { count, error: countError } = await supabase
                .from('bookings')
                .select('*', { count: 'exact', head: true });

            if (countError) {
                console.error("Connection test failed:", countError);
                toast.error(`Koneksi gagal: ${countError.message}`);
                return;
            }

            console.log("Total bookings in database:", count);

            // Test 2: Try to fetch bookings for the current user
            if (user) {
                console.log("Testing user-specific booking fetch for:", user);

                // Build user query
                let userQuery = supabase.from('bookings').select('*').limit(5);
                if (user.id) {
                    userQuery = userQuery.eq('user_id', user.id);
                } else if (user.email) {
                    userQuery = userQuery.eq('user_email', user.email);
                }

                const { data: userData, error: userError } = await userQuery;

                if (userError) {
                    console.error("User booking fetch failed:", userError);
                    toast.error(`Gagal mengambil data pemesanan: ${userError.message}`);
                    return;
                }

                console.log("User bookings test result:", userData);
                toast.success(`Koneksi berhasil! Total bookings: ${count || 0}, User bookings: ${userData?.length || 0}`);
            } else {
                toast.success(`Koneksi berhasil! Total bookings: ${count || 0}`);
            }
        } catch (error: any) {
            console.error("Connection test error:", error);
            toast.error(`Error: ${error.message}`);
        }
    };

    useEffect(() => {
        // Update form data when user changes
        if (user) {
            setPersonalInfo({
                name: user.name || "",
                email: user.email || ""
            });
        }
    }, [user]);

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-8 flex justify-center items-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Memuat profil...</p>
                </div>
            </div>
        );
    }

    // If not authenticated, don't show anything (redirect will happen)
    if (!isAuthenticated || !user) {
        return null;
    }

    const handleLogout = async () => {
        console.log('🚪 Profile logout button clicked');
        try {
            await logout();
            console.log('✅ Logout successful, navigating to home');
            navigate("/", { replace: true });
        } catch (error) {
            console.error('❌ Logout error:', error);
        }
    };

    const handleEditPersonalInfo = () => {
        setIsEditingPersonalInfo(true);
    };

    const handleChangePassword = () => {
        setIsChangingPassword(true);
    };

    const handleConfigureNotifications = () => {
        setIsConfiguringNotifications(true);
    };

    const handleSavePersonalInfo = async () => {
        // Validation
        if (!personalInfo.name.trim()) {
            toast.error("Nama tidak boleh kosong");
            return;
        }

        if (!personalInfo.email.trim()) {
            toast.error("Email tidak boleh kosong");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(personalInfo.email)) {
            toast.error("Format email tidak valid");
            return;
        }

        try {
            await updateProfile(personalInfo);
            setIsEditingPersonalInfo(false);
            toast.success("Profil berhasil diperbarui");
        } catch (error) {
            toast.error("Gagal memperbarui profil");
            console.error("Error updating profile:", error);
        }
    };

    const handleSavePassword = async () => {
        if (!passwordData.currentPassword.trim()) {
            toast.error("Password saat ini harus diisi");
            return;
        }

        if (!passwordData.newPassword.trim()) {
            toast.error("Password baru harus diisi");
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("Password baru dan konfirmasi tidak cocok");
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error("Password baru minimal 6 karakter");
            return;
        }

        try {
            // Here you would typically make an API call to change the password
            // For now, we'll just show a success message
            setIsChangingPassword(false);
            toast.success("Password berhasil diubah");
            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (error) {
            toast.error("Gagal mengubah password");
            console.error("Error changing password:", error);
        }
    };

    const handleSaveNotifications = () => {
        // Here you would typically make an API call to save notification settings
        // For now, we'll just show a success message
        setIsConfiguringNotifications(false);
        toast.success("Pengaturan notifikasi berhasil disimpan");
    };

    const handleCancelEdit = () => {
        setIsEditingPersonalInfo(false);
        setIsChangingPassword(false);
        setIsConfiguringNotifications(false);

        // Reset form data
        setPersonalInfo({
            name: user?.name || "",
            email: user?.email || ""
        });

        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        });
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Profil Pengguna</h1>
                <p className="text-muted-foreground">Kelola pengaturan akun Anda</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Card - Enhanced Identity Section */}
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Identitas</CardTitle>
                            <CardDescription>Informasi profil Anda</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex flex-col items-center space-y-4">
                                <Avatar className="h-24 w-24">
                                    <AvatarImage src="" alt={user?.name} />
                                    <AvatarFallback className="text-2xl">
                                        {user?.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="text-center">
                                    <h3 className="text-xl font-bold">{user?.name}</h3>
                                    <p className="text-muted-foreground">{user?.email}</p>
                                    <Badge className="mt-2 capitalize">
                                        {user?.role === "admin" ? "Administrator" :
                                            user?.role === "staff" ? "Staff" : "Pengguna"}
                                    </Badge>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Nama Lengkap</p>
                                        <p className="text-sm text-muted-foreground">{user?.name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Email</p>
                                        <p className="text-sm text-muted-foreground">{user?.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Award className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Role</p>
                                        <p className="text-sm text-muted-foreground capitalize">
                                            {user?.role === "admin" ? "Administrator" :
                                                user?.role === "staff" ? "Staff" : "Pengguna"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Anggota Sejak</p>
                                        <p className="text-sm text-muted-foreground">Januari 2024</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Akun</CardTitle>
                            <CardDescription>Kelola preferensi akun Anda</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isEditingPersonalInfo ? (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Nama Lengkap</Label>
                                        <Input
                                            id="name"
                                            value={personalInfo.name}
                                            onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
                                            placeholder="Masukkan nama lengkap"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={personalInfo.email}
                                            onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                                            placeholder="Masukkan alamat email"
                                        />
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button onClick={handleSavePersonalInfo}>Simpan</Button>
                                        <Button variant="outline" onClick={handleCancelEdit}>Batal</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-medium">Informasi Personal</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Perbarui nama dan alamat email Anda
                                        </p>
                                    </div>
                                    <Button variant="outline" onClick={handleEditPersonalInfo}>Edit</Button>
                                </div>
                            )}

                            {isChangingPassword ? (
                                <div className="space-y-4 pt-4 border-t">
                                    <div className="space-y-2">
                                        <Label htmlFor="currentPassword">Password Saat Ini</Label>
                                        <Input
                                            id="currentPassword"
                                            type="password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                            placeholder="Masukkan password saat ini"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="newPassword">Password Baru</Label>
                                        <Input
                                            id="newPassword"
                                            type="password"
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                            placeholder="Masukkan password baru"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                                        <Input
                                            id="confirmPassword"
                                            type="password"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                            placeholder="Konfirmasi password baru"
                                        />
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button onClick={handleSavePassword}>Simpan</Button>
                                        <Button variant="outline" onClick={handleCancelEdit}>Batal</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-medium">Password</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Ubah password Anda
                                        </p>
                                    </div>
                                    <Button variant="outline" onClick={handleChangePassword}>Ubah</Button>
                                </div>
                            )}

                            {isConfiguringNotifications ? (
                                <div className="space-y-4 pt-4 border-t">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-medium">Notifikasi Email</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Terima notifikasi melalui email
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notificationSettings.emailNotifications}
                                            onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailNotifications: checked })}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-medium">Notifikasi SMS</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Terima notifikasi melalui SMS
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notificationSettings.smsNotifications}
                                            onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, smsNotifications: checked })}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-medium">Notifikasi Push</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Terima notifikasi push
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notificationSettings.pushNotifications}
                                            onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, pushNotifications: checked })}
                                        />
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button onClick={handleSaveNotifications}>Simpan</Button>
                                        <Button variant="outline" onClick={handleCancelEdit}>Batal</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-medium">Notifikasi</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Kelola preferensi notifikasi
                                        </p>
                                    </div>
                                    <Button variant="outline" onClick={handleConfigureNotifications}>Konfigurasi</Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Zona Berbahaya</CardTitle>
                            <CardDescription>Tindakan yang tidak dapat dibatalkan</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-medium">Keluar</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Keluar dari akun Anda
                                    </p>
                                </div>
                                <Button variant="destructive" onClick={handleLogout}>
                                    Keluar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Profile;