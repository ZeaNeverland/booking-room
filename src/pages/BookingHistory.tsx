import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Calendar, Clock, MapPin, User, Search, Filter, XCircle } from 'lucide-react';

// Type definitions
interface Booking {
    id: string;
    user_name: string;
    user_email: string;
    user_phone: string;
    organization?: string;
    room_name: string;
    event_name: string;
    event_description?: string;
    attendees: number;
    booking_date: string;
    start_time: string;
    end_time: string;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    created_at: string;
    updated_at?: string;
}

const BookingHistory: React.FC = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const { toast } = useToast();

    // Fetch bookings from database
    useEffect(() => {
        fetchBookings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Apply filters when search or status changes
    useEffect(() => {
        applyFilters();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bookings, searchQuery, statusFilter]);

    const fetchBookings = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching bookings:', error);
                throw error;
            }

            console.log('Fetched bookings:', data);
            setBookings(data || []);

        } catch (error) {
            console.error('Error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            toast({
                title: "Error",
                description: `Gagal memuat data peminjaman: ${errorMessage}`,
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...bookings];

        // Filter by status
        if (statusFilter !== 'all') {
            filtered = filtered.filter(booking => booking.status === statusFilter);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(booking =>
                booking.user_name.toLowerCase().includes(query) ||
                booking.user_email.toLowerCase().includes(query) ||
                booking.room_name.toLowerCase().includes(query) ||
                booking.event_name.toLowerCase().includes(query)
            );
        }

        setFilteredBookings(filtered);
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { label: 'Menunggu', variant: 'default' as const, className: 'bg-yellow-500' },
            approved: { label: 'Disetujui', variant: 'default' as const, className: 'bg-green-500' },
            rejected: { label: 'Ditolak', variant: 'destructive' as const, className: '' },
            cancelled: { label: 'Dibatalkan', variant: 'secondary' as const, className: '' }
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
        
        return (
            <Badge variant={config.variant} className={config.className}>
                {config.label}
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatTime = (timeString: string) => {
        return timeString.substring(0, 5); // HH:MM
    };

    const handleCancelBooking = (bookingId: string) => {
        setCancellingBookingId(bookingId);
        setShowCancelDialog(true);
    };

    const confirmCancelBooking = async () => {
        if (!cancellingBookingId) return;

        try {
            const { error } = await supabase
                .from('bookings')
                .update({ 
                    status: 'cancelled',
                    updated_at: new Date().toISOString()
                })
                .eq('id', cancellingBookingId);

            if (error) throw error;

            toast({
                title: "Berhasil",
                description: "Peminjaman berhasil dibatalkan",
            });

            // Refresh bookings
            fetchBookings();
        } catch (error) {
            console.error('Error cancelling booking:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            toast({
                title: "Error",
                description: `Gagal membatalkan peminjaman: ${errorMessage}`,
                variant: "destructive"
            });
        } finally {
            setShowCancelDialog(false);
            setCancellingBookingId(null);
        }
    };

    const canCancelBooking = (booking: Booking) => {
        // Hanya bisa dibatalkan jika user sudah login
        if (!user) {
            return false;
        }
        
        if (!user.email) {
            return false;
        }
        
        // Hanya bisa dibatalkan jika status pending atau approved
        if (booking.status !== 'pending' && booking.status !== 'approved') {
            return false;
        }
        
        // Cek apakah booking ini milik user yang sedang login
        // Normalize emails for comparison
        const userEmail = user.email.toLowerCase().trim();
        const bookingEmail = booking.user_email.toLowerCase().trim();
        
        if (bookingEmail !== userEmail) {
            return false;
        }
        
        // Cek apakah tanggal booking sudah lewat
        const bookingDate = new Date(booking.booking_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        bookingDate.setHours(0, 0, 0, 0);
        
        if (bookingDate < today) {
            return false;
        }
        
        return true;
    };

    return (
        <div className="container py-8">
            <div className="max-w-7xl mx-auto">
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-2xl text-primary">Riwayat Peminjaman Ruangan</CardTitle>
                        <CardDescription>
                            Daftar semua peminjaman ruangan yang telah dilakukan
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Filters */}
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Cari nama, email, ruangan, atau acara..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <div className="w-full md:w-48">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="pending">Menunggu</SelectItem>
                                        <SelectItem value="approved">Disetujui</SelectItem>
                                        <SelectItem value="rejected">Ditolak</SelectItem>
                                        <SelectItem value="cancelled">Dibatalkan</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={fetchBookings} variant="outline">
                                Refresh
                            </Button>
                        </div>

                        {/* Summary Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="text-2xl font-bold text-center">{bookings.length}</div>
                                    <p className="text-xs text-center text-gray-500">Total Peminjaman</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="text-2xl font-bold text-center text-yellow-600">
                                        {bookings.filter(b => b.status === 'pending').length}
                                    </div>
                                    <p className="text-xs text-center text-gray-500">Menunggu</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="text-2xl font-bold text-center text-green-600">
                                        {bookings.filter(b => b.status === 'approved').length}
                                    </div>
                                    <p className="text-xs text-center text-gray-500">Disetujui</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="text-2xl font-bold text-center text-red-600">
                                        {bookings.filter(b => b.status === 'rejected').length}
                                    </div>
                                    <p className="text-xs text-center text-gray-500">Ditolak</p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="text-2xl font-bold text-center text-gray-600">
                                        {bookings.filter(b => b.status === 'cancelled').length}
                                    </div>
                                    <p className="text-xs text-center text-gray-500">Dibatalkan</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Loading State */}
                        {loading && (
                            <div className="text-center py-8">
                                <p className="text-gray-500">Memuat data...</p>
                            </div>
                        )}

                        {/* Empty State */}
                        {!loading && filteredBookings.length === 0 && (
                            <div className="text-center py-8">
                                <p className="text-gray-500">
                                    {searchQuery || statusFilter !== 'all' 
                                        ? 'Tidak ada data yang sesuai dengan filter'
                                        : 'Belum ada riwayat peminjaman'}
                                </p>
                            </div>
                        )}

                        {/* Bookings Table */}
                        {!loading && filteredBookings.length > 0 && (
                            <div className="border rounded-lg overflow-hidden">
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Tanggal Booking</TableHead>
                                                <TableHead>Peminjam</TableHead>
                                                <TableHead>Ruangan</TableHead>
                                                <TableHead>Acara</TableHead>
                                                <TableHead>Waktu</TableHead>
                                                <TableHead>Peserta</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredBookings.map((booking) => (
                                                <TableRow key={booking.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="h-4 w-4 text-gray-400" />
                                                            <span className="text-sm">
                                                                {formatDate(booking.booking_date)}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <div className="flex items-center gap-2">
                                                                <User className="h-4 w-4 text-gray-400" />
                                                                <span className="font-medium">{booking.user_name}</span>
                                                            </div>
                                                            <span className="text-xs text-gray-500">{booking.user_email}</span>
                                                            {booking.organization && (
                                                                <span className="text-xs text-gray-400">{booking.organization}</span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-gray-400" />
                                                            <span className="font-medium">{booking.room_name}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="max-w-xs">
                                                            <div className="font-medium truncate">{booking.event_name}</div>
                                                            {booking.event_description && (
                                                                <div className="text-xs text-gray-500 truncate">
                                                                    {booking.event_description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-4 w-4 text-gray-400" />
                                                            <span className="text-sm">
                                                                {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="text-sm">{booking.attendees} orang</span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {getStatusBadge(booking.status)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {canCancelBooking(booking) ? (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleCancelBooking(booking.id)}
                                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                            >
                                                                <XCircle className="h-4 w-4 mr-1" />
                                                                Batalkan
                                                            </Button>
                                                        ) : (
                                                            <div className="text-xs text-gray-400">
                                                                {!user ? '🔒 Login dulu' :
                                                                 !user.email ? '❌ No email' :
                                                                 booking.status !== 'pending' && booking.status !== 'approved' ? `Status: ${booking.status}` :
                                                                 booking.user_email.toLowerCase().trim() !== user.email.toLowerCase().trim() ? '👤 Bukan milik Anda' :
                                                                 '📅 Tanggal lewat'}
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        )}

                        {/* Results Count */}
                        {!loading && filteredBookings.length > 0 && (
                            <div className="mt-4 text-sm text-gray-500 text-center">
                                Menampilkan {filteredBookings.length} dari {bookings.length} peminjaman
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Cancel Confirmation Dialog */}
                <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Konfirmasi Pembatalan</AlertDialogTitle>
                            <AlertDialogDescription>
                                Apakah Anda yakin ingin membatalkan peminjaman ini? 
                                Tindakan ini tidak dapat dibatalkan.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => {
                                setShowCancelDialog(false);
                                setCancellingBookingId(null);
                            }}>
                                Batal
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={confirmCancelBooking}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                Ya, Batalkan
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
};

export default BookingHistory;
