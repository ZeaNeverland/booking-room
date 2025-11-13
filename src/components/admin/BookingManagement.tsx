import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { notificationService } from "@/lib/notificationService";
import { sendBookingStatusEmail } from "@/lib/emailService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Search, Calendar, Clock, User, Building, Edit, Check, X, CheckCircle, Trash } from "lucide-react";
import { Booking } from "@/types";
import { toast } from "sonner";

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // State for new booking form
  const [newBooking, setNewBooking] = useState<Omit<Booking, "id" | "createdAt" | "updatedAt">>({
    userId: "",
    userName: "",
    roomId: "",
    roomName: "",
    date: "",
    startTime: "",
    endTime: "",
    status: "pending",
    purpose: "",
    attendees: 1
  });

  // State for edit booking form
  const [editBooking, setEditBooking] = useState<Booking>({
    id: "",
    userId: "",
    userName: "",
    roomId: "",
    roomName: "",
    date: "",
    startTime: "",
    endTime: "",
    status: "pending",
    purpose: "",
    attendees: 1,
    createdAt: "",
    updatedAt: ""
  });

  // Fetch bookings from Supabase
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      // Log to check what we're fetching
      console.log("Fetching bookings from Supabase...");

      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log("Bookings fetched:", data);
      
      // Transform data with proper null checking
      const transformedBookings = (data || []).map((item: any) => ({
        id: item.id,
        userId: item.user_id || '',
        userName: item.user_name || '',
        roomId: item.room_id || '',
        roomName: item.room_name || '',
        date: item.date || '',
        startTime: item.start_time || '',
        endTime: item.end_time || '',
        status: item.status || 'pending',
        purpose: item.purpose || '',
        attendees: item.attendees || 1,
        createdAt: item.created_at || '',
        updatedAt: item.updated_at || ''
      }));
      
      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(`Failed to fetch bookings: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings based on search term and status
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch =
      (booking.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (booking.roomName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (booking.purpose || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Handle adding new booking
  const handleAddBooking = async () => {
    if (!newBooking.userName || !newBooking.roomName || !newBooking.date) {
      alert("Please fill in required fields");
      return;
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert([
          {
            user_id: newBooking.userId,
            user_name: newBooking.userName,
            room_id: newBooking.roomId,
            room_name: newBooking.roomName,
            date: newBooking.date,
            start_time: newBooking.startTime,
            end_time: newBooking.endTime,
            status: newBooking.status,
            purpose: newBooking.purpose,
            attendees: newBooking.attendees,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();

      if (error) throw error;

      // Add new booking to local state
      if (data && data.length > 0) {
        const booking: Booking = {
          id: data[0].id,
          userId: data[0].user_id,
          userName: data[0].user_name,
          roomId: data[0].room_id,
          roomName: data[0].room_name,
          date: data[0].date,
          startTime: data[0].start_time,
          endTime: data[0].end_time,
          status: data[0].status,
          purpose: data[0].purpose,
          attendees: data[0].attendees,
          createdAt: data[0].created_at,
          updatedAt: data[0].updated_at
        };
        setBookings([booking, ...bookings]);
      }

      resetNewBookingForm();
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error adding booking:', error);
      alert('Failed to add booking');
    }
  };

  // Handle starting edit process
  const handleStartEdit = (booking: Booking) => {
    setEditBooking({ ...booking });
    setSelectedBooking(booking);
    setIsEditDialogOpen(true);
  };

  // Handle saving edited booking
  const handleSaveEdit = async () => {
    if (!editBooking.userName || !editBooking.roomName || !editBooking.date) {
      alert("Please fill in required fields");
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          user_id: editBooking.userId,
          user_name: editBooking.userName,
          room_id: editBooking.roomId,
          room_name: editBooking.roomName,
          date: editBooking.date,
          start_time: editBooking.startTime,
          end_time: editBooking.endTime,
          status: editBooking.status,
          purpose: editBooking.purpose,
          attendees: editBooking.attendees,
          updated_at: new Date().toISOString()
        })
        .eq('id', editBooking.id);

      if (error) throw error;

      // Update local state
      setBookings(bookings.map(booking =>
        booking.id === editBooking.id ? { ...editBooking, updatedAt: new Date().toISOString() } : booking
      ));
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking');
    }
  };

  // Handle deleting booking
  const handleDeleteBooking = async (id: string) => {
    if (confirm("Are you sure you want to delete this booking?")) {
      try {
        const { error } = await supabase
          .from('bookings')
          .delete()
          .eq('id', id);

        if (error) throw error;

        // Update local state
        setBookings(bookings.filter(booking => booking.id !== id));
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('Failed to delete booking');
      }
    }
  };

  // Handle changing booking status
  const handleStatusChange = async (id: string, newStatus: Booking["status"]) => {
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
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setBookings(bookings.map(booking =>
        booking.id === id ? { ...booking, status: newStatus, updatedAt: new Date().toISOString() } : booking
      ));

      // Send notification to user (in-app)
      if (newStatus === 'approved' || newStatus === 'rejected') {
        try {
          await notificationService.createNotification({
            userId: booking.userId,
            type: newStatus === 'approved' ? 'success' : 'error',
            title: `Booking ${newStatus === 'approved' ? 'Disetujui' : 'Ditolak'}`,
            message: `Booking Anda untuk ${booking.roomName} pada ${booking.date} telah ${newStatus === 'approved' ? 'disetujui' : 'ditolak'}.`
          });
        } catch (notifError) {
          console.error('Failed to create notification:', notifError);
        }

        // Send email notification to user
        try {
          const emailSent = await sendBookingStatusEmail({
            user_name: booking.userName,
            user_email: booking.userId, // Assuming userId contains email, adjust if needed
            room_name: booking.roomName,
            booking_date: booking.date,
            start_time: booking.startTime,
            end_time: booking.endTime,
            event_name: booking.purpose,
            status: newStatus as 'approved' | 'rejected'
          });

          if (emailSent) {
            toast.success(`Status updated and email sent to ${booking.userName}`);
          } else {
            toast.warning(`Status updated but email notification failed`);
          }
        } catch (emailError) {
          console.error('Failed to send email:', emailError);
          toast.warning('Status updated but email notification failed');
        }
      } else {
        toast.success('Booking status updated');
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast.error('Failed to update booking status');
    }
  };

  // Reset new booking form
  const resetNewBookingForm = () => {
    setNewBooking({
      userId: "",
      userName: "",
      roomId: "",
      roomName: "",
      date: "",
      startTime: "",
      endTime: "",
      status: "pending",
      purpose: "",
      attendees: 1
    });
  };

  // Get status badge color
  const getStatusBadge = (status: Booking["status"]) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500">Approved</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case "rejected":
        return <Badge className="bg-red-500">Rejected</Badge>;
      case "completed":
        return <Badge className="bg-blue-500">Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-500">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Booking Management</h1>
          <p className="text-lg text-muted-foreground mt-2">Manage all room bookings</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetNewBookingForm()} size="lg" className="h-12 px-6">
              <Plus className="h-5 w-5 mr-2" />
              Add Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">Add New Booking</DialogTitle>
              <DialogDescription className="text-base">
                Create a new room booking for a user.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="userName" className="text-right text-base">
                  User Name
                </Label>
                <div className="col-span-3">
                  <Input
                    id="userName"
                    value={newBooking.userName}
                    onChange={(e) => setNewBooking({ ...newBooking, userName: e.target.value })}
                    placeholder="Enter user name"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="roomName" className="text-right text-base">
                  Room Name
                </Label>
                <div className="col-span-3">
                  <Input
                    id="roomName"
                    value={newBooking.roomName}
                    onChange={(e) => setNewBooking({ ...newBooking, roomName: e.target.value })}
                    placeholder="Enter room name"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right text-base">
                  Date
                </Label>
                <div className="col-span-3">
                  <Input
                    id="date"
                    type="date"
                    value={newBooking.date}
                    onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="startTime" className="text-right text-base">
                  Start Time
                </Label>
                <div className="col-span-3">
                  <Input
                    id="startTime"
                    type="time"
                    value={newBooking.startTime}
                    onChange={(e) => setNewBooking({ ...newBooking, startTime: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="endTime" className="text-right text-base">
                  End Time
                </Label>
                <div className="col-span-3">
                  <Input
                    id="endTime"
                    type="time"
                    value={newBooking.endTime}
                    onChange={(e) => setNewBooking({ ...newBooking, endTime: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="purpose" className="text-right text-base">
                  Purpose
                </Label>
                <div className="col-span-3">
                  <Input
                    id="purpose"
                    value={newBooking.purpose}
                    onChange={(e) => setNewBooking({ ...newBooking, purpose: e.target.value })}
                    placeholder="Enter booking purpose"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="attendees" className="text-right text-base">
                  Attendees
                </Label>
                <div className="col-span-3">
                  <Input
                    id="attendees"
                    type="number"
                    min="1"
                    value={newBooking.attendees}
                    onChange={(e) => setNewBooking({ ...newBooking, attendees: parseInt(e.target.value) || 1 })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right text-base">
                  Status
                </Label>
                <div className="col-span-3">
                  <Select
                    value={newBooking.status}
                    onValueChange={(value) => setNewBooking({ ...newBooking, status: value as Booking["status"] })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} size="lg" className="h-12 px-6">
                Cancel
              </Button>
              <Button onClick={handleAddBooking} size="lg" className="h-12 px-6">Add Booking</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl">Filters</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-base"
              />
            </div>
          </div>
          <div className="w-[200px]">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bookings Table */}
      <Card className="shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl">Bookings</CardTitle>
          <CardDescription className="text-base">
            List of all room bookings in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
              <Button onClick={fetchBookings} variant="outline" size="sm" className="ml-4">
                Retry
              </Button>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base py-4">User</TableHead>
                <TableHead className="text-base py-4">Room</TableHead>
                <TableHead className="text-base py-4">Date & Time</TableHead>
                <TableHead className="text-base py-4">Purpose</TableHead>
                <TableHead className="text-base py-4">Attendees</TableHead>
                <TableHead className="text-base py-4">Status</TableHead>
                <TableHead className="text-base py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-base">
                    Loading bookings...
                  </TableCell>
                </TableRow>
              ) : filteredBookings.length > 0 ? (
                filteredBookings.map((booking) => (
                  <TableRow key={booking.id} className="text-base">
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{booking.userName}</div>
                          <div className="text-sm text-muted-foreground">{booking.userId}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <Building className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{booking.roomName}</div>
                          <div className="text-sm text-muted-foreground">{booking.roomId}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{booking.date}</div>
                          <div className="text-sm text-muted-foreground">
                            {booking.startTime} - {booking.endTime}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                        <span>{booking.purpose}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">{booking.attendees}</TableCell>
                    <TableCell className="py-4">{getStatusBadge(booking.status)}</TableCell>
                    <TableCell className="py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-10 w-10 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleStartEdit(booking)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          {booking.status === "pending" && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusChange(booking.id, "approved")}>
                                <Check className="h-4 w-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(booking.id, "rejected")}>
                                <X className="h-4 w-4 mr-2" />
                                Reject
                              </DropdownMenuItem>
                            </>
                          )}
                          {booking.status === "approved" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(booking.id, "completed")}>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Mark as Completed
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDeleteBooking(booking.id)}
                          >
                            <Trash className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-base">
                    No bookings found
                    <div className="text-sm text-muted-foreground mt-2">
                      {bookings.length === 0
                        ? "No bookings in database"
                        : "No bookings match current filters"}
                    </div>
                    <Button onClick={fetchBookings} variant="outline" size="sm" className="mt-2">
                      Refresh
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Booking Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Edit Booking</DialogTitle>
            <DialogDescription className="text-base">
              Update the details of this booking.
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-userName" className="text-right text-base">
                  User Name
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-userName"
                    value={editBooking.userName}
                    onChange={(e) => setEditBooking({ ...editBooking, userName: e.target.value })}
                    placeholder="Enter user name"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-roomName" className="text-right text-base">
                  Room Name
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-roomName"
                    value={editBooking.roomName}
                    onChange={(e) => setEditBooking({ ...editBooking, roomName: e.target.value })}
                    placeholder="Enter room name"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-date" className="text-right text-base">
                  Date
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-date"
                    type="date"
                    value={editBooking.date}
                    onChange={(e) => setEditBooking({ ...editBooking, date: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-startTime" className="text-right text-base">
                  Start Time
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-startTime"
                    type="time"
                    value={editBooking.startTime}
                    onChange={(e) => setEditBooking({ ...editBooking, startTime: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-endTime" className="text-right text-base">
                  End Time
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-endTime"
                    type="time"
                    value={editBooking.endTime}
                    onChange={(e) => setEditBooking({ ...editBooking, endTime: e.target.value })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-purpose" className="text-right text-base">
                  Purpose
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-purpose"
                    value={editBooking.purpose}
                    onChange={(e) => setEditBooking({ ...editBooking, purpose: e.target.value })}
                    placeholder="Enter booking purpose"
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-attendees" className="text-right text-base">
                  Attendees
                </Label>
                <div className="col-span-3">
                  <Input
                    id="edit-attendees"
                    type="number"
                    min="1"
                    value={editBooking.attendees}
                    onChange={(e) => setEditBooking({ ...editBooking, attendees: parseInt(e.target.value) || 1 })}
                    className="h-12 text-base"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-status" className="text-right text-base">
                  Status
                </Label>
                <div className="col-span-3">
                  <Select
                    value={editBooking.status}
                    onValueChange={(value) => setEditBooking({ ...editBooking, status: value as Booking["status"] })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} size="lg" className="h-12 px-6">
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} size="lg" className="h-12 px-6">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingManagement;