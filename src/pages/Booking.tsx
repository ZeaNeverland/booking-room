import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

// Type definitions
interface BookingFormData {
    userName: string;
    userEmail: string;
    userPhone: string;
    organization: string;
    roomName: string;
    eventName: string;
    eventDescription: string;
    attendees: number | null;
    date: string;
    startTime: string;
    endTime: string;
}

interface FormErrors {
    userName?: string;
    userEmail?: string;
    userPhone?: string;
    roomName?: string;
    eventName?: string;
    attendees?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
}

interface Room {
    id: string;
    name: string;
    description?: string;
    created_at?: string;
}

const BookingForm: React.FC = () => {
    // Form state
    const [formData, setFormData] = useState<BookingFormData>({
        userName: '',
        userEmail: '',
        userPhone: '',
        organization: '',
        roomName: '',
        eventName: '',
        eventDescription: '',
        attendees: null,
        date: '',
        startTime: '',
        endTime: ''
    });

    // Error state
    const [errors, setErrors] = useState<FormErrors>({});

    // Success state
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Loading state for form submission
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Rooms data
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);

    const { toast } = useToast();

    // Get day name helper
    const getDayInfo = (dateString: string) => {
        if (!dateString) return { isWeekend: false, dayName: '' };

        const date = new Date(dateString);
        const dayOfWeek = date.getDay();
        const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

        return {
            isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
            dayName: dayNames[dayOfWeek],
            minTime: (dayOfWeek >= 1 && dayOfWeek <= 5) ? '15:30' : '00:00'
        };
    };

    // Generate booking number
    const generateBookingNumber = () => {
        const timestamp = Date.now().toString(36);
        const randomStr = Math.random().toString(36).substring(2, 5);
        return `BK-${timestamp}-${randomStr}`.toUpperCase();
    };

    // Fetch rooms from Supabase with timeout and limit
    const fetchRooms = async () => {
        try {
            setLoading(true);

            // Add timeout for better performance
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

            // Fetch rooms from rooms table with limit
            const { data: roomsData, error: roomsError } = await supabase
                .from('rooms')
                .select('*')
                .order('name')
                .limit(100); // Limit to 100 rooms

            clearTimeout(timeoutId);

            if (roomsError) {
                console.error('Supabase error:', roomsError);
                throw roomsError;
            }

            console.log('Fetched rooms data:', roomsData); // Debug log

            // Set rooms data directly since the structure matches our interface
            const roomsList: Room[] = roomsData || [];
            setRooms(roomsList);

            console.log(`Loaded ${roomsList.length} rooms`); // Debug log

            if (roomsList.length > 0) {
                toast({
                    title: "Berhasil",
                    description: `${roomsList.length} ruangan berhasil dimuat.`,
                });
            }

        } catch (error: any) {
            console.error('Error fetching rooms:', error);
            if (error.name === 'AbortError') {
                toast({
                    title: "Timeout",
                    description: "Permintaan memuat ruangan terlalu lama. Silakan coba lagi.",
                    variant: "destructive"
                });
            } else {
                const errorMessage = error instanceof Error ? error.message : 'Silakan coba lagi.';
                toast({
                    title: "Error",
                    description: `Gagal memuat data ruangan: ${errorMessage}`,
                    variant: "destructive"
                });
            }
        } finally {
            setLoading(false);
        }
    };

    // Set minimum date to today
    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        setFormData(prev => ({ ...prev, date: today }));

        // Fetch rooms from database
        fetchRooms();
    }, [toast]);

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error when user starts typing
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    // Handle select changes
    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error when user makes a selection
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    // Validate form
    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Required fields validation
        if (!formData.userName.trim()) newErrors.userName = 'Nama lengkap wajib diisi';
        if (!formData.userEmail.trim()) {
            newErrors.userEmail = 'Email wajib diisi';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.userEmail)) {
            newErrors.userEmail = 'Format email tidak valid';
        }
        if (!formData.userPhone.trim()) newErrors.userPhone = 'Nomor telepon wajib diisi';
        if (!formData.roomName) newErrors.roomName = 'Nama ruangan wajib dipilih';
        if (!formData.eventName.trim()) newErrors.eventName = 'Nama acara wajib diisi';
        if (!formData.attendees) {
            newErrors.attendees = 'Jumlah peserta wajib diisi';
        }
        if (!formData.date) newErrors.date = 'Tanggal wajib dipilih';
        if (!formData.startTime) newErrors.startTime = 'Waktu mulai wajib diisi';
        if (!formData.endTime) {
            newErrors.endTime = 'Waktu selesai wajib diisi';
        } else if (formData.startTime && formData.startTime >= formData.endTime) {
            newErrors.endTime = 'Waktu selesai harus setelah waktu mulai';
        }

        // Validasi jam booking berdasarkan hari
        if (formData.date && formData.startTime) {
            const bookingDate = new Date(formData.date);
            const dayOfWeek = bookingDate.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu

            // Jika hari kerja (Senin-Jumat)
            if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                const [hours, minutes] = formData.startTime.split(':').map(Number);
                const startTimeInMinutes = hours * 60 + minutes;
                const minTimeInMinutes = 15 * 60 + 30; // 15:30

                if (startTimeInMinutes < minTimeInMinutes) {
                    newErrors.startTime = 'Pada hari kerja (Senin-Jumat), booking hanya dapat dilakukan mulai jam 15:30';
                }
            }
            // Sabtu dan Minggu bebas, tidak ada pembatasan jam
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (validateForm()) {
            try {
                setIsSubmitting(true);

                // Prepare data for database
                const bookingData = {
                    user_name: formData.userName,
                    user_email: formData.userEmail,
                    user_phone: formData.userPhone,
                    organization: formData.organization || null,
                    room_name: formData.roomName,
                    event_name: formData.eventName,
                    event_description: formData.eventDescription || null,
                    attendees: formData.attendees,
                    date: formData.date, // Perbaikan: ganti booking_date menjadi date
                    start_time: formData.startTime,
                    end_time: formData.endTime,
                    status: 'pending',
                    booking_number: generateBookingNumber() // Tambahkan booking number
                };

                console.log('Submitting booking:', bookingData);

                // Insert data into Supabase
                const { data, error } = await supabase
                    .from('bookings')
                    .insert([bookingData])
                    .select();

                if (error) {
                    console.error('Supabase error:', error);
                    throw error;
                }

                console.log('Booking created:', data);

                // Show success message
                setIsSubmitted(true);
                toast({
                    title: "Berhasil",
                    description: "Pemesanan ruangan berhasil dikirim! Kami akan mengirimkan konfirmasi ke email Anda.",
                });

                // Reset form after submission
                setTimeout(() => {
                    setFormData({
                        userName: '',
                        userEmail: '',
                        userPhone: '',
                        organization: '',
                        roomName: '',
                        eventName: '',
                        eventDescription: '',
                        attendees: null,
                        date: new Date().toISOString().split('T')[0],
                        startTime: '',
                        endTime: ''
                    });
                    setIsSubmitted(false);
                }, 3000);
            } catch (error: unknown) {
                console.error('Error submitting form:', error);
                const errorMessage = error instanceof Error ? error.message : 'Silakan coba lagi.';
                toast({
                    title: "Error",
                    description: `Gagal mengirim pemesanan: ${errorMessage}`,
                    variant: "destructive"
                });
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    return (
        <div className="container py-8">
            <div className="max-w-4xl mx-auto">
                <Card className="shadow-lg">
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl text-primary">Formulir Pemesanan Ruangan</CardTitle>
                        <CardDescription>
                            Silakan lengkapi formulir di bawah ini untuk memesan ruangan
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* User Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="userName">Nama Lengkap *</Label>
                                    <Input
                                        id="userName"
                                        name="userName"
                                        value={formData.userName}
                                        onChange={handleChange}
                                        className={errors.userName ? 'border-red-500' : ''}
                                    />
                                    {errors.userName && <p className="text-sm text-red-500">{errors.userName}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="userEmail">Email *</Label>
                                    <Input
                                        type="email"
                                        id="userEmail"
                                        name="userEmail"
                                        value={formData.userEmail}
                                        onChange={handleChange}
                                        className={errors.userEmail ? 'border-red-500' : ''}
                                    />
                                    {errors.userEmail && <p className="text-sm text-red-500">{errors.userEmail}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="userPhone">Nomor Telepon *</Label>
                                    <Input
                                        type="tel"
                                        id="userPhone"
                                        name="userPhone"
                                        value={formData.userPhone}
                                        onChange={handleChange}
                                        className={errors.userPhone ? 'border-red-500' : ''}
                                    />
                                    {errors.userPhone && <p className="text-sm text-red-500">{errors.userPhone}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="organization">Organisasi/Perusahaan</Label>
                                    <Input
                                        id="organization"
                                        name="organization"
                                        value={formData.organization}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Room Information */}
                            <div className="space-y-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-lg font-semibold">Informasi Ruangan</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="roomName">Pilih Ruangan *</Label>
                                        <Select
                                            value={formData.roomName}
                                            onValueChange={(value) => handleSelectChange('roomName', value)}
                                            disabled={loading}
                                        >
                                            <SelectTrigger className={errors.roomName ? 'border-red-500' : ''}>
                                                <SelectValue placeholder={loading ? "Memuat ruangan..." : "Pilih ruangan"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {rooms.length === 0 ? (
                                                    <SelectItem value="no-rooms" disabled>
                                                        Tidak ada ruangan tersedia
                                                    </SelectItem>
                                                ) : (
                                                    rooms.map(room => (
                                                        <SelectItem key={room.id} value={room.name}>
                                                            {room.name} {room.description ? `- ${room.description}` : ''}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.roomName && <p className="text-sm text-red-500">{errors.roomName}</p>}
                                        {rooms.length > 0 && (
                                            <p className="text-xs text-gray-500">
                                                {rooms.length} ruangan tersedia
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="attendees">Jumlah Peserta *</Label>
                                        <Input
                                            type="number"
                                            id="attendees"
                                            name="attendees"
                                            min="1"
                                            value={formData.attendees || ''}
                                            onChange={handleChange}
                                            className={errors.attendees ? 'border-red-500' : ''}
                                        />
                                        {errors.attendees && <p className="text-sm text-red-500">{errors.attendees}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Event Information */}
                            <div className="space-y-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-lg font-semibold">Informasi Acara</h3>

                                <div className="space-y-2">
                                    <Label htmlFor="eventName">Nama Acara *</Label>
                                    <Input
                                        id="eventName"
                                        name="eventName"
                                        value={formData.eventName}
                                        onChange={handleChange}
                                        className={errors.eventName ? 'border-red-500' : ''}
                                    />
                                    {errors.eventName && <p className="text-sm text-red-500">{errors.eventName}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="eventDescription">Deskripsi Acara</Label>
                                    <Textarea
                                        id="eventDescription"
                                        name="eventDescription"
                                        value={formData.eventDescription}
                                        onChange={handleChange}
                                        rows={3}
                                    />
                                </div>
                            </div>

                            {/* Date and Time */}
                            <div className="space-y-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-lg font-semibold">Tanggal dan Waktu</h3>

                                {/* Informasi Aturan Jam Booking */}
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                                    <p className="text-sm text-blue-800">
                                        <strong>ℹ️ Aturan Jam Booking:</strong>
                                    </p>
                                    <ul className="text-sm text-blue-700 mt-2 space-y-1 ml-4 list-disc">
                                        <li><strong>Senin - Jumat:</strong> Booking hanya dapat dilakukan mulai jam <strong>15:30</strong> (setelah jam pembelajaran)</li>
                                        <li><strong>Sabtu - Minggu:</strong> Bebas booking kapan saja</li>
                                    </ul>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="date">Tanggal *</Label>
                                        <Input
                                            type="date"
                                            id="date"
                                            name="date"
                                            min={new Date().toISOString().split('T')[0]}
                                            value={formData.date}
                                            onChange={handleChange}
                                            className={errors.date ? 'border-red-500' : ''}
                                        />
                                        {errors.date && <p className="text-sm text-red-500">{errors.date}</p>}
                                        {formData.date && (
                                            <p className="text-xs text-gray-600">
                                                📅 <strong>{getDayInfo(formData.date).dayName}</strong>
                                                {getDayInfo(formData.date).isWeekend ? (
                                                    <span className="text-green-600 ml-1">✓ Bebas booking kapan saja</span>
                                                ) : (
                                                    <span className="text-orange-600 ml-1">⚠️ Booking mulai 15:30</span>
                                                )}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="startTime">Waktu Mulai *</Label>
                                        <Input
                                            type="time"
                                            id="startTime"
                                            name="startTime"
                                            min={formData.date ? getDayInfo(formData.date).minTime : undefined}
                                            value={formData.startTime}
                                            onChange={handleChange}
                                            className={errors.startTime ? 'border-red-500' : ''}
                                        />
                                        {errors.startTime && <p className="text-sm text-red-500">{errors.startTime}</p>}
                                        {formData.date && !getDayInfo(formData.date).isWeekend && (
                                            <p className="text-xs text-orange-600">
                                                Minimal jam 15:30
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="endTime">Waktu Selesai *</Label>
                                        <Input
                                            type="time"
                                            id="endTime"
                                            name="endTime"
                                            value={formData.endTime}
                                            onChange={handleChange}
                                            className={errors.endTime ? 'border-red-500' : ''}
                                        />
                                        {errors.endTime && <p className="text-sm text-red-500">{errors.endTime}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-center">
                                <Button
                                    type="submit"
                                    size="lg"
                                    className="w-full md:w-1/2"
                                    disabled={isSubmitting || isSubmitted}
                                >
                                    {isSubmitting ? "Mengirim..." : isSubmitted ? "Terkirim!" : "Kirim Pemesanan"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default BookingForm;