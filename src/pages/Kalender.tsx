import { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calendar as CalendarIcon, Clock, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

// Define type for booking
interface Booking {
  id: string;
  date: Date;
  room: string;
  event: string;
  time: string;
  participants: number;
  status: string;
}

const Kalender = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('date', { ascending: true });

      if (error) throw error;

      // Transform data to match Booking interface
      const transformedBookings: Booking[] = data.map(item => ({
        id: item.id,
        date: new Date(item.date),
        room: item.room_name || "Unknown Room",
        event: item.event_name || "Untitled Event",
        time: `${item.start_time} - ${item.end_time}`,
        participants: item.attendees || 0,
        status: item.status
      }));

      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings berdasarkan tanggal yang dipilih
  const selectedBookings = bookings.filter(
    (booking) =>
      selectedDate &&
      format(booking.date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
  );

  // Dapatkan tanggal yang sudah ada booking
  const bookedDates = bookings.map((booking) => booking.date);

  // Group bookings by date for calendar indicators
  const bookingsByDate = bookings.reduce((acc, booking) => {
    const dateStr = format(booking.date, 'yyyy-MM-dd');
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(booking);
    return acc;
  }, {} as Record<string, Booking[]>);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "rejected":
        return "bg-red-500/10 text-red-700 dark:text-red-400";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "Disetujui";
      case "pending":
        return "Menunggu";
      case "rejected":
        return "Ditolak";
      default:
        return status;
    }
  };

  // Custom day component to show booking indicators
  const CustomDay = ({ date, ...props }: any) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayBookings = bookingsByDate[dateStr] || [];
    
    return (
      <div
        {...props}
        className={cn(
          "relative w-full h-full flex flex-col items-center justify-center",
          props.className
        )}
      >
        <span>{date.getDate()}</span>
        {dayBookings.length > 0 && (
          <div className="flex flex-wrap justify-center gap-0.5 absolute bottom-0.5 left-0 right-0">
            {dayBookings.slice(0, 3).map((booking, index) => (
              <div 
                key={index} 
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  booking.status === "approved" && "bg-green-500",
                  booking.status === "pending" && "bg-yellow-500",
                  booking.status === "rejected" && "bg-red-500"
                )}
              />
            ))}
            {dayBookings.length > 3 && (
              <div className="text-[8px] text-muted-foreground">+{dayBookings.length - 3}</div>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto text-center py-8">
          <p>Loading calendar data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Kalender Ketersediaan Ruang</h1>
          <p className="text-lg text-muted-foreground">
            Cek jadwal penggunaan ruang dan rencanakan peminjaman Anda
          </p>
        </div>

        {/* Legend */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Keterangan Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                </div>
                <span className="text-sm">Tanggal dengan Booking</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor("approved")}>Disetujui</Badge>
                <span className="text-sm">- Booking dikonfirmasi</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor("pending")}>Menunggu</Badge>
                <span className="text-sm">- Menunggu persetujuan</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor("rejected")}>Ditolak</Badge>
                <span className="text-sm">- Booking ditolak</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar and Booking Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-primary" />
                Pilih Tanggal
              </CardTitle>
              <CardDescription>
                Klik tanggal untuk melihat detail booking
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={id}
                className="rounded-md border pointer-events-auto"
                modifiers={{
                  booked: bookedDates,
                }}
                modifiersStyles={{
                  booked: {
                    fontWeight: "bold",
                    color: "hsl(var(--primary))",
                  },
                }}
                components={{
                  Day: CustomDay,
                }}
              />
            </CardContent>
          </Card>

          {/* Booking Details */}
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedDate
                  ? format(selectedDate, "EEEE, dd MMMM yyyy", { locale: id })
                  : "Pilih Tanggal"}
              </CardTitle>
              <CardDescription>
                {selectedBookings.length > 0
                  ? `${selectedBookings.length} booking pada tanggal ini`
                  : "Tidak ada booking pada tanggal ini"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedBookings.length > 0 ? (
                <div className="space-y-4">
                  {selectedBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 border rounded-lg hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold text-lg">{booking.event}</h4>
                        <Badge className={getStatusColor(booking.status)}>
                          {getStatusText(booking.status)}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span>{booking.room}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <span>{booking.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          <span>{booking.participants} peserta</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
                    <CalendarIcon className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground mb-4">
                    Tidak ada booking pada tanggal ini
                  </p>
                  <Link to="/booking">
                    <Button>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      Ajukan Peminjaman
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* All Upcoming Bookings */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Semua Booking Mendatang</CardTitle>
            <CardDescription>Daftar lengkap peminjaman ruang yang dijadwalkan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bookings
                .sort((a, b) => a.date.getTime() - b.date.getTime())
                .map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{booking.event}</h4>
                        <Badge className={getStatusColor(booking.status)}>
                          {getStatusText(booking.status)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-3 w-3" />
                          {format(booking.date, "dd MMM yyyy", { locale: id })}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {booking.time}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {booking.room}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Kalender;