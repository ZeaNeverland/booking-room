import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
    Calendar,
    Home,
    Bell,
    FileText,
    MapPin,
    Users,
    Settings,
    LogOut,
    Menu,
    X,
    RefreshCw,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    TrendingUp,
    Search,
    Filter,
    Eye,
    Edit,
    Trash2,
    Send,
    MessageSquare,
    CalendarDays,
    User,
    Clock3,
    BookOpen,
    HelpCircle,
    Mail,
    Building
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Types
interface Booking {
    id: string;
    user_name: string;
    user_email: string;
    room_name: string;
    event_name: string;
    event_description?: string;
    booking_date: string;
    date?: string;
    start_time: string;
    end_time: string;
    attendees?: number;
    status: string;
    created_at: string;
}

interface Room {
    id: string;
    name: string;
    capacity?: number;
    status: string;
    type?: string;
    building?: string;
    floor?: string;
}

interface Notification {
    id: number;
    title: string;
    message: string;
    date: string;
    read: boolean;
    type: string;
}

interface SupportTicket {
    id: number | string;
    user: string;
    issue: string;
    status: string;
    date: string;
    response: string;
}

const StaffDashboard = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");

    // Data states
    const [pendingBookings, setPendingBookings] = useState<Booking[]>([]);
    const [allBookings, setAllBookings] = useState<Booking[]>([]);
    const [roomAvailability, setRoomAvailability] = useState<Room[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
    const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
    const [weeklyStats, setWeeklyStats] = useState({
        totalBookings: 0,
        approvedBookings: 0,
        rejectedBookings: 0,
        pendingBookings: 0,
        cancelledBookings: 0
    });

    // Form states
    const [newNotification, setNewNotification] = useState({
        title: "",
        message: "",
        type: "info"
    });
    const [newSupportResponse, setNewSupportResponse] = useState("");
    const [roomStatusUpdate, setRoomStatusUpdate] = useState({
        roomId: "",
        status: "active"
    });

    // Loading states
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [loadingRooms, setLoadingRooms] = useState(true);
    const [loadingNotifications, setLoadingNotifications] = useState(true);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [loadingStats, setLoadingStats] = useState(true);
    const [loadingTodayBookings, setLoadingTodayBookings] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchAllData = () => {
        fetchPendingBookings();
        fetchAllBookings();
        fetchRoomAvailability();
        fetchNotifications();
        fetchSupportTickets();
        fetchTodayBookings();
        fetchWeeklyStats();
    };

    useEffect(() => {
        if (!isAuthenticated || user?.role !== "staff") {
            navigate("/");
        } else {
            fetchAllData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, user, navigate]);

    const fetchPendingBookings = async () => {
        try {
            setLoadingBookings(true);
            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .eq('status', 'pending')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPendingBookings(data || []);
        } catch (error) {
            console.error('Error fetching pending bookings:', error);
            toast.error("Gagal memuat data pemesanan");
        } finally {
            setLoadingBookings(false);
        }
    };

    const fetchAllBookings = async () => {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setAllBookings(data || []);
        } catch (error) {
            console.error('Error fetching all bookings:', error);
        }
    };

    const fetchRoomAvailability = async () => {
        try {
            setLoadingRooms(true);
            const { data, error } = await supabase
                .from('rooms')
                .select('*')
                .order('name');

            if (error) throw error;
            setRoomAvailability(data || []);
        } catch (error) {
            console.error('Error fetching room availability:', error);
            toast.error("Gagal memuat data ketersediaan ruangan");
        } finally {
            setLoadingRooms(false);
        }
    };

    const fetchNotifications = async () => {
        try {
            setLoadingNotifications(true);
            setNotifications([
                { id: 1, title: "Sistem Maintenance", message: "Sistem akan maintenance pada hari Minggu", date: "2023-06-10", read: false, type: "info" },
                { id: 2, title: "Booking Baru", message: "Ada 3 booking baru menunggu persetujuan", date: "2023-06-09", read: false, type: "warning" },
            ]);
        } catch (error) {
            console.error('Error fetching notifications:', error);
            toast.error("Gagal memuat notifikasi");
        } finally {
            setLoadingNotifications(false);
        }
    };

    const fetchSupportTickets = async () => {
        try {
            setLoadingTickets(true);
            setSupportTickets([
                { id: 1, user: "John Doe", issue: "Tidak bisa booking ruangan", status: "open", date: "2023-06-10", response: "" },
                { id: 2, user: "Jane Smith", issue: "Lupa password", status: "resolved", date: "2023-06-09", response: "Silahkan reset password melalui email" },
            ]);
        } catch (error) {
            console.error('Error fetching support tickets:', error);
            toast.error("Gagal memuat tiket dukungan");
        } finally {
            setLoadingTickets(false);
        }
    };

    const fetchTodayBookings = async () => {
        try {
            setLoadingTodayBookings(true);
            const today = new Date().toISOString().split('T')[0];
            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .eq('date', today)
                .order('start_time');

            if (error) throw error;
            setTodayBookings(data || []);
        } catch (error) {
            console.error('Error fetching today bookings:', error);
            toast.error("Gagal memuat jadwal hari ini");
        } finally {
            setLoadingTodayBookings(false);
        }
    };

    const fetchWeeklyStats = async () => {
        try {
            setLoadingStats(true);
            const today = new Date();
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            startOfWeek.setHours(0, 0, 0, 0);

            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);

            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .gte('created_at', startOfWeek.toISOString())
                .lte('created_at', endOfWeek.toISOString());

            if (error) throw error;

            const bookings = data || [];
            setWeeklyStats({
                totalBookings: bookings.length,
                approvedBookings: bookings.filter(b => b.status === 'approved').length,
                rejectedBookings: bookings.filter(b => b.status === 'rejected').length,
                pendingBookings: bookings.filter(b => b.status === 'pending').length,
                cancelledBookings: bookings.filter(b => b.status === 'cancelled').length
            });
        } catch (error) {
            console.error('Error fetching weekly stats:', error);
            toast.error("Gagal memuat statistik mingguan");
        } finally {
            setLoadingStats(false);
        }
    };

    const handleLogout = async () => {
        console.log('🚪 Staff logout button clicked');
        try {
            await logout();
            console.log('✅ Logout successful, navigating to home');
            navigate("/", { replace: true });
        } catch (error) {
            console.error('❌ Logout error:', error);
        }
    };

    const handleApproveBooking = async (bookingId: string) => {
        try {
            const { error } = await supabase
                .from('bookings')
                .update({ status: 'approved' })
                .eq('id', bookingId);

            if (error) throw error;

            toast.success("Booking berhasil disetujui");
            fetchAllData();
        } catch (error) {
            console.error('Error approving booking:', error);
            toast.error("Gagal menyetujui booking");
        }
    };

    const handleRejectBooking = async (bookingId: string) => {
        try {
            const { error } = await supabase
                .from('bookings')
                .update({ status: 'rejected' })
                .eq('id', bookingId);

            if (error) throw error;

            toast.success("Booking berhasil ditolak");
            fetchAllData();
        } catch (error) {
            console.error('Error rejecting booking:', error);
            toast.error("Gagal menolak booking");
        }
    };

    const handleUpdateRoomStatus = async () => {
        if (!roomStatusUpdate.roomId) {
            toast.error("Pilih ruangan terlebih dahulu");
            return;
        }

        try {
            setSubmitting(true);
            const { error } = await supabase
                .from('rooms')
                .update({ status: roomStatusUpdate.status })
                .eq('id', roomStatusUpdate.roomId);

            if (error) throw error;

            toast.success("Status ruangan berhasil diperbarui");
            setRoomStatusUpdate({ roomId: "", status: "available" });
            fetchRoomAvailability();
        } catch (error) {
            console.error('Error updating room status:', error);
            toast.error("Gagal memperbarui status ruangan");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSendNotification = async () => {
        if (!newNotification.title || !newNotification.message) {
            toast.error("Judul dan pesan notifikasi harus diisi");
            return;
        }

        try {
            setSubmitting(true);
            // Simulate sending notification
            const newNotif = {
                id: notifications.length + 1,
                title: newNotification.title,
                message: newNotification.message,
                date: new Date().toISOString().split('T')[0],
                read: false,
                type: newNotification.type
            };

            setNotifications([newNotif, ...notifications]);
            setNewNotification({ title: "", message: "", type: "info" });
            toast.success("Notifikasi berhasil dikirim");
        } catch (error) {
            console.error('Error sending notification:', error);
            toast.error("Gagal mengirim notifikasi");
        } finally {
            setSubmitting(false);
        }
    };

    const handleRespondToTicket = async (ticketId: string | number) => {
        if (!newSupportResponse.trim()) {
            toast.error("Respons tidak boleh kosong");
            return;
        }

        try {
            setSubmitting(true);
            const updatedTickets = supportTickets.map(ticket =>
                ticket.id === ticketId
                    ? { ...ticket, response: newSupportResponse, status: "resolved" }
                    : ticket
            );

            setSupportTickets(updatedTickets);
            setNewSupportResponse("");
            toast.success("Respons berhasil dikirim");
        } catch (error) {
            console.error('Error responding to ticket:', error);
            toast.error("Gagal mengirim respons");
        } finally {
            setSubmitting(false);
        }
    };

    const menuItems = [
        { id: "dashboard", label: "Dashboard", icon: Home },
        { id: "bookings", label: "Process Bookings", icon: Calendar },
        { id: "availability", label: "Room Availability", icon: MapPin },
        { id: "add-room", label: "Add Room", icon: Building },
        { id: "schedule", label: "Manage Schedule", icon: CalendarDays },
        { id: "reports", label: "Reports", icon: FileText },
        { id: "notifications", label: "Notifications", icon: Bell },
        { id: "support", label: "User Support", icon: Users },
        { id: "email-test", label: "Test Email", icon: Mail },
        { id: "settings", label: "Settings", icon: Settings },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case "dashboard":
                return (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending Bookings</CardTitle>
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{pendingBookings.length}</div>
                                    <p className="text-xs text-muted-foreground">Awaiting approval</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Available Rooms</CardTitle>
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {loadingRooms ? "-" : roomAvailability.filter(room => room.status === 'active').length}
                                    </div>
                                    <p className="text-xs text-muted-foreground">Ready for booking</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Today's Bookings</CardTitle>
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {loadingTodayBookings ? "-" : todayBookings.length}
                                    </div>
                                    <p className="text-xs text-muted-foreground">Scheduled for today</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {loadingTickets ? "-" : supportTickets.filter(ticket => ticket.status === 'open').length}
                                    </div>
                                    <p className="text-xs text-muted-foreground">Need resolution</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Weekly Stats */}
                        <Card>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <CardTitle>Weekly Statistics</CardTitle>
                                        <CardDescription>Booking statistics for this week</CardDescription>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={fetchWeeklyStats}>
                                        <RefreshCw className="h-4 w-4 mr-2" />
                                        Refresh
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {loadingStats ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">Loading statistics...</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                                            <div className="text-3xl font-bold text-blue-600">{weeklyStats.totalBookings}</div>
                                            <p className="text-sm text-blue-800">Total Bookings</p>
                                        </div>
                                        <div className="text-center p-4 bg-green-50 rounded-lg">
                                            <div className="text-3xl font-bold text-green-600">{weeklyStats.approvedBookings}</div>
                                            <p className="text-sm text-green-800">Approved</p>
                                        </div>
                                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                                            <div className="text-3xl font-bold text-yellow-600">{weeklyStats.pendingBookings}</div>
                                            <p className="text-sm text-yellow-800">Pending</p>
                                        </div>
                                        <div className="text-center p-4 bg-red-50 rounded-lg">
                                            <div className="text-3xl font-bold text-red-600">{weeklyStats.rejectedBookings}</div>
                                            <p className="text-sm text-red-800">Rejected</p>
                                        </div>
                                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                                            <div className="text-3xl font-bold text-gray-600">{weeklyStats.cancelledBookings}</div>
                                            <p className="text-sm text-gray-800">Dibatalkan</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Recent Bookings */}
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle>Recent Booking Requests</CardTitle>
                                            <CardDescription>Latest booking requests awaiting approval</CardDescription>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={fetchPendingBookings}>
                                            <RefreshCw className="h-4 w-4 mr-2" />
                                            Refresh
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {loadingBookings ? (
                                        <div className="text-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                            <p className="text-muted-foreground">Loading bookings...</p>
                                        </div>
                                    ) : pendingBookings.length > 0 ? (
                                        <div className="space-y-4">
                                            {pendingBookings.slice(0, 3).map((booking) => (
                                                <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="font-medium truncate">{booking.event_name || "No title"}</h3>
                                                        <p className="text-sm text-muted-foreground truncate">
                                                            {booking.room_name} • {booking.date || booking.booking_date} • {booking.start_time} - {booking.end_time}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground truncate">
                                                            By: {booking.user_name} • {booking.attendees || 0} attendees
                                                        </p>
                                                    </div>
                                                    <div className="flex space-x-2 ml-4">
                                                        <Button size="sm" onClick={() => handleApproveBooking(booking.id)}>
                                                            <CheckCircle className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => handleRejectBooking(booking.id)}>
                                                            <XCircle className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                            {pendingBookings.length > 3 && (
                                                <div className="text-center mt-4">
                                                    <Button variant="outline" onClick={() => setActiveTab("bookings")}>
                                                        View All ({pendingBookings.length}) Requests
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">No pending bookings at the moment</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Today's Schedule */}
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle>Today's Schedule</CardTitle>
                                            <CardDescription>Room bookings scheduled for today</CardDescription>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={fetchTodayBookings}>
                                            <RefreshCw className="h-4 w-4 mr-2" />
                                            Refresh
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {loadingTodayBookings ? (
                                        <div className="text-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                            <p className="text-muted-foreground">Loading today's schedule...</p>
                                        </div>
                                    ) : todayBookings.length > 0 ? (
                                        <div className="space-y-4">
                                            {todayBookings.map((booking) => (
                                                <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="font-medium truncate">{booking.event_name || "No title"}</h3>
                                                        <p className="text-sm text-muted-foreground truncate">
                                                            {booking.room_name} • {booking.start_time} - {booking.end_time}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground truncate">
                                                            By: {booking.user_name} • {booking.attendees || 0} attendees
                                                        </p>
                                                    </div>
                                                    <Badge className={
                                                        booking.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                                booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                    'bg-blue-100 text-blue-800'
                                                    }>
                                                        {booking.status}
                                                    </Badge>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">No bookings scheduled for today</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                );
            case "bookings":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Process Bookings</h1>
                                <p className="text-muted-foreground">Review and manage booking requests</p>
                            </div>
                            <Button variant="outline" onClick={fetchAllData}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh All
                            </Button>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Pending Bookings</CardTitle>
                                <CardDescription>Booking requests waiting for approval</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loadingBookings ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">Loading bookings...</p>
                                    </div>
                                ) : pendingBookings.length > 0 ? (
                                    <div className="space-y-4">
                                        {pendingBookings.map((booking) => (
                                            <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                <div className="flex-1">
                                                    <h3 className="font-medium">{booking.event_name || "No title"}</h3>
                                                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                                                        <div><strong>Room:</strong> {booking.room_name}</div>
                                                        <div><strong>Date:</strong> {booking.date || booking.booking_date}</div>
                                                        <div><strong>Time:</strong> {booking.start_time} - {booking.end_time}</div>
                                                        <div><strong>Attendees:</strong> {booking.attendees || 0}</div>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-2">
                                                        <strong>Purpose:</strong> {booking.event_description || "No description"}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        <strong>By:</strong> {booking.user_name} ({booking.user_email})
                                                    </p>
                                                </div>
                                                <div className="flex space-x-2 ml-4">
                                                    <Button size="sm" onClick={() => handleApproveBooking(booking.id)}>
                                                        <CheckCircle className="h-4 w-4 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => handleRejectBooking(booking.id)}>
                                                        <XCircle className="h-4 w-4 mr-1" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No pending bookings at the moment</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>All Bookings</CardTitle>
                                <CardDescription>Complete booking history</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {allBookings.length > 0 ? (
                                    <div className="space-y-4">
                                        {allBookings.map((booking) => (
                                            <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                <div className="flex-1">
                                                    <h3 className="font-medium">{booking.event_name || "No title"}</h3>
                                                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                                                        <div><strong>Room:</strong> {booking.room_name}</div>
                                                        <div><strong>Date:</strong> {booking.date || booking.booking_date}</div>
                                                        <div><strong>Time:</strong> {booking.start_time} - {booking.end_time}</div>
                                                        <div><strong>Status:</strong>
                                                            <Badge className={
                                                                booking.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                                        booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                            'bg-blue-100 text-blue-800'
                                                            }>
                                                                {booking.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-2">
                                                        <strong>By:</strong> {booking.user_name} ({booking.user_email})
                                                    </p>
                                                </div>
                                                {booking.status === 'pending' && (
                                                    <div className="flex space-x-2 ml-4">
                                                        <Button size="sm" onClick={() => handleApproveBooking(booking.id)}>
                                                            <CheckCircle className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => handleRejectBooking(booking.id)}>
                                                            <XCircle className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No bookings found</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                );
            case "availability":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Room Availability</h1>
                                <p className="text-muted-foreground">Check and update room availability</p>
                            </div>
                            <Button variant="outline" onClick={fetchRoomAvailability}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh
                            </Button>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Update Room Status</CardTitle>
                                <CardDescription>Change the status of any room</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="room-select">Select Room</Label>
                                        <Select value={roomStatusUpdate.roomId} onValueChange={(value) => setRoomStatusUpdate({ ...roomStatusUpdate, roomId: value })}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Choose a room" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {roomAvailability.map((room) => (
                                                    <SelectItem key={room.id} value={room.id}>
                                                        {room.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label htmlFor="status-select">New Status</Label>
                                        <Select value={roomStatusUpdate.status} onValueChange={(value) => setRoomStatusUpdate({ ...roomStatusUpdate, status: value })}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                                <SelectItem value="maintenance">Maintenance</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex items-end">
                                        <Button onClick={handleUpdateRoomStatus} disabled={submitting}>
                                            Update Status
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>All Rooms</CardTitle>
                                <CardDescription>Current status of all rooms</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loadingRooms ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">Loading room data...</p>
                                    </div>
                                ) : roomAvailability.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {roomAvailability.map((room) => (
                                            <Card key={room.id} className="overflow-hidden">
                                                <CardHeader className="pb-3">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <CardTitle className="text-lg">{room.name}</CardTitle>
                                                            <CardDescription>Lt. {room.floor}</CardDescription>
                                                        </div>
                                                        <Badge className={
                                                            room.status === 'active' ? 'bg-green-100 text-green-800' :
                                                                room.status === 'inactive'? 'bg-gray-100 text-gray-800' :
                                                                    room.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                                                                        'bg-blue-100 text-blue-800'
                                                        }>
                                                            {room.status}
                                                        </Badge>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="pt-0">
                                                    <div className="flex justify-between items-center text-sm">
                                                        <span className="text-muted-foreground">Capacity:</span>
                                                        <span>{room.capacity} people</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-sm mt-1">
                                                        <span className="text-muted-foreground">Type:</span>
                                                        <span>{room.type}</span>
                                                    </div>
                                                    <div className="mt-4">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="w-full"
                                                            onClick={() => setRoomStatusUpdate({
                                                                roomId: room.id,
                                                                status: room.status === 'active' ? 'maintenance' : 'active'
                                                            })}
                                                        >
                                                            Toggle Status
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No rooms found</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                );
            case "schedule":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Manage Schedule</h1>
                                <p className="text-muted-foreground">Update room schedules and bookings</p>
                            </div>
                            <Button variant="outline" onClick={fetchTodayBookings}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh
                            </Button>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Today's Schedule</CardTitle>
                                <CardDescription>Room bookings scheduled for today</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loadingTodayBookings ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">Loading schedule...</p>
                                    </div>
                                ) : todayBookings.length > 0 ? (
                                    <div className="space-y-4">
                                        {todayBookings.map((booking) => (
                                            <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                <div className="flex-1">
                                                    <h3 className="font-medium">{booking.event_name || "No title"}</h3>
                                                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                                                        <div><strong>Room:</strong> {booking.room_name}</div>
                                                        <div><strong>Time:</strong> {booking.start_time} - {booking.end_time}</div>
                                                        <div><strong>Attendees:</strong> {booking.attendees || 0}</div>
                                                        <div><strong>Status:</strong>
                                                            <Badge className={
                                                                booking.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                                        booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                            'bg-blue-100 text-blue-800'
                                                            }>
                                                                {booking.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-2">
                                                        <strong>By:</strong> {booking.user_name} ({booking.user_email})
                                                    </p>
                                                </div>
                                                {booking.status === 'pending' && (
                                                    <div className="flex space-x-2 ml-4">
                                                        <Button size="sm" onClick={() => handleApproveBooking(booking.id)}>
                                                            <CheckCircle className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => handleRejectBooking(booking.id)}>
                                                            <XCircle className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No bookings scheduled for today</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Calendar View</CardTitle>
                                <CardDescription>Interactive calendar for managing bookings</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8">
                                    <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">Calendar view will be implemented here</p>
                                    <Button className="mt-4">View Full Calendar</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            case "reports":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Reports</h1>
                                <p className="text-muted-foreground">View and generate booking reports</p>
                            </div>
                            <Button variant="outline" onClick={fetchWeeklyStats}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh Stats
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Daily Report</CardTitle>
                                    <CardDescription>Bookings for today</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-center py-4">
                                        <div className="text-3xl font-bold">{todayBookings.length}</div>
                                        <p className="text-sm text-muted-foreground">Total bookings today</p>
                                    </div>
                                    <Button className="w-full mt-4">Generate Report</Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Weekly Report</CardTitle>
                                    <CardDescription>This week's booking statistics</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {loadingStats ? (
                                        <div className="text-center py-4">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                                            <p className="text-sm text-muted-foreground">Loading...</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span>Total:</span>
                                                <span className="font-medium">{weeklyStats.totalBookings}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Approved:</span>
                                                <span className="font-medium text-green-600">{weeklyStats.approvedBookings}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Pending:</span>
                                                <span className="font-medium text-yellow-600">{weeklyStats.pendingBookings}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Rejected:</span>
                                                <span className="font-medium text-red-600">{weeklyStats.rejectedBookings}</span>
                                            </div>
                                        </div>
                                    )}
                                    <Button className="w-full mt-4">Generate Report</Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Custom Report</CardTitle>
                                    <CardDescription>Generate custom date range reports</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <Label>Date Range</Label>
                                            <div className="grid grid-cols-2 gap-2 mt-1">
                                                <Input type="date" placeholder="Start date" />
                                                <Input type="date" placeholder="End date" />
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Report Type</Label>
                                            <Select>
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="summary">Summary</SelectItem>
                                                    <SelectItem value="detailed">Detailed</SelectItem>
                                                    <SelectItem value="analytics">Analytics</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button className="w-full">Generate Custom Report</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Reports</CardTitle>
                                <CardDescription>Previously generated reports</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8">
                                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No reports generated yet</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            case "notifications":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Notifications</h1>
                                <p className="text-muted-foreground">Send notifications to users</p>
                            </div>
                            <Button variant="outline" onClick={fetchNotifications}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Send New Notification</CardTitle>
                                    <CardDescription>Create and send notifications to users</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="notif-title">Title</Label>
                                            <Input
                                                id="notif-title"
                                                value={newNotification.title}
                                                onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                                                placeholder="Notification title"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="notif-message">Message</Label>
                                            <Textarea
                                                id="notif-message"
                                                value={newNotification.message}
                                                onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
                                                placeholder="Notification message"
                                                rows={3}
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="notif-type">Type</Label>
                                            <Select value={newNotification.type} onValueChange={(value) => setNewNotification({ ...newNotification, type: value })}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="info">Information</SelectItem>
                                                    <SelectItem value="warning">Warning</SelectItem>
                                                    <SelectItem value="success">Success</SelectItem>
                                                    <SelectItem value="error">Error</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button
                                            onClick={handleSendNotification}
                                            disabled={submitting}
                                            className="w-full"
                                        >
                                            <Send className="h-4 w-4 mr-2" />
                                            Send Notification
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Notifications</CardTitle>
                                    <CardDescription>View recently sent notifications</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {loadingNotifications ? (
                                        <div className="text-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                            <p className="text-muted-foreground">Loading notifications...</p>
                                        </div>
                                    ) : notifications.length > 0 ? (
                                        <div className="space-y-4">
                                            {notifications.map((notification) => (
                                                <div key={notification.id} className="p-4 border rounded-lg">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h3 className="font-medium">{notification.title}</h3>
                                                            <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs text-muted-foreground">{notification.date}</p>
                                                            {!notification.read && (
                                                                <Badge className="mt-1">New</Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">No notifications found</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                );
            case "support":
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">User Support</h1>
                                <p className="text-muted-foreground">Handle user inquiries and support requests</p>
                            </div>
                            <Button variant="outline" onClick={fetchSupportTickets}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Support Tickets</CardTitle>
                                    <CardDescription>View and respond to user support tickets</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {loadingTickets ? (
                                        <div className="text-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                            <p className="text-muted-foreground">Loading tickets...</p>
                                        </div>
                                    ) : supportTickets.length > 0 ? (
                                        <div className="space-y-4">
                                            {supportTickets.map((ticket) => (
                                                <div key={ticket.id} className="p-4 border rounded-lg">
                                                    <div className="flex justify-between items-start">
                                                        <div className="flex-1">
                                                            <h3 className="font-medium">{ticket.issue}</h3>
                                                            <p className="text-sm text-muted-foreground mt-1">
                                                                By: {ticket.user} • {ticket.date}
                                                            </p>
                                                            {ticket.response && (
                                                                <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                                                                    <strong>Response:</strong> {ticket.response}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="ml-4">
                                                            <Badge className={
                                                                ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                                                                    ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                                                        'bg-yellow-100 text-yellow-800'
                                                            }>
                                                                {ticket.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    {ticket.status === 'open' && (
                                                        <div className="mt-4 pt-4 border-t">
                                                            <div className="space-y-2">
                                                                <Label htmlFor={`response-${ticket.id}`}>Response</Label>
                                                                <Textarea
                                                                    id={`response-${ticket.id}`}
                                                                    value={newSupportResponse}
                                                                    onChange={(e) => setNewSupportResponse(e.target.value)}
                                                                    placeholder="Type your response..."
                                                                    rows={2}
                                                                />
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => handleRespondToTicket(ticket.id)}
                                                                    disabled={submitting}
                                                                >
                                                                    <Send className="h-4 w-4 mr-1" />
                                                                    Send Response
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">No support tickets found</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Quick Actions</CardTitle>
                                    <CardDescription>Common support tasks</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <Button variant="outline" className="w-full justify-start">
                                            <MessageSquare className="h-4 w-4 mr-2" />
                                            Create New Ticket
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start">
                                            <Eye className="h-4 w-4 mr-2" />
                                            View Resolved Tickets
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start">
                                            <Filter className="h-4 w-4 mr-2" />
                                            Filter by Category
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start">
                                            <FileText className="h-4 w-4 mr-2" />
                                            Export Tickets
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                );
            case "add-room":
                return (
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold">Manajemen Ruangan</h1>
                            <p className="text-muted-foreground">Tambah dan kelola ruangan di sistem</p>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building className="h-5 w-5" />
                                    Room Management
                                </CardTitle>
                                <CardDescription>
                                    Access the full room management page for adding and managing rooms
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center py-8">
                                    <Building className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-lg font-medium mb-2">Room Management Tools</p>
                                    <p className="text-muted-foreground mb-6">
                                        Add, edit, delete, and manage all rooms in the system
                                    </p>
                                    <Button 
                                        onClick={() => navigate('/staff/add-room')}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        Go to Room Management
                                    </Button>
                                </div>
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-2">Features:</h4>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        <li>✓ Add new rooms with complete details</li>
                                        <li>✓ Edit existing room information</li>
                                        <li>✓ Delete rooms from the system</li>
                                        <li>✓ View room statistics and capacity</li>
                                        <li>✓ Manage room facilities and amenities</li>
                                        <li>✓ Set room status (Active, Inactive, Maintenance)</li>
                                        <li>✓ Search and filter rooms</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            case "email-test":
                return (
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold">Test Email Notification</h1>
                            <p className="text-muted-foreground">Test email notifications before sending to users</p>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mail className="h-5 w-5" />
                                    Email Test Page
                                </CardTitle>
                                <CardDescription>
                                    For full email testing features, please visit the dedicated page
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center py-8">
                                    <Mail className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-lg font-medium mb-2">Email Testing Tools</p>
                                    <p className="text-muted-foreground mb-6">
                                        Test approval and rejection emails before processing real bookings
                                    </p>
                                    <Button 
                                        onClick={() => navigate('/staff/email-test')}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        Go to Email Test Page
                                    </Button>
                                </div>
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-2">Features:</h4>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        <li>✓ Test approval emails</li>
                                        <li>✓ Test rejection emails with custom reasons</li>
                                        <li>✓ Preview email templates</li>
                                        <li>✓ Check EmailJS configuration status</li>
                                        <li>✓ Send test emails to any address</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            case "settings":
                return (
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold">Settings</h1>
                            <p className="text-muted-foreground">Manage your account settings</p>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Account Settings</CardTitle>
                                <CardDescription>Update your account information</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8">
                                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">Account settings form will appear here</p>
                                    <Button className="mt-4">Update Settings</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <div className={`hidden lg:flex lg:flex-shrink-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
                <div className="flex flex-col w-64 bg-white border-r border-gray-200">
                    <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
                        <div className="flex items-center">
                            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-md">
                                <Calendar className="h-6 w-6" />
                            </div>
                            <span className="ml-3 text-xl font-bold text-gray-800">Staff Portal</span>
                        </div>
                    </div>

                    <div className="flex flex-col flex-1 overflow-hidden">
                        <div className="flex-1 overflow-y-auto py-5">
                            <nav className="mt-5 px-2 space-y-1">
                                {menuItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={cn(
                                            "group flex items-center px-4 py-3 text-sm font-medium rounded-md w-full text-left transition-all duration-200",
                                            activeTab === item.id
                                                ? "bg-blue-100 text-blue-800 shadow-sm"
                                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                        )}
                                    >
                                        <item.icon className={cn(
                                            "mr-3 h-5 w-5",
                                            activeTab === item.id ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                                        )} />
                                        <div className="flex items-center justify-between w-full">
                                            <span>{item.label}</span>
                                            {/* Add badge for pending bookings */}
                                            {item.id === "bookings" && pendingBookings.length > 0 && (
                                                <Badge className="ml-2 bg-red-500 text-white">
                                                    {pendingBookings.length}
                                                </Badge>
                                            )}
                                            {/* Add badge for notifications */}
                                            {item.id === "notifications" && notifications.filter(n => !n.read).length > 0 && (
                                                <Badge className="ml-2 bg-yellow-500 text-white">
                                                    {notifications.filter(n => !n.read).length}
                                                </Badge>
                                            )}
                                            {/* Add badge for support tickets */}
                                            {item.id === "support" && supportTickets.filter(t => t.status === 'open').length > 0 && (
                                                <Badge className="ml-2 bg-orange-500 text-white">
                                                    {supportTickets.filter(t => t.status === 'open').length}
                                                </Badge>
                                            )}
                                        </div>
                                        {activeTab === item.id && (
                                            <div className="ml-auto w-2 h-2 rounded-full bg-blue-600"></div>
                                        )}
                                    </button>
                                ))}
                            </nav>
                        </div>
                        <div className="px-2 py-4 border-t border-gray-200">
                            <div className="px-4 mb-4">
                                <button
                                    className="w-full flex items-center justify-start px-4 py-3 text-sm font-medium text-blue-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-md transition-colors shadow-sm"
                                    onClick={handleLogout}
                                >
                                    <LogOut className="mr-3 h-5 w-5" />
                                    Logout
                                </button>
                            </div>
                            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-lg">
                                <Avatar className="border-2 border-gray-200">
                                    <AvatarFallback className="bg-blue-100 text-blue-800">{user?.name?.charAt(0) || user?.email?.charAt(0) || 'S'}</AvatarFallback>
                                </Avatar>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                                    <p className="text-xs text-gray-600">{user?.email}</p>
                                    <Badge className="mt-1 bg-blue-100 text-blue-800 text-xs">Staff</Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile sidebar */}
            <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
                <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
                    <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
                        <div className="flex items-center">
                            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-md">
                                <Calendar className="h-6 w-6" />
                            </div>
                            <span className="ml-3 text-xl font-bold text-gray-800">Staff Portal</span>
                        </div>
                        <Button
                            variant="ghost"
                            className="text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                        <nav className="mt-5 flex-1 px-2 space-y-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={cn(
                                        "group flex items-center px-4 py-3 text-sm font-medium rounded-md w-full text-left transition-all duration-200",
                                        activeTab === item.id
                                            ? "bg-blue-100 text-blue-800 shadow-sm"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                    )}
                                >
                                    <item.icon className={cn(
                                        "mr-3 h-5 w-5",
                                        activeTab === item.id ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                                    )} />
                                    <div className="flex items-center justify-between w-full">
                                        <span>{item.label}</span>
                                        {/* Add badge for pending bookings */}
                                        {item.id === "bookings" && pendingBookings.length > 0 && (
                                            <Badge className="ml-2 bg-red-500 text-white">
                                                {pendingBookings.length}
                                            </Badge>
                                        )}
                                        {/* Add badge for notifications */}
                                        {item.id === "notifications" && notifications.filter(n => !n.read).length > 0 && (
                                            <Badge className="ml-2 bg-yellow-500 text-white">
                                                {notifications.filter(n => !n.read).length}
                                            </Badge>
                                        )}
                                        {/* Add badge for support tickets */}
                                        {item.id === "support" && supportTickets.filter(t => t.status === 'open').length > 0 && (
                                            <Badge className="ml-2 bg-orange-500 text-white">
                                                {supportTickets.filter(t => t.status === 'open').length}
                                            </Badge>
                                        )}
                                    </div>
                                    {activeTab === item.id && (
                                        <div className="ml-auto w-2 h-2 rounded-full bg-blue-600"></div>
                                    )}
                                </button>
                            ))}
                        </nav>

                        <div className="px-2 py-4 border-t border-gray-200">
                            <div className="px-4 mb-4">
                                <button
                                    className="w-full flex items-center justify-start px-4 py-3 text-sm font-medium text-blue-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-md transition-colors shadow-sm"
                                    onClick={handleLogout}
                                >
                                    <LogOut className="mr-3 h-5 w-5" />
                                    Logout
                                </button>
                            </div>
                            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-lg">
                                <Avatar className="border-2 border-gray-200">
                                    <AvatarFallback className="bg-blue-100 text-blue-800">{user?.name?.charAt(0) || user?.email?.charAt(0) || 'S'}</AvatarFallback>
                                </Avatar>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                                    <p className="text-xs text-gray-600">{user?.email}</p>
                                    <Badge className="mt-1 bg-blue-100 text-blue-800 text-xs">Staff</Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="flex flex-col flex-1 overflow-hidden">
                {/* Top bar for mobile */}
                <div className="lg:hidden bg-white shadow-sm z-10">
                    <div className="flex items-center justify-between h-16 px-4">
                        <Button
                            variant="ghost"
                            className="text-gray-500 hover:text-gray-700"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-6 w-6" />
                        </Button>
                        <div className="text-lg font-semibold">Staff Dashboard</div>
                        <div></div> {/* Empty div for spacing */}
                    </div>
                </div>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default StaffDashboard;