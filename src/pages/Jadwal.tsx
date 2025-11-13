import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    Calendar,
    Clock,
    MapPin,
    Users,
    ChevronLeft,
    ChevronRight,
    Filter,
    RefreshCw,
    Eye,
    X,
    Plus,
    AlertCircle
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO, isAfter, isBefore, isEqual, isPast } from "date-fns";
import { id } from "date-fns/locale";

const JadwalRuangan = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [rooms, setRooms] = useState<any[]>([]);
    const [bookings, setBookings] = useState<any[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [popupRoomFilter, setPopupRoomFilter] = useState<string | null>(null);
    const [popupStatusFilter, setPopupStatusFilter] = useState<string | null>(null);

    // Filter states
    const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({
        start: null,
        end: null
    });
    const [showDateFilter, setShowDateFilter] = useState<boolean>(false);

    // Pagination states
    const [bookingPage, setBookingPage] = useState<number>(0);
    const bookingsPerPage = 50; // Show 50 bookings per page

    useEffect(() => {
        fetchRoomsAndBookings();
    }, [currentMonth, dateRange]);

    const fetchRoomsAndBookings = async () => {
        try {
            console.log('Fetching rooms and bookings...');
            setLoading(true);

            // Add timeout for better performance
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

            // Fetch rooms with limit
            const { data: roomsData, error: roomsError } = await supabase
                .from('rooms')
                .select('*')
                .order('name')
                .limit(100); // Limit to 100 rooms

            if (roomsError) throw roomsError;
            console.log('Rooms fetched:', roomsData?.length || 0);

            // Determine date range for fetching bookings
            let startDate, endDate;

            if (dateRange.start && dateRange.end) {
                startDate = dateRange.start;
                endDate = dateRange.end;
            } else {
                // Default to current month but limit range to 3 months
                const now = new Date();
                startDate = startOfMonth(currentMonth);
                // Limit to 3 months to prevent overload
                const maxEndDate = addMonths(now, 3);
                endDate = endOfMonth(currentMonth);
                if (isAfter(endDate, maxEndDate)) {
                    endDate = maxEndDate;
                }
            }

            console.log('Fetching bookings from', startDate, 'to', endDate);

            // Fetch bookings with limit and optimized query
            const { data: bookingsData, error: bookingsError } = await supabase
                .from('bookings')
                .select('*')
                .gte('booking_date', startDate.toISOString().split('T')[0])
                .lte('booking_date', endDate.toISOString().split('T')[0])
                .order('booking_date', { ascending: true })
                .limit(500); // Limit to 500 bookings to prevent overload

            clearTimeout(timeoutId);

            if (bookingsError) throw bookingsError;
            console.log('Bookings fetched:', bookingsData?.length || 0);

            setRooms(roomsData || []);
            setBookings(bookingsData || []);
        } catch (error: any) {
            console.error('Error fetching data:', error);
            if (error.name === 'AbortError') {
                console.error('Request timeout while fetching data');
            }
        } finally {
            setLoading(false);
            console.log('Loading complete');
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchRoomsAndBookings();
        setTimeout(() => setRefreshing(false), 500);
    };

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

    const getBookingsForDate = (date: Date) => {
        try {
            if (!date) return [];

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

            if (isWeekday && isFutureOrToday && rooms && Array.isArray(rooms) && rooms.length > 0) {
                // Tambahkan jadwal pembelajaran untuk setiap ruangan yang belum memiliki booking di jam pembelajaran
                const learningBookings: any[] = [];

                rooms.forEach(room => {
                    try {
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
                                id: `learning-${date.toISOString().split('T')[0]}-${room.id}`,
                                event_name: 'Pembelajaran / Kelas',
                                start_time: '07:00',
                                end_time: '15:30',
                                date: date.toISOString().split('T')[0],
                                user_name: 'Sistem',
                                room_id: room.id,
                                room_name: room.name || '',
                                status: 'in-use',
                                purpose: 'Jadwal pembelajaran reguler (Senin - Jumat)',
                                description: 'Jadwal pembelajaran reguler (Senin - Jumat)',
                                attendees: room.capacity || 30
                            });
                        }
                    } catch (roomError) {
                        console.error('Error processing room:', room, roomError);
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
            if (!date) return 'available';

            const dayBookings = getBookingsForDate(date);

            if (!dayBookings || dayBookings.length === 0) {
                return 'available'; // Tidak ada booking
            }

            // Cek apakah ada booking yang sedang berlangsung hari ini
            const now = new Date();
            const todayBookings = dayBookings.filter(booking => {
                if (!booking || !booking.start_time || !booking.end_time) return false;

                try {
                    const [startHour, startMinute] = booking.start_time.split(':').map(Number);
                    const [endHour, endMinute] = booking.end_time.split(':').map(Number);

                    const startTime = new Date();
                    startTime.setHours(startHour, startMinute, 0, 0);

                    const endTime = new Date();
                    endTime.setHours(endHour, endMinute, 0, 0);

                    return now >= startTime && now < endTime;
                } catch (error) {
                    console.error('Error parsing time:', booking.start_time, booking.end_time, error);
                    return false;
                }
            });

            if (todayBookings.length > 0) {
                return 'in-use'; // Sedang digunakan
            }

            // Cek apakah ada booking yang sudah disetujui
            const approvedBookings = dayBookings.filter(booking => booking && booking.status === 'approved');
            if (approvedBookings.length > 0) {
                return 'booked'; // Sudah dipesan
            }

            return 'pending'; // Menunggu konfirmasi
        } catch (error) {
            console.error('Error in getBookingStatus:', error);
            return 'available';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'in-use': return 'bg-red-500 text-white';
            case 'booked': return 'bg-yellow-500 text-white';
            case 'pending': return 'bg-blue-500 text-white';
            case 'available': return 'bg-gray-200 text-gray-700';
            default: return 'bg-gray-300 text-gray-700';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'in-use': return 'Digunakan';
            case 'booked': return 'Dipesan';
            case 'pending': return 'Menunggu';
            case 'available': return 'Tersedia';
            default: return 'Tidak diketahui';
        }
    };

    const getDaysInMonth = (date: Date) => {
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
    };

    const getRoomName = (roomId: string) => {
        const room = rooms.find(r => r.id === roomId);
        return room ? room.name : 'Unknown Room';
    };

    const currentMonthDays = getDaysInMonth(currentMonth);
    const filteredRooms = selectedRoom ? rooms.filter(room => room.id === selectedRoom) : rooms;

    // Get bookings for selected date
    const selectedDateBookings = selectedDate ? getBookingsForDate(selectedDate) : [];

    // Check if date is within filter range
    const isDateInRange = (date: Date) => {
        if (!dateRange.start || !dateRange.end) return true;

        return (isAfter(date, dateRange.start) || isEqual(date, dateRange.start)) &&
            (isBefore(date, dateRange.end) || isEqual(date, dateRange.end));
    };

    // Check if date is in the past
    const isDateInPast = (date: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to beginning of day
        return isBefore(date, today);
    };

    // Reset date filter
    const resetDateFilter = () => {
        setDateRange({ start: null, end: null });
        setShowDateFilter(false);
    };

    // Handle date click - show date details
    const handleDateClick = (date: Date) => {
        try {
            if (!date || !isDateInRange(date)) return;

            // Always show the selected date details
            setSelectedDate(date);
        } catch (error) {
            console.error('Error in handleDateClick:', error);
        }
    };

    // Handle booking button click
    const handleBookingClick = () => {
        if (selectedDate) {
            // Check if selected date is in the past
            if (isDateInPast(selectedDate)) {
                alert("Tidak dapat memesan ruangan untuk tanggal yang sudah lewat");
                return;
            }

            // Check if it's a weekday and show warning about learning schedule
            const dayOfWeek = selectedDate.getDay();
            const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

            if (isWeekday) {
                const confirmBooking = confirm(
                    "Pada hari Senin-Jumat, ruangan digunakan untuk pembelajaran dari pukul 07:00-15:30.\n\n" +
                    "Apakah Anda ingin tetap mengajukan booking? (Booking di luar jam pembelajaran atau untuk kebutuhan khusus)"
                );

                if (!confirmBooking) return;
            }

            navigate('/booking', {
                state: {
                    selectedDate: selectedDate.toISOString(),
                    selectedRoom: selectedRoom
                }
            });
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Jadwal Ruangan</h1>
                <p className="text-muted-foreground">Lihat jadwal penggunaan ruangan</p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={goToToday}>
                        Hari Ini
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                    <h2 className="text-xl font-semibold ml-2">
                        {format(currentMonth, 'MMMM yyyy', { locale: id })}
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
                        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
                {/* Room Filter */}
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium mb-2">Filter Ruangan</label>
                    <div className="relative">
                        <select
                            className="w-full p-2 border rounded-md appearance-none bg-white pr-10"
                            value={selectedRoom || ''}
                            onChange={(e) => setSelectedRoom(e.target.value || null)}
                        >
                            <option value="">Semua Ruangan</option>
                            {rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </select>
                        <Filter className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {/* Date Filter */}
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium mb-2">Filter Tanggal</label>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowDateFilter(!showDateFilter)}
                            className="flex-1 justify-start"
                        >
                            <Calendar className="h-4 w-4 mr-2" />
                            {dateRange.start && dateRange.end
                                ? `${format(dateRange.start, 'dd/MM/yyyy')} - ${format(dateRange.end, 'dd/MM/yyyy')}`
                                : 'Pilih Rentang Tanggal'}
                        </Button>
                        {dateRange.start && dateRange.end && (
                            <Button variant="outline" size="sm" onClick={resetDateFilter}>
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Date Range Picker */}
            {showDateFilter && (
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Tanggal Mulai</label>
                                <input
                                    type="date"
                                    className="w-full p-2 border rounded-md"
                                    value={dateRange.start ? format(dateRange.start, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDateRange(prev => ({
                                        ...prev,
                                        start: e.target.value ? new Date(e.target.value) : null
                                    }))}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Tanggal Selesai</label>
                                <input
                                    type="date"
                                    className="w-full p-2 border rounded-md"
                                    value={dateRange.end ? format(dateRange.end, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDateRange(prev => ({
                                        ...prev,
                                        end: e.target.value ? new Date(e.target.value) : null
                                    }))}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button onClick={() => setShowDateFilter(false)}>
                                Terapkan Filter
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Calendar View - Single Calendar */}
            <Card className="mb-8">
                <CardHeader>
                    <CardTitle>{format(currentMonth, 'MMMM yyyy', { locale: id })}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
                            <div key={day} className="text-center font-medium text-sm py-1">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-2">
                        {currentMonthDays.map((day, index) => {
                            const status = getBookingStatus(day);
                            const isCurrentMonth = isSameMonth(day, currentMonth);
                            const isToday = isSameDay(day, new Date());
                            const isSelected = selectedDate && isSameDay(day, selectedDate);
                            const inRange = isDateInRange(day);
                            const dayBookings = getBookingsForDate(day);
                            const hasBookings = dayBookings.length > 0;
                            const isPast = isDateInPast(day);

                            return (
                                <div
                                    key={index}
                                    className={`min-h-[100px] border rounded-lg p-2 flex flex-col transition-all shadow-sm
                                        ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'} 
                                        ${isToday ? 'border-blue-500 border-2 shadow-md' : 'border-gray-200'} 
                                        ${isSelected ? 'ring-2 ring-blue-400 shadow-lg' : ''}
                                        ${!inRange ? 'opacity-50' : ''}
                                        ${isPast ? 'opacity-60 bg-gray-50' : ''}
                                        ${!isPast && inRange ? 'hover:shadow-md cursor-pointer' : 'cursor-not-allowed'}`}
                                    onClick={() => !isPast && handleDateClick(day)}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`text-sm font-semibold ${isToday ? 'text-blue-600' : ''}`}>
                                            {format(day, 'd')}
                                        </span>
                                        {isToday && (
                                            <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                                                Hari Ini
                                            </span>
                                        )}
                                        {isPast && !isToday && (
                                            <AlertCircle className="h-3 w-3 text-gray-400" />
                                        )}
                                    </div>

                                    <div className="flex-1 space-y-1 overflow-hidden">
                                        {dayBookings.length > 0 ? (
                                            <>
                                                {dayBookings.slice(0, 3).map(booking => {
                                                    if (!booking || !booking.id) return null;

                                                    const bookingId = String(booking.id);
                                                    const isLearningSchedule = bookingId.startsWith('learning-');

                                                    return (
                                                        <div
                                                            key={booking.id}
                                                            className={`text-xs p-1.5 rounded-md truncate transition-colors ${isLearningSchedule
                                                                    ? 'bg-orange-100 text-orange-800 border border-orange-300'
                                                                    : 'bg-blue-50 text-blue-800 border border-blue-200'
                                                                }`}
                                                        >
                                                            <div className="font-medium truncate flex items-center gap-1">
                                                                {isLearningSchedule && <Clock className="h-3 w-3" />}
                                                                <span className="truncate">{booking.event_name}</span>
                                                            </div>
                                                            <div className="text-xs opacity-75 truncate mt-0.5">
                                                                {booking.start_time} - {booking.end_time}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {dayBookings.length > 3 && (
                                                    <div className="text-xs text-center text-muted-foreground py-1">
                                                        +{dayBookings.length - 3} lainnya
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            !isPast && inRange && (
                                                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                    <Plus className="h-4 w-4 mb-1" />
                                                    <span className="text-xs">Kosong</span>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Selected Date Details - Popup Dialog */}
            <Dialog open={selectedDate !== null} onOpenChange={(open) => {
                if (!open) {
                    setSelectedDate(null);
                    setPopupRoomFilter(null);
                    setPopupStatusFilter(null);
                }
            }}>
                <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Calendar className="h-6 w-6 text-primary" />
                            {selectedDate && format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id })}
                        </DialogTitle>
                        <DialogDescription className="text-base">
                            {selectedDate && `${selectedDateBookings.length} booking pada tanggal ini`}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Filter Section in Popup */}
                    {selectedDateBookings.length > 0 && (
                        <div className="flex gap-2 pb-3 border-b">
                            <div className="flex-1">
                                <select
                                    className="w-full p-2 text-sm border rounded-md bg-white"
                                    value={popupRoomFilter || ''}
                                    onChange={(e) => setPopupRoomFilter(e.target.value || null)}
                                >
                                    <option value="">Semua Ruangan</option>
                                    {Array.from(new Set(selectedDateBookings.map(b => b.room_id))).map(roomId => {
                                        const room = rooms.find(r => r.id === roomId);
                                        return room ? (
                                            <option key={room.id} value={room.id}>{room.name}</option>
                                        ) : null;
                                    })}
                                </select>
                            </div>
                            <div className="flex-1">
                                <select
                                    className="w-full p-2 text-sm border rounded-md bg-white"
                                    value={popupStatusFilter || ''}
                                    onChange={(e) => setPopupStatusFilter(e.target.value || null)}
                                >
                                    <option value="">Semua Status</option>
                                    <option value="learning">Jadwal Pembelajaran</option>
                                    <option value="regular">Booking Regular</option>
                                </select>
                            </div>
                            {(popupRoomFilter || popupStatusFilter) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setPopupRoomFilter(null);
                                        setPopupStatusFilter(null);
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    )}

                    <div className="flex-1 overflow-y-auto pr-2">
                        {selectedDateBookings.length > 0 ? (
                            <div className="space-y-3 mt-2">
                                {selectedDateBookings
                                    .filter(booking => {
                                        if (!booking) return false;

                                        // Filter by room
                                        if (popupRoomFilter && booking.room_id !== popupRoomFilter) {
                                            return false;
                                        }

                                        // Filter by status (learning vs regular)
                                        const isLearningSchedule = String(booking.id).startsWith('learning-');
                                        if (popupStatusFilter === 'learning' && !isLearningSchedule) {
                                            return false;
                                        }
                                        if (popupStatusFilter === 'regular' && isLearningSchedule) {
                                            return false;
                                        }

                                        return true;
                                    })
                                    .map(booking => {
                                        if (!booking || !booking.id) return null;

                                        const roomName = booking.room_name || getRoomName(booking.room_id);
                                        const status = selectedDate ? getBookingStatus(selectedDate) : 'available';
                                        const bookingId = String(booking.id);
                                        const isLearningSchedule = bookingId.startsWith('learning-');

                                        return (
                                            <div
                                                key={booking.id}
                                                className={`border rounded-lg p-4 transition-all ${isLearningSchedule
                                                        ? 'bg-gradient-to-r from-orange-50 to-orange-100/50 border-orange-300'
                                                        : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                                                    }`}
                                            >
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-bold text-lg">{booking.event_name}</h3>
                                                            {isLearningSchedule && (
                                                                <Badge variant="outline" className="bg-orange-200 text-orange-900 border-orange-400">
                                                                    <Clock className="h-3 w-3 mr-1" />
                                                                    Jadwal Sistem
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Badge className={`${getStatusColor(status)} font-medium`}>
                                                                {getStatusText(status)}
                                                            </Badge>
                                                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {booking.start_time} - {booking.end_time}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {!isLearningSchedule && (
                                                        <Button variant="outline" size="sm">
                                                            <Eye className="h-4 w-4 mr-1" />
                                                            Detail
                                                        </Button>
                                                    )}
                                                    {isLearningSchedule && (
                                                        <div className="text-xs font-semibold text-orange-700 bg-orange-200 px-3 py-1.5 rounded-md">
                                                            Otomatis
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm bg-gray-50 p-3 rounded-md">
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 bg-blue-100 rounded">
                                                            <MapPin className="h-4 w-4 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground">Ruangan</div>
                                                            <div className="font-medium">{roomName}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 bg-green-100 rounded">
                                                            <Users className="h-4 w-4 text-green-600" />
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground">Peserta</div>
                                                            <div className="font-medium">{booking.attendees || 0} orang</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 bg-purple-100 rounded">
                                                            <Clock className="h-4 w-4 text-purple-600" />
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground">Waktu</div>
                                                            <div className="font-medium">{booking.start_time} - {booking.end_time}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {booking.description && (
                                                    <div className="mt-3 pt-3 border-t">
                                                        <p className="text-sm text-muted-foreground italic">{booking.description}</p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                {/* No results after filtering */}
                                {selectedDateBookings.filter(booking => {
                                    if (!booking) return false;
                                    if (popupRoomFilter && booking.room_id !== popupRoomFilter) return false;
                                    const isLearningSchedule = String(booking.id).startsWith('learning-');
                                    if (popupStatusFilter === 'learning' && !isLearningSchedule) return false;
                                    if (popupStatusFilter === 'regular' && isLearningSchedule) return false;
                                    return true;
                                }).length === 0 && (
                                        <div className="text-center py-8">
                                            <Filter className="h-16 w-16 mx-auto text-gray-300 mb-3" />
                                            <p className="text-gray-500">Tidak ada booking yang sesuai dengan filter</p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-3"
                                                onClick={() => {
                                                    setPopupRoomFilter(null);
                                                    setPopupStatusFilter(null);
                                                }}
                                            >
                                                Reset Filter
                                            </Button>
                                        </div>
                                    )}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Calendar className="h-20 w-20 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-600 mb-4 text-base font-medium">
                                    {selectedDate && (isDateInPast(selectedDate)
                                        ? 'Tidak dapat melakukan booking pada tanggal yang sudah lewat'
                                        : 'Tidak ada booking pada tanggal ini')}
                                </p>
                                {selectedDate && !isDateInPast(selectedDate) && (
                                    <Button onClick={handleBookingClick} size="lg" className="mt-2">
                                        <Plus className="h-5 w-5 mr-2" />
                                        Ajukan Peminjaman
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Legend */}
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle className="text-lg">Keterangan</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-white">
                            <div className="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0 mt-0.5"></div>
                            <div>
                                <div className="font-semibold text-sm">Tersedia</div>
                                <div className="text-xs text-muted-foreground">Ruangan dapat digunakan</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 rounded-lg border border-blue-200 bg-blue-50">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex-shrink-0 mt-0.5"></div>
                            <div>
                                <div className="font-semibold text-sm">Menunggu</div>
                                <div className="text-xs text-muted-foreground">Booking menunggu konfirmasi</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 rounded-lg border border-yellow-200 bg-yellow-50">
                            <div className="w-6 h-6 rounded-full bg-yellow-500 flex-shrink-0 mt-0.5"></div>
                            <div>
                                <div className="font-semibold text-sm">Dipesan</div>
                                <div className="text-xs text-muted-foreground">Ruangan sudah dipesan</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 rounded-lg border border-red-200 bg-red-50">
                            <div className="w-6 h-6 rounded-full bg-red-500 flex-shrink-0 mt-0.5"></div>
                            <div>
                                <div className="font-semibold text-sm">Digunakan</div>
                                <div className="text-xs text-muted-foreground">Ruangan sedang digunakan</div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-300 bg-gray-50">
                            <AlertCircle className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <div className="font-semibold text-sm">Tanggal Lewat</div>
                                <div className="text-xs text-muted-foreground">Tidak dapat melakukan booking pada tanggal yang sudah lewat</div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 p-4 rounded-lg border-2 border-orange-300 bg-gradient-to-r from-orange-50 to-orange-100">
                            <Clock className="h-6 w-6 text-orange-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <div className="font-bold text-sm text-orange-900 mb-1">Jadwal Pembelajaran Otomatis</div>
                                <div className="text-sm text-orange-800">
                                    Setiap hari <strong>Senin - Jumat</strong>, ruangan otomatis ditandai sebagai <strong>"Pembelajaran / Kelas"</strong> dari pukul <strong>07:00 - 15:30</strong>.
                                    Jadwal ini merupakan jadwal sistem untuk pembelajaran reguler.
                                </div>
                                <div className="text-xs text-orange-700 mt-2 italic">
                                    💡 Ingin booking di jam tersebut? Hubungi admin untuk konfirmasi ketersediaan.
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default JadwalRuangan;