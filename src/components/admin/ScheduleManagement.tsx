import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Plus, Edit, Trash, AlertCircle, RefreshCw, ChevronLeft, ChevronRight, MapPin, Eye, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from "date-fns";
import { id } from "date-fns/locale";

// --- Tipe Data yang Diperbarui ---
interface RoomBooking {
    id: string;
    event_name: string;
    start_time: string;
    end_time: string;
    date: string;
    user_name: string;
    room_id: string;
    room_name?: string;
    status?: string;
    purpose?: string;
    attendees?: number;
}

interface Room {
    id: string;
    name: string;
    capacity: number;
    building: string;
    floor: number;
}

// --- Komponen Utama ---
const ScheduleManagement = () => {
    // --- State untuk Navigasi dan Filter Kalender ---
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [selectedRoomId, setSelectedRoomId] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // --- State untuk Operasi CRUD ---
    const [isAddBookingDialogOpen, setIsAddBookingDialogOpen] = useState(false);
    const [isEditBookingDialogOpen, setIsEditBookingDialogOpen] = useState(false);
    const [editingBooking, setEditingBooking] = useState<RoomBooking | null>(null);
    const [prefilledNewBooking, setPrefilledNewBooking] = useState<Partial<RoomBooking> | null>(null);

    // --- State untuk Data dan Loading ---
    const [rooms, setRooms] = useState<Room[]>([]);
    const [bookings, setBookings] = useState<RoomBooking[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // --- Fungsi Bantu untuk Kalender ---
    const navigateMonth = (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            setCurrentMonth(subMonths(currentMonth, 1));
        } else {
            setCurrentMonth(addMonths(currentMonth, 1));
        }
    };

    const goToToday = () => {
        setCurrentMonth(new Date());
    };

    const getDaysInMonth = (date: Date) => {
        try {
            const monthStart = startOfMonth(date);
            const monthEnd = endOfMonth(date);
            
            // Get days from previous month to fill the first week
            const startDay = monthStart.getDay();
            const prevMonthDays = [];
            if (startDay > 0) {
                const prevMonth = subMonths(date, 1);
                const prevMonthEnd = endOfMonth(prevMonth);
                for (let i = startDay - 1; i >= 0; i--) {
                    prevMonthDays.push(new Date(prevMonthEnd));
                    prevMonthEnd.setDate(prevMonthEnd.getDate() - 1);
                }
                prevMonthDays.reverse();
            }
            
            // Get days in current month
            const daysInMonth = eachDayOfInterval({
                start: monthStart,
                end: monthEnd
            });
            
            // Get days from next month to fill the last week
            const endDay = monthEnd.getDay();
            const nextMonthDays = [];
            if (endDay < 6) {
                const nextMonth = addMonths(date, 1);
                const nextMonthStart = startOfMonth(nextMonth);
                for (let i = 1; i <= 6 - endDay; i++) {
                    const day = new Date(nextMonthStart);
                    day.setDate(day.getDate() + i - 1);
                    nextMonthDays.push(day);
                }
            }
            
            return [...prevMonthDays, ...daysInMonth, ...nextMonthDays];
        } catch (err) {
            console.error('Error in getDaysInMonth:', err);
            return [];
        }
    };

    const isToday = (date: Date): boolean => {
        try {
            return isSameDay(date, new Date());
        } catch (err) {
            console.error('Error in isToday:', err);
            return false;
        }
    };

    const formatDateString = (date: Date): string => {
        try {
            return date.toISOString().split('T')[0];
        } catch (err) {
            console.error('Error in formatDateString:', err);
            return '';
        }
    };

    const getBookingsForDate = (date: Date) => {
        try {
            if (!bookings || bookings.length === 0) {
                return [];
            }
            
            const regularBookings = bookings.filter(booking => {
                if (!booking || !booking.date) return false;
                try {
                    return isSameDay(parseISO(booking.date), date);
                } catch (error) {
                    console.error('Error parsing booking date:', booking.date, error);
                    return false;
                }
            });

            // Tambahkan jadwal pembelajaran otomatis untuk hari Senin-Jumat
            const dayOfWeek = date.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
            const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5; // Senin sampai Jumat
            
            // Cek apakah tanggal sudah lewat (hari ini atau masa depan)
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const checkDate = new Date(date);
            checkDate.setHours(0, 0, 0, 0);
            const isFutureOrToday = checkDate >= today;
            
            if (isWeekday && isFutureOrToday && rooms && rooms.length > 0) {
                // Tambahkan jadwal pembelajaran untuk setiap ruangan yang belum memiliki booking di jam pembelajaran
                const learningBookings: RoomBooking[] = [];
                
                rooms.forEach(room => {
                    if (!room || !room.id) return; // Skip jika room tidak valid
                    
                    // Cek apakah ruangan ini sudah ada booking di jam 07:00-15:30
                    const hasConflict = regularBookings.some(b => {
                        if (!b || b.room_id !== room.id) return false;
                        
                        const bookingStart = b.start_time || '00:00';
                        const bookingEnd = b.end_time || '00:00';
                        
                        // Cek overlap dengan jam pembelajaran (07:00 - 15:30)
                        const learningStart = '07:00';
                        const learningEnd = '15:30';
                        
                        return (bookingStart < learningEnd && bookingEnd > learningStart);
                    });

                    // Jika tidak ada konflik, tambahkan jadwal pembelajaran
                    if (!hasConflict) {
                        learningBookings.push({
                            id: `learning-${formatDateString(date)}-${room.id}`,
                            event_name: 'Pembelajaran / Kelas',
                            start_time: '07:00',
                            end_time: '15:30',
                            date: formatDateString(date),
                            user_name: 'Sistem',
                            room_id: room.id,
                            room_name: room.name || '',
                            status: 'in-use',
                            purpose: 'Jadwal pembelajaran reguler (Senin - Jumat)',
                            attendees: room.capacity || 30
                        });
                    }
                });

                return [...regularBookings, ...learningBookings];
            }

            return regularBookings;
        } catch (error) {
            console.error('Error in getBookingsForDate:', error);
            return [];
        }
    };

    const getBookingStatus = (date: Date) => {
        try {
            const dayBookings = getBookingsForDate(date);
            
            if (!dayBookings || dayBookings.length === 0) {
                return 'available';
            }
            
            const now = new Date();
            const todayBookings = dayBookings.filter(booking => {
                if (!booking || !booking.start_time || !booking.end_time) return false;
                
                const [startHour, startMinute] = booking.start_time.split(':').map(Number);
                const [endHour, endMinute] = booking.end_time.split(':').map(Number);
                
                const startTime = new Date();
                startTime.setHours(startHour, startMinute, 0, 0);
                
                const endTime = new Date();
                endTime.setHours(endHour, endMinute, 0, 0);
                
                return now >= startTime && now < endTime;
            });
            
            if (todayBookings.length > 0) {
                return 'in-use';
            }
            
            const approvedBookings = dayBookings.filter(booking => booking && booking.status === 'approved');
            if (approvedBookings.length > 0) {
                return 'booked';
            }
            
            return 'pending';
        } catch (error) {
            console.error('Error in getBookingStatus:', error);
            return 'available';
        }
    };

    const getStatusColor = (status: string) => {
        try {
            switch (status) {
                case 'in-use': return 'bg-red-500 text-white';
                case 'booked': return 'bg-yellow-500 text-white';
                case 'pending': return 'bg-blue-500 text-white';
                case 'approved': return 'bg-green-500 text-white';
                case 'available': return 'bg-gray-200 text-gray-700';
                default: return 'bg-gray-300 text-gray-700';
            }
        } catch (error) {
            console.error('Error in getStatusColor:', error);
            return 'bg-gray-300 text-gray-700';
        }
    };

    const getStatusText = (status: string) => {
        try {
            switch (status) {
                case 'in-use': return 'Digunakan';
                case 'booked': return 'Dipesan';
                case 'pending': return 'Menunggu';
                case 'approved': return 'Disetujui';
                case 'available': return 'Tersedia';
                default: return 'Tidak diketahui';
            }
        } catch (error) {
            console.error('Error in getStatusText:', error);
            return 'Tidak diketahui';
        }
    };

    const getRoomName = (roomId: string) => {
        try {
            const room = rooms.find(r => r.id === roomId);
            return room ? room.name : 'Unknown Room';
        } catch (error) {
            console.error('Error in getRoomName:', error);
            return 'Unknown Room';
        }
    };

    // --- Pengambilan Data dari Supabase ---
    const fetchScheduleData = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('Fetching schedule data...');

            const { data: roomsData, error: roomsError} = await supabase.from('rooms').select('*').order('name');
            if (roomsError) throw roomsError;
            console.log('Rooms fetched:', roomsData?.length || 0);
            setRooms(roomsData || []);

            const startDate = startOfMonth(currentMonth);
            const endDate = endOfMonth(currentMonth);
            
            console.log('Fetching bookings from', startDate.toISOString().split('T')[0], 'to', endDate.toISOString().split('T')[0]);

            const { data: bookingsData, error: bookingsError } = await supabase
                .from('bookings')
                .select('*')
                .gte('date', startDate.toISOString().split('T')[0])
                .lte('date', endDate.toISOString().split('T')[0])
                .order('date', { ascending: true });

            if (bookingsError) throw bookingsError;
            console.log('Bookings fetched:', bookingsData?.length || 0);
            setBookings(bookingsData || []);
            
            console.log('Schedule data loaded successfully');

        } catch (error: unknown) {
            console.error('Error fetching schedule data:', error);
            const msg = error instanceof Error ? error.message : String(error);
            setError(`Gagal memuat data jadwal: ${msg}`);
            toast.error(`Gagal memuat data jadwal: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchScheduleData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentMonth]);

    // --- Logika Filter ---
    const filteredBookings = bookings.filter(booking => {
        try {
            const matchesRoom = selectedRoomId === "all" || booking.room_id === selectedRoomId;
            const matchesSearch = (booking.event_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (booking.user_name || '').toLowerCase().includes(searchTerm.toLowerCase());

            return matchesRoom && matchesSearch;
        } catch (error) {
            console.error('Error in filteredBookings:', error);
            return false;
        }
    });

    // --- Fungsi untuk Menyiapkan Data di Setiap Sel Kalender ---
    const filteredRoomsForDisplay = selectedRoomId === "all" ? rooms : rooms.filter(room => room.id === selectedRoomId);

    // Get bookings for selected date
    const selectedDateBookings = selectedDate ? getBookingsForDate(selectedDate) : [];

    // --- Handler untuk Operasi CRUD ---
    const handleAddBooking = async (newBooking: Omit<RoomBooking, "id">) => {
        try {
            const { error } = await supabase.from('bookings').insert([newBooking]);
            if (error) throw error;
            toast.success("Booking berhasil ditambahkan");
            await fetchScheduleData();
            setIsAddBookingDialogOpen(false);
            setPrefilledNewBooking(null);
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : String(error);
            toast.error(`Gagal menambah booking: ${msg}`);
        }
    };

    const handleEditBooking = async (updatedBooking: RoomBooking) => {
        try {
            const { id, ...payload } = updatedBooking;
            const { error } = await supabase
                .from('bookings')
                .update(payload)
                .eq('id', id);
            if (error) throw error;
            toast.success("Booking berhasil diperbarui");
            await fetchScheduleData();
            setIsEditBookingDialogOpen(false);
            setEditingBooking(null);
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : String(error);
            toast.error(`Gagal memperbarui booking: ${msg}`);
        }
    };

    const handleDeleteBooking = async (bookingId: string) => {
        // Cek apakah ini jadwal pembelajaran otomatis
        if (bookingId.startsWith('learning-')) {
            toast.error("Jadwal pembelajaran otomatis tidak dapat dihapus. Ini adalah jadwal sistem untuk jam pembelajaran reguler.");
            return;
        }
        
        if (!confirm("Apakah Anda yakin ingin menghapus booking ini?")) return;
        try {
            const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
            if (error) throw error;
            toast.success("Booking berhasil dihapus");
            await fetchScheduleData();
            if (selectedDate) {
                // Refresh selected date bookings
                setSelectedDate(new Date(selectedDate));
            }
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : String(error);
            toast.error(`Gagal menghapus booking: ${msg}`);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchScheduleData();
        setRefreshing(false);
    };

    const handleDateClick = (date: Date) => {
        try {
            setSelectedDate(date);
        } catch (error) {
            console.error('Error in handleDateClick:', error);
        }
    };

    const currentMonthDays = getDaysInMonth(currentMonth);

    // Tambahkan error boundary untuk menangkap error di render
    if (error) {
        return (
            <div className="p-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                        <h3 className="text-lg font-medium text-red-800">Terjadi Kesalahan</h3>
                    </div>
                    <div className="mt-2 text-red-700">
                        <p>{error}</p>
                    </div>
                    <div className="mt-4">
                        <Button onClick={fetchScheduleData} variant="outline">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Coba Lagi
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold">Manajemen Jadwal</h2>
                    <p className="text-lg text-muted-foreground mt-2">Kelola jadwal booking ruangan</p>
                </div>
                <div className="flex gap-2">
                    <Dialog open={isAddBookingDialogOpen} onOpenChange={setIsAddBookingDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" onClick={() => setPrefilledNewBooking(null)}>
                                <Plus className="h-5 w-5 mr-2" />
                                Tambah Booking
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Tambah Booking Baru</DialogTitle>
                                <DialogDescription>Isi detail untuk booking ruangan.</DialogDescription>
                            </DialogHeader>
                            <BookingForm
                                rooms={rooms}
                                onSubmit={handleAddBooking}
                                initialData={prefilledNewBooking}
                                onCancel={() => setIsAddBookingDialogOpen(false)}
                            />
                        </DialogContent>
                    </Dialog>
                    <Button variant="outline" size="lg" onClick={handleRefresh} disabled={refreshing}>
                        <RefreshCw className={`h-5 w-5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Kontrol Kalender dan Filter */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={goToToday}>Hari Ini</Button>
                            <h3 className="text-xl font-semibold">
                                {format(currentMonth, 'MMMM yyyy', { locale: id })}
                            </h3>
                            <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            <Select value={selectedRoomId} onValueChange={setSelectedRoomId}>
                                <SelectTrigger className="w-full sm:w-[200px]">
                                    <SelectValue placeholder="Filter Ruangan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Ruangan</SelectItem>
                                    {rooms.map(room => (
                                        <SelectItem key={room.id} value={room.id}>{room.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Input
                                placeholder="Cari kegiatan atau nama..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full sm:w-[250px]"
                            />
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Grid Kalender */}
            <Card className="overflow-x-auto">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="p-4">
                            <div className="grid grid-cols-7 gap-1 mb-2">
                                {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
                                    <div key={day} className="text-center font-medium text-sm py-1">
                                        {day}
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1">
                                {currentMonthDays.map((day, index) => {
                                    try {
                                        const status = getBookingStatus(day);
                                        const isCurrentMonth = isSameMonth(day, currentMonth);
                                        const isTodayDate = isToday(day);
                                        const isSelected = selectedDate && isSameDay(day, selectedDate);
                                        const dayBookings = getBookingsForDate(day) || [];
                                        const filteredDayBookings = dayBookings.filter(b => 
                                            b && (selectedRoomId === "all" || b.room_id === selectedRoomId)
                                        );
                                        
                                        return (
                                            <div 
                                                key={index} 
                                                className={`min-h-24 border rounded p-1 flex flex-col transition-all cursor-pointer
                                                    ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'} 
                                                    ${isTodayDate ? 'border-blue-500 border-2' : 'border-gray-200'} 
                                                    ${isSelected ? 'ring-2 ring-blue-500' : ''}
                                                    hover:bg-blue-50 hover:border-blue-300`}
                                                onClick={() => handleDateClick(day)}
                                            >
                                                <div className="text-right text-sm mb-1">
                                                    {format(day, 'd')}
                                                </div>
                                                <div className="flex-1">
                                                    {filteredDayBookings.slice(0, 2).map(booking => {
                                                        if (!booking || !booking.id) return null;
                                                        
                                                        const isLearningSchedule = booking.id.startsWith('learning-');
                                                        const displayStatus = isLearningSchedule ? 'in-use' : (booking.status || status);
                                                        
                                                        return (
                                                            <div 
                                                                key={booking.id}
                                                                className={`text-xs p-1 mb-1 rounded truncate ${
                                                                    isLearningSchedule 
                                                                        ? 'bg-orange-200 text-orange-900 border border-orange-300' 
                                                                        : getStatusColor(displayStatus)
                                                                }`}
                                                            >
                                                                <div className="font-medium truncate flex items-center gap-1">
                                                                    {isLearningSchedule && <Clock className="h-2 w-2" />}
                                                                    {getRoomName(booking.room_id)}
                                                                </div>
                                                                <div className="truncate">{booking.event_name || ''}</div>
                                                            </div>
                                                        );
                                                    })}
                                                    {filteredDayBookings.length > 2 && (
                                                        <div className="text-xs text-center text-gray-500">
                                                            +{filteredDayBookings.length - 2} lainnya
                                                        </div>
                                                    )}
                                                </div>
                                                {filteredDayBookings.length === 0 && (
                                                    <div className="flex justify-center mt-1">
                                                        <Plus 
                                                            className="h-3 w-3 text-blue-500 cursor-pointer hover:scale-125 transition-transform"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setPrefilledNewBooking({
                                                                    date: formatDateString(day),
                                                                });
                                                                setIsAddBookingDialogOpen(true);
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    } catch (error) {
                                        console.error('Error rendering calendar day:', error, day);
                                        return (
                                            <div key={index} className="min-h-24 border rounded p-1 flex flex-col bg-red-50 border-red-200">
                                                <div className="text-right text-sm mb-1">
                                                    {format(day, 'd')}
                                                </div>
                                                <div className="flex-1 flex items-center justify-center">
                                                    <div className="text-xs text-red-500 text-center">Error</div>
                                                </div>
                                            </div>
                                        );
                                    }
                                })}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Selected Date Details */}
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        {selectedDate 
                            ? format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id })
                            : 'Detail Booking'}
                    </CardTitle>
                    <CardDescription>
                        {selectedDate 
                            ? `${selectedDateBookings.length} booking pada tanggal ini`
                            : 'Klik pada tanggal di kalender untuk melihat detail booking'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedDateBookings.length > 0 ? (
                        <div className="space-y-4">
                            {selectedDateBookings.map(booking => {
                                if (!booking || !booking.id) return null;
                                
                                const roomName = booking.room_name || getRoomName(booking.room_id);
                                const status = booking.status || getBookingStatus(selectedDate!);
                                const isLearningSchedule = booking.id.startsWith('learning-');
                                
                                return (
                                    <div key={booking.id} className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${isLearningSchedule ? 'bg-orange-50 border-orange-200' : ''}`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-lg">{booking.event_name}</h3>
                                                    {isLearningSchedule && (
                                                        <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                                                            <Clock className="h-3 w-3 mr-1" />
                                                            Jadwal Sistem
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge className={getStatusColor(status)}>
                                                        {getStatusText(status)}
                                                    </Badge>
                                                    <span className="text-sm text-muted-foreground">
                                                        {booking.start_time} - {booking.end_time}
                                                    </span>
                                                </div>
                                            </div>
                                            {!isLearningSchedule && (
                                                <div className="flex gap-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        onClick={() => {
                                                            setEditingBooking(booking);
                                                            setIsEditBookingDialogOpen(true);
                                                        }}
                                                    >
                                                        <Edit className="h-4 w-4 mr-1" />
                                                        Edit
                                                    </Button>
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        className="text-red-500 hover:text-red-700"
                                                        onClick={() => handleDeleteBooking(booking.id)}
                                                    >
                                                        <Trash className="h-4 w-4 mr-1" />
                                                        Hapus
                                                    </Button>
                                                </div>
                                            )}
                                            {isLearningSchedule && (
                                                <div className="text-xs text-orange-600 bg-orange-100 px-3 py-1 rounded">
                                                    Tidak dapat diedit
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-primary" />
                                                <span>{roomName}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="h-4 w-4 text-primary" />
                                                <span>{booking.attendees || 0} peserta</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-primary" />
                                                <span>{booking.start_time} - {booking.end_time}</span>
                                            </div>
                                        </div>
                                        
                                        {booking.purpose && (
                                            <div className="mt-3 pt-3 border-t">
                                                <p className="text-sm text-muted-foreground">{booking.purpose}</p>
                                            </div>
                                        )}
                                        
                                        <div className="mt-3 pt-3 border-t text-sm text-muted-foreground">
                                            <div>Dipesan oleh: <span className="font-medium">{booking.user_name}</span></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                            <p className="text-gray-500 mb-4">
                                {selectedDate 
                                    ? 'Tidak ada booking pada tanggal ini' 
                                    : 'Pilih tanggal di kalender untuk melihat detail booking'}
                            </p>
                            {selectedDate && (
                                <Button onClick={() => {
                                    setPrefilledNewBooking({
                                        date: formatDateString(selectedDate),
                                    });
                                    setIsAddBookingDialogOpen(true);
                                }}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Tambah Booking
                                </Button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Legend */}
            <div className="mt-8 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">Keterangan:</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                    <div className="flex items-center">
                        <div className="w-4 h-4 rounded-full bg-gray-200 mr-2"></div>
                        <div>
                            <div className="font-medium">Tersedia</div>
                            <div className="text-sm text-muted-foreground">Ruangan dapat digunakan</div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
                        <div>
                            <div className="font-medium">Menunggu</div>
                            <div className="text-sm text-muted-foreground">Booking menunggu konfirmasi</div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
                        <div>
                            <div className="font-medium">Disetujui</div>
                            <div className="text-sm text-muted-foreground">Booking disetujui</div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="w-4 h-4 rounded-full bg-yellow-500 mr-2"></div>
                        <div>
                            <div className="font-medium">Dipesan</div>
                            <div className="text-sm text-muted-foreground">Ruangan sudah dipesan</div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="w-4 h-4 rounded-full bg-red-500 mr-2"></div>
                        <div>
                            <div className="font-medium">Digunakan</div>
                            <div className="text-sm text-muted-foreground">Ruangan sedang digunakan</div>
                        </div>
                    </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                    <div className="flex items-start gap-2 bg-orange-50 border border-orange-200 rounded-lg p-3">
                        <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <div className="font-medium text-orange-800">Jadwal Pembelajaran Otomatis</div>
                            <div className="text-sm text-orange-700 mt-1">
                                Setiap hari Senin - Jumat, ruangan otomatis ditandai sebagai <strong>"Pembelajaran / Kelas"</strong> dari pukul <strong>07:00 - 15:30</strong>. 
                                Jadwal ini tidak dapat dihapus atau diedit karena merupakan jadwal sistem untuk pembelajaran reguler. 
                                Jika ada booking manual pada jam tersebut, jadwal pembelajaran otomatis tidak akan muncul.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Dialog Edit Booking */}
            <Dialog open={isEditBookingDialogOpen} onOpenChange={setIsEditBookingDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Booking</DialogTitle>
                        <DialogDescription>Perbarui detail booking.</DialogDescription>
                    </DialogHeader>
                    {editingBooking && (
                        <BookingForm
                            rooms={rooms}
                            onSubmit={handleEditBooking}
                            initialData={editingBooking}
                            onCancel={() => setIsEditBookingDialogOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

// --- Komponen Form Booking (Reusable) ---
type BookingFormPayload = Omit<RoomBooking, 'id'> | RoomBooking;

type BookingFormState = {
    id?: string;
    room_id: string;
    event_name: string;
    date: string;
    start_time: string;
    end_time: string;
    user_name: string;
    status?: string;
    purpose?: string;
    attendees?: number;
};

const BookingForm = ({ rooms, onSubmit, initialData, onCancel }: {
    rooms: Room[];
    onSubmit: (data: BookingFormPayload) => void;
    initialData: Partial<RoomBooking> | null;
    onCancel: () => void;
}) => {
    const [formData, setFormData] = useState<BookingFormState>({
        id: initialData?.id || "",
        room_id: initialData?.room_id || "",
        event_name: initialData?.event_name || "",
        date: initialData?.date || "",
        start_time: initialData?.start_time || "",
        end_time: initialData?.end_time || "",
        user_name: initialData?.user_name || "",
        status: initialData?.status || "pending",
        purpose: initialData?.purpose || "",
        attendees: initialData?.attendees || 1,
    });

    useEffect(() => {
        setFormData({
            id: initialData?.id || "",
            room_id: initialData?.room_id || "",
            event_name: initialData?.event_name || "",
            date: initialData?.date || "",
            start_time: initialData?.start_time || "",
            end_time: initialData?.end_time || "",
            user_name: initialData?.user_name || "",
            status: initialData?.status || "pending",
            purpose: initialData?.purpose || "",
            attendees: initialData?.attendees || 1,
        });
    }, [initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.room_id || !formData.event_name || !formData.date || !formData.start_time || !formData.end_time || !formData.user_name) {
            toast.error("Semua field harus diisi.");
            return;
        }

        if (formData.id) {
            onSubmit({
                id: formData.id,
                room_id: formData.room_id,
                event_name: formData.event_name,
                date: formData.date,
                start_time: formData.start_time,
                end_time: formData.end_time,
                user_name: formData.user_name,
                status: formData.status,
                purpose: formData.purpose,
                attendees: formData.attendees,
            });
        } else {
            onSubmit({
                room_id: formData.room_id,
                event_name: formData.event_name,
                date: formData.date,
                start_time: formData.start_time,
                end_time: formData.end_time,
                user_name: formData.user_name,
                status: formData.status,
                purpose: formData.purpose,
                attendees: formData.attendees,
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="room" className="text-right">Ruangan</Label>
                <Select value={formData.room_id} onValueChange={(value) => setFormData({ ...formData, room_id: value })}>
                    <SelectTrigger className="col-span-3"><SelectValue placeholder="Pilih ruangan" /></SelectTrigger>
                    <SelectContent>{rooms.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="event_name" className="text-right">Judul Kegiatan</Label>
                <Input id="event_name" value={formData.event_name} onChange={(e) => setFormData({ ...formData, event_name: e.target.value })} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">Tanggal</Label>
                <Input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">Waktu</Label>
                <div className="col-span-3 flex gap-2 items-center">
                    <Input type="time" value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} />
                    <span>-</span>
                    <Input type="time" value={formData.end_time} onChange={(e) => setFormData({ ...formData, end_time: e.target.value })} />
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="user_name" className="text-right">Dipesan Oleh</Label>
                <Input id="user_name" value={formData.user_name} onChange={(e) => setFormData({ ...formData, user_name: e.target.value })} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="col-span-3"><SelectValue placeholder="Pilih status" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="attendees" className="text-right">Jumlah Peserta</Label>
                <Input 
                    id="attendees" 
                    type="number" 
                    min="1"
                    value={formData.attendees} 
                    onChange={(e) => setFormData({ ...formData, attendees: parseInt(e.target.value) || 1 })} 
                    className="col-span-3" 
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="purpose" className="text-right">Keperluan</Label>
                <Input 
                    id="purpose" 
                    value={formData.purpose} 
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} 
                    className="col-span-3" 
                    placeholder="Keperluan booking (opsional)"
                />
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
                <Button type="submit">{initialData?.id ? "Simpan" : "Tambah"}</Button>
            </DialogFooter>
        </form>
    );
};

export default ScheduleManagement;