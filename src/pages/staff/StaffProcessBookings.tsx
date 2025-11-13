import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { sendBookingStatusEmail } from "@/lib/emailService";
import { notificationService } from "@/lib/notificationService";
import { toast } from "sonner";

// Definisikan tipe untuk Booking
interface Booking {
  id: string;
  title: string;
  requester: {
    id: string;
    name: string;
    role: "teacher" | "student" | "staff";
    email: string;
  };
  room: {
    id: string;
    name: string;
    type: string;
    capacity: number;
  };
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  participants: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  createdAt: string;
  updatedAt: string;
  notes?: string;
  rejectionReason?: string;
}

// Data awal untuk pemesanan
const initialBookings: Booking[] = [
  {
    id: "1",
    title: "Mathematics Extra Class",
    requester: {
      id: "t-025",
      name: "Siti Nurhaliza",
      role: "teacher",
      email: "siti@school.edu"
    },
    room: {
      id: "r-101",
      name: "Room 201",
      type: "Classroom",
      capacity: 30
    },
    date: "2023-06-20",
    startTime: "14:00",
    endTime: "16:00",
    purpose: "Extra mathematics class for grade 10 students preparing for exams",
    participants: 25,
    status: "pending",
    createdAt: "2023-06-15T09:30:00",
    updatedAt: "2023-06-15T09:30:00"
  },
  {
    id: "2",
    title: "Student Council Meeting",
    requester: {
      id: "s-112",
      name: "Budi Santoso",
      role: "student",
      email: "budi@school.edu"
    },
    room: {
      id: "r-201",
      name: "Meeting Room",
      type: "Meeting Room",
      capacity: 15
    },
    date: "2023-06-21",
    startTime: "13:00",
    endTime: "14:30",
    purpose: "Weekly student council meeting to discuss upcoming events",
    participants: 10,
    status: "pending",
    createdAt: "2023-06-16T10:15:00",
    updatedAt: "2023-06-16T10:15:00"
  },
  {
    id: "3",
    title: "Parent-Teacher Conference",
    requester: {
      id: "t-018",
      name: "Rudi Hartono",
      role: "teacher",
      email: "rudi@school.edu"
    },
    room: {
      id: "r-301",
      name: "Auditorium",
      type: "Auditorium",
      capacity: 200
    },
    date: "2023-06-22",
    startTime: "09:00",
    endTime: "12:00",
    purpose: "Quarterly parent-teacher conference for grade 11 students",
    participants: 80,
    status: "pending",
    createdAt: "2023-06-17T14:20:00",
    updatedAt: "2023-06-17T14:20:00"
  },
  {
    id: "4",
    title: "Science Club Presentation",
    requester: {
      id: "s-087",
      name: "Dewi Lestari",
      role: "student",
      email: "dewi@school.edu"
    },
    room: {
      id: "r-401",
      name: "Lab 301",
      type: "Science Lab",
      capacity: 25
    },
    date: "2023-06-23",
    startTime: "15:00",
    endTime: "16:30",
    purpose: "Science club end-of-semester project presentations",
    participants: 20,
    status: "pending",
    createdAt: "2023-06-18T11:45:00",
    updatedAt: "2023-06-18T11:45:00"
  }
];

