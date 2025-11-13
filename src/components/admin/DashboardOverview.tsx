import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Users,
    Building2,
    FileText,
    Settings,
    Activity,
    Download,
    AlertCircle,
    CheckCircle,
    XCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

const DashboardOverview = () => {
    const navigate = useNavigate();
    const [liveStats, setLiveStats] = useState({
        totalUsers: 0,
        totalRooms: 0,
        totalBookings: 0,
        pendingBookings: 0,
        cancelledBookings: 0,
        activeUsers: 0,
        availableRooms: 0
    });

    const [pendingBookings, setPendingBookings] = useState<any[]>([]);
    const [recentActivities, setRecentActivities] = useState<any[]>([]);
    const [activityFilter, setActivityFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("newest");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('📊 DashboardOverview mounted');
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        console.log('🔄 Fetching dashboard data...');
        setLoading(true);
        
        try {
            console.time('⏱️ Dashboard data fetch');

            // Add timeout to queries
            const queryWithTimeout = async (queryPromise: Promise<any>, timeoutMs = 3000) => {
                const timeout = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Query timeout')), timeoutMs)
                );
                return Promise.race([queryPromise, timeout]);
            };

            // Fetch users count with timeout
            let usersCount = 0;
            try {
                const result: any = await queryWithTimeout(
                    supabase.from('users').select('id', { count: 'exact', head: true })
                );
                usersCount = result.count || 0;
                console.log('✅ Users count:', usersCount);
            } catch (err) {
                console.error('❌ Users query failed:', err);
            }

            // Try to fetch other tables with timeout
            let roomsCount = 0;
            try {
                const result: any = await queryWithTimeout(
                    supabase.from('rooms').select('id', { count: 'exact', head: true })
                );
                roomsCount = result.count || 0;
                console.log('✅ Rooms count:', roomsCount);
            } catch (err) {
                console.warn('⚠️ Rooms query failed:', err);
            }

            let bookingsCount = 0;
            try {
                const result: any = await queryWithTimeout(
                    supabase.from('bookings').select('id', { count: 'exact', head: true })
                );
                bookingsCount = result.count || 0;
                console.log('✅ Bookings count:', bookingsCount);
            } catch (err) {
                console.warn('⚠️ Bookings query failed:', err);
            }

            console.timeEnd('⏱️ Dashboard data fetch');

            // Update state
            setLiveStats({
                totalUsers: usersCount,
                totalRooms: roomsCount,
                totalBookings: bookingsCount,
                pendingBookings: 0,
                cancelledBookings: 0,
                activeUsers: usersCount,
                availableRooms: roomsCount
            });

            setPendingBookings([]);

            setRecentActivities([
                { id: 1, action: "Dashboard loaded", user: "Admin", time: "Just now", type: "system" },
            ]);

            console.log('✅ Dashboard data loaded successfully');

        } catch (error) {
            console.error('❌ Fatal error:', error);
        } finally {
            console.log('🏁 Setting loading to false');
            setLoading(false);
        }
    };

    const handleApprove = (id: number) => {
        setPendingBookings(prev => prev.filter(booking => booking.id !== id));
        setLiveStats(prev => ({
            ...prev,
            pendingBookings: prev.pendingBookings - 1,
            totalBookings: prev.totalBookings + 1
        }));

        // Tambah aktivitas baru
        setRecentActivities(prev => [
            {
                id: Date.now(),
                action: "Booking approved",
                user: "Admin",
                time: "Just now",
                type: "booking"
            },
            ...prev
        ]);
    };

    const handleReject = (id: number) => {
        setPendingBookings(prev => prev.filter(booking => booking.id !== id));
        setLiveStats(prev => ({
            ...prev,
            pendingBookings: prev.pendingBookings - 1
        }));

        // Tambah aktivitas baru
        setRecentActivities(prev => [
            {
                id: Date.now(),
                action: "Booking rejected",
                user: "Admin",
                time: "Just now",
                type: "booking"
            },
            ...prev
        ]);
    };

    const handleExport = (format: string) => {
        alert(`Exporting data as ${format.toUpperCase()}`);
        // Implementasi export sebenarnya akan di sini
    };

    const quickActions = [
        { id: 1, title: "Manage Users", icon: Users, path: "/admin/users", description: "View and manage user accounts" },
        { id: 2, title: "Manage Rooms", icon: Building2, path: "/admin/rooms", description: "View and manage room listings" },
        { id: 3, title: "Generate Report", icon: FileText, path: "/admin/reports", description: "Create and export reports" },
        { id: 4, title: "System Settings", icon: Settings, path: "/admin/settings", description: "Configure system preferences" }
    ];

    const handleQuickActionClick = (path: string) => {
        navigate(path);
    };

    // Filter dan sort aktivitas
    const filteredActivities = recentActivities
        .filter(activity => activityFilter === "all" || activity.type === activityFilter)
        .sort((a, b) => {
            if (sortOrder === "newest") {
                return b.id - a.id;
            } else {
                return a.id - b.id;
            }
        });

    return (
        <div className="space-y-6">
            {/* Header dengan tombol export */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <div className="flex space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExport("pdf")}
                        disabled={loading}
                    >
                        <Download className="h-4 w-4 mr-1" />
                        PDF
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExport("csv")}
                        disabled={loading}
                    >
                        <Download className="h-4 w-4 mr-1" />
                        CSV
                    </Button>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                        <p className="text-sm text-muted-foreground">Loading dashboard data...</p>
                    </div>
                </div>
            )}

            {/* Notifikasi jika ada pending bookings */}
            {!loading && liveStats.pendingBookings > 10 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <AlertCircle className="h-5 w-5 text-yellow-400" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                                <span className="font-medium">Attention needed!</span> You have {liveStats.pendingBookings} pending bookings requiring approval.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Statistics Cards */}
            {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-2xl font-bold">Loading...</div>
                        ) : (
                            <>
                                <div className="text-2xl font-bold">{liveStats.totalUsers}</div>
                                <p className="text-xs text-muted-foreground">
                                    {liveStats.activeUsers} active users
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-2xl font-bold">Loading...</div>
                        ) : (
                            <>
                                <div className="text-2xl font-bold">{liveStats.totalRooms}</div>
                                <p className="text-xs text-muted-foreground">
                                    {liveStats.availableRooms} available
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-2xl font-bold">Loading...</div>
                        ) : (
                            <>
                                <div className="text-2xl font-bold">{liveStats.totalBookings}</div>
                                <p className="text-xs text-muted-foreground">
                                    {liveStats.pendingBookings} pending approval
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Cancelled Bookings</CardTitle>
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-2xl font-bold">Loading...</div>
                        ) : (
                            <>
                                <div className="text-2xl font-bold">{liveStats.cancelledBookings}</div>
                                <p className="text-xs text-muted-foreground">
                                    Cancelled by users
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
            )}

            {/* Grafik Tren Booking Mingguan */}
            {!loading && (
            <Card>
                <CardHeader>
                    <CardTitle>Weekly Booking Trend</CardTitle>
                    <CardDescription>Booking activity over the past 7 days</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-end h-32 gap-2 mt-4">
                        {[
                            { day: "Mon", bookings: 12 },
                            { day: "Tue", bookings: 19 },
                            { day: "Wed", bookings: 3 },
                            { day: "Thu", bookings: 5 },
                            { day: "Fri", bookings: 2 },
                            { day: "Sat", bookings: 3 },
                            { day: "Sun", bookings: 9 }
                        ].map((item, index) => (
                            <div key={index} className="flex flex-col items-center flex-1">
                                <div
                                    className="w-full bg-blue-500 rounded-t-md"
                                    style={{ height: `${item.bookings * 5}px` }}
                                ></div>
                                <span className="text-xs mt-1">{item.day}</span>
                                <span className="text-xs font-medium">{item.bookings}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            )}

            {/* Quick Actions */}
            {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map((action) => (
                    <Card
                        key={action.id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleQuickActionClick(action.path)}
                    >
                        <CardContent className="p-4 flex items-center space-x-4">
                            <div className="bg-blue-100 p-2 rounded-lg">
                                <action.icon className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="font-medium">{action.title}</h3>
                                <p className="text-sm text-muted-foreground">{action.description}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
            )}

            {/* Pending Bookings Table */}
            {!loading && (
            <Card>
                <CardHeader>
                    <CardTitle>Pending Approvals</CardTitle>
                    <CardDescription>Bookings waiting for your approval</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left p-2">User</th>
                                    <th className="text-left p-2">Room</th>
                                    <th className="text-left p-2">Date & Time</th>
                                    <th className="text-left p-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="p-2 text-center">Loading pending bookings...</td>
                                    </tr>
                                ) : pendingBookings.length > 0 ? (
                                    pendingBookings.map((booking) => (
                                        <tr key={booking.id} className="border-b">
                                            <td className="p-2">{booking.user}</td>
                                            <td className="p-2">{booking.room}</td>
                                            <td className="p-2">{booking.date} at {booking.time}</td>
                                            <td className="p-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="mr-2 text-green-600"
                                                    onClick={() => handleApprove(booking.id)}
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="text-red-600"
                                                    onClick={() => handleReject(booking.id)}
                                                >
                                                    <XCircle className="h-4 w-4 mr-1" />
                                                    Reject
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="p-2 text-center">No pending bookings</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
            )}

            {/* Recent Activities */}
            {!loading && (
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Recent Activities</CardTitle>
                            <CardDescription>Latest system activities and user actions</CardDescription>
                        </div>
                        <div className="flex space-x-2">
                            <select
                                className="text-sm border rounded p-1"
                                value={activityFilter}
                                onChange={(e) => setActivityFilter(e.target.value)}
                            >
                                <option value="all">All Activities</option>
                                <option value="user">User Activities</option>
                                <option value="booking">Booking Activities</option>
                                <option value="system">System Changes</option>
                            </select>
                            <select
                                className="text-sm border rounded p-1"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {filteredActivities.map((activity) => (
                            <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <Activity className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">{activity.action}</p>
                                        <p className="text-xs text-muted-foreground">by {activity.user}</p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                    {activity.time}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            )}

            {/* User Activity Heatmap */}
            {!loading && (
            <Card>
                <CardHeader>
                    <CardTitle>User Activity Heatmap</CardTitle>
                    <CardDescription>Activity distribution by day and time</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-gray-500">12 AM</span>
                            <div className="flex gap-0">
                                {Array.from({ length: 24 }).map((_, hour) => (
                                    <span key={hour} className="text-xs text-gray-500 w-4 text-center">
                                        {hour % 4 === 0 ? hour : ''}
                                    </span>
                                ))}
                            </div>
                            <span className="text-xs text-gray-500">11 PM</span>
                        </div>

                        <div className="space-y-1">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dayIndex) => (
                                <div key={day} className="flex items-center">
                                    <span className="text-xs text-gray-500 w-8">{day}</span>
                                    <div className="flex gap-0.5">
                                        {Array.from({ length: 24 }).map((_, hourIndex) => {
                                            // Generate more realistic data based on typical activity patterns
                                            let intensity;
                                            if (dayIndex >= 5) { // Weekend
                                                intensity = hourIndex >= 9 && hourIndex <= 22 ?
                                                    Math.floor(Math.random() * 3) + 1 : 0;
                                            } else { // Weekday
                                                intensity = (hourIndex >= 8 && hourIndex <= 18) ||
                                                    (hourIndex >= 20 && hourIndex <= 23) ?
                                                    Math.floor(Math.random() * 4) + 1 :
                                                    Math.floor(Math.random() * 2);
                                            }

                                            const colorClass = intensity === 0 ? 'bg-gray-100' :
                                                intensity === 1 ? 'bg-blue-200' :
                                                    intensity === 2 ? 'bg-blue-400' :
                                                        intensity === 3 ? 'bg-blue-600' : 'bg-blue-800';

                                            return (
                                                <div
                                                    key={hourIndex}
                                                    className={`h-4 w-4 rounded-sm ${colorClass} hover:opacity-75 transition-opacity cursor-pointer`}
                                                    title={`${day} ${hourIndex}:00 - ${hourIndex}:59\nIntensity: ${intensity}`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <div className="text-sm text-gray-600">
                            <span className="font-medium">Activity Level:</span> Low to High
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                                <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                                <span className="text-xs">0</span>
                            </div>
                            <div className="flex items-center space-x-1">
                                <div className="w-3 h-3 bg-blue-200 rounded-sm"></div>
                                <span className="text-xs">1</span>
                            </div>
                            <div className="flex items-center space-x-1">
                                <div className="w-3 h-3 bg-blue-400 rounded-sm"></div>
                                <span className="text-xs">2</span>
                            </div>
                            <div className="flex items-center space-x-1">
                                <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
                                <span className="text-xs">3</span>
                            </div>
                            <div className="flex items-center space-x-1">
                                <div className="w-3 h-3 bg-blue-800 rounded-sm"></div>
                                <span className="text-xs">4</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            )}
        </div>
    );
};

export { DashboardOverview };