const StaffProcessBookings = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [filter, setFilter] = useState<string>("pending");
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const [showRejectionModal, setShowRejectionModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    } else {
      fetchBookings();
    }
  }, [isAuthenticated, user, navigate]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform data to match Booking interface
      const transformedBookings: Booking[] = data.map(item => ({
        id: item.id,
        title: item.event_name || "Untitled Booking",
        requester: {
          id: item.user_id || "unknown",
          name: item.user_name || "Unknown User",
          role: "teacher", // This would need to be determined from user data
          email: item.user_email || ""
        },
        room: {
          id: item.room_id || "unknown",
          name: item.room_name || "Unknown Room",
          type: item.room_type || "Classroom",
          capacity: item.attendees || 0
        },
        date: item.date,
        startTime: item.start_time,
        endTime: item.end_time,
        purpose: item.event_description || "",
        participants: item.attendees || 0,
        status: item.status,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        notes: item.notes || "",
        rejectionReason: item.rejection_reason || ""
      }));

      setBookings(transformedBookings);
      setFilteredBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Terapkan filter saat berubah
  useEffect(() => {
    let result = [...bookings];

    if (filter !== "all") {
      result = result.filter(booking => booking.status === filter);
    }

    setFilteredBookings(result);
  }, [filter, bookings]);

  // Fungsi untuk menangani perubahan filter
  const handleFilterChange = (value: string) => {
    setFilter(value);
  };

  // Fungsi untuk menyetujui pemesanan
  const handleApproveBooking = async (id: string) => {
    try {
      // Get booking details first
      const booking = bookings.find(b => b.id === id);
      if (!booking) {
        toast.error('Booking not found');
        return;
      }

      const { error } = await supabase
        .from('bookings')
        .update({
          status: "approved",
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setBookings(bookings.map(booking =>
        booking.id === id
          ? { ...booking, status: "approved", updatedAt: new Date().toISOString() }
          : booking
      ));

      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking({
          ...selectedBooking,
          status: "approved",
          updatedAt: new Date().toISOString()
        });
      }

      // Send in-app notification to user
      try {
        await notificationService.createNotification({
          userId: booking.requester.id,
          type: 'booking_approved',
          title: 'Booking Disetujui',
          message: `Booking Anda untuk ${booking.room.name} pada ${booking.date} telah disetujui oleh staff.`,
          relatedId: id,
          relatedType: 'booking'
        });
      } catch (notifError) {
        console.error('Failed to create notification:', notifError);
      }

      // Send email notification to user
      try {
        const emailSent = await sendBookingStatusEmail({
          user_name: booking.requester.name,
          user_email: booking.requester.email,
          room_name: booking.room.name,
          booking_date: booking.date,
          start_time: booking.startTime,
          end_time: booking.endTime,
          event_name: booking.title,
          status: 'approved'
        });

        if (emailSent) {
          toast.success(`Booking approved and email sent to ${booking.requester.name}`);
        } else {
          toast.warning('Booking approved but email notification failed');
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        toast.warning('Booking approved but email notification failed');
      }
    } catch (error) {
      console.error('Error approving booking:', error);
      toast.error('Failed to approve booking');
    }
  };

  // Fungsi untuk menolak pemesanan
  const handleRejectBooking = async () => {
    if (!selectedBooking || !rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: "rejected",
          rejection_reason: rejectionReason,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedBooking.id);

      if (error) throw error;

      setBookings(bookings.map(booking =>
        booking.id === selectedBooking.id
          ? {
            ...booking,
            status: "rejected",
            rejectionReason: rejectionReason,
            updatedAt: new Date().toISOString()
          }
          : booking
      ));

      setSelectedBooking({
        ...selectedBooking,
        status: "rejected",
        rejectionReason: rejectionReason,
        updatedAt: new Date().toISOString()
      });

      // Send in-app notification to user
      try {
        await notificationService.createNotification({
          userId: selectedBooking.requester.id,
          type: 'booking_rejected',
          title: 'Booking Ditolak',
          message: `Booking Anda untuk ${selectedBooking.room.name} pada ${selectedBooking.date} telah ditolak oleh staff. Alasan: ${rejectionReason}`,
          relatedId: selectedBooking.id,
          relatedType: 'booking'
        });
      } catch (notifError) {
        console.error('Failed to create notification:', notifError);
      }

      // Send email notification to user
      try {
        const emailSent = await sendBookingStatusEmail({
          user_name: selectedBooking.requester.name,
          user_email: selectedBooking.requester.email,
          room_name: selectedBooking.room.name,
          booking_date: selectedBooking.date,
          start_time: selectedBooking.startTime,
          end_time: selectedBooking.endTime,
          event_name: selectedBooking.title,
          status: 'rejected',
          rejection_reason: rejectionReason
        });

        if (emailSent) {
          toast.success(`Booking rejected and email sent to ${selectedBooking.requester.name}`);
        } else {
          toast.warning('Booking rejected but email notification failed');
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        toast.warning('Booking rejected but email notification failed');
      }

      setRejectionReason("");
      setShowRejectionModal(false);
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error('Failed to reject booking');
    }
  };

  // Fungsi untuk membatalkan pemesanan
  const handleCancelBooking = async (id: string) => {
    if (confirm("Are you sure you want to cancel this booking?")) {
      try {
        const { error } = await supabase
          .from('bookings')
          .update({
            status: "cancelled",
            updated_at: new Date().toISOString()
          })
          .eq('id', id);

        if (error) throw error;

        setBookings(bookings.map(booking =>
          booking.id === id
            ? { ...booking, status: "cancelled", updatedAt: new Date().toISOString() }
            : booking
        ));

        if (selectedBooking && selectedBooking.id === id) {
          setSelectedBooking({
            ...selectedBooking,
            status: "cancelled",
            updatedAt: new Date().toISOString()
          });
        }

        alert("Booking cancelled successfully!");
      } catch (error) {
        console.error('Error cancelling booking:', error);
        alert("Failed to cancel booking");
      }
    }
  };

  // Fungsi untuk memformat tanggal
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Fungsi untuk memformat timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan status
  const getStatusColor = (status: Booking["status"]) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "approved": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (!isAuthenticated || user?.role !== "staff") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Process Bookings</h1>
        <p className="text-muted-foreground">Review and process new booking requests</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Daftar Pemesanan */}
        <div className="lg:w-2/3">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Booking Requests</CardTitle>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleFilterChange("all")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => handleFilterChange("pending")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "pending" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => handleFilterChange("approved")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "approved" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Approved
                  </button>
                  <button
                    onClick={() => handleFilterChange("rejected")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "rejected" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Rejected
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-gray-200">
                {loading ? (
                  <div className="p-8 text-center text-gray-500">
                    Loading booking requests...
                  </div>
                ) : filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedBooking?.id === booking.id ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <div className="flex justify-between">
                        <h3 className="font-medium">{booking.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <div>
                          <span className="text-gray-500">Requester:</span> {booking.requester.name}
                        </div>
                        <div>
                          <span className="text-gray-500">Room:</span> {booking.room.name}
                        </div>
                        <div>
                          <span className="text-gray-500">Date:</span> {formatDate(booking.date)}
                        </div>
                        <div>
                          <span className="text-gray-500">Time:</span> {booking.startTime} - {booking.endTime}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-2 truncate">{booking.purpose}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    No booking requests found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detail Pemesanan */}
        <div className="lg:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedBooking ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Title</h4>
                    <p className="font-medium">{selectedBooking.title}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Requester</h4>
                    <p>{selectedBooking.requester.name} ({selectedBooking.requester.role.charAt(0).toUpperCase() + selectedBooking.requester.role.slice(1)})</p>
                    <p className="text-sm text-gray-600">{selectedBooking.requester.email}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Room</h4>
                    <p>{selectedBooking.room.name} ({selectedBooking.room.type})</p>
                    <p className="text-sm text-gray-600">Capacity: {selectedBooking.room.capacity} people</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Date & Time</h4>
                    <p>{formatDate(selectedBooking.date)}</p>
                    <p>{selectedBooking.startTime} - {selectedBooking.endTime}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Purpose</h4>
                    <p>{selectedBooking.purpose}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Participants</h4>
                    <p>{selectedBooking.participants} people</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getStatusColor(selectedBooking.status)}`}>
                      {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                    </span>
                  </div>

                  {selectedBooking.rejectionReason && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Rejection Reason</h4>
                      <p className="text-red-600">{selectedBooking.rejectionReason}</p>
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Requested At</h4>
                    <p>{formatTimestamp(selectedBooking.createdAt)}</p>
                  </div>

                  {selectedBooking.updatedAt !== selectedBooking.createdAt && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Last Updated</h4>
                      <p>{formatTimestamp(selectedBooking.updatedAt)}</p>
                    </div>
                  )}

                  <div className="pt-4 space-y-2">
                    {selectedBooking.status === "pending" && (
                      <>
                        <Button
                          onClick={() => handleApproveBooking(selectedBooking.id)}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          Approve Booking
                        </Button>
                        <Button
                          onClick={() => setShowRejectionModal(true)}
                          variant="outline"
                          className="w-full text-red-600 border-red-300 hover:bg-red-50"
                        >
                          Reject Booking
                        </Button>
                      </>
                    )}

                    {selectedBooking.status === "approved" && (
                      <Button
                        onClick={() => handleCancelBooking(selectedBooking.id)}
                        variant="outline"
                        className="w-full"
                      >
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📋</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No Booking Selected</h3>
                  <p className="text-gray-500">Select a booking from the list to view its details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal untuk Penolakan */}
      {showRejectionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-md shadow-lg w-full max-w-md">
            <div className="p-6">
              <h3 className="text-lg font-medium mb-4">Reject Booking</h3>
              <p className="text-gray-600 mb-4">Please provide a reason for rejecting this booking request:</p>

              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter rejection reason..."
              />

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason("");
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectBooking}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Reject Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
      </div>
    </div>
  );
};

export default StaffProcessBookings;