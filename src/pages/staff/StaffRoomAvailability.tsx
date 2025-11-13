import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Plus } from "lucide-react";

// Definisikan tipe untuk Room
interface Room {
  id: string;
  name: string;
  type: "Classroom" | "Laboratory" | "Library" | "Auditorium" | "Computer Lab" | "Science Lab" | "Meeting Room";
  capacity: number;
  floor: number;
  building: string;
  facilities: string[];
  image?: string;
}

// Definisikan tipe untuk Booking
interface Booking {
  id: string;
  title: string;
  roomId: string;
  roomName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  bookedBy: string;
  status: "confirmed" | "pending" | "cancelled";
}

// Definisikan tipe untuk TimeSlot
interface TimeSlot {
  time: string;
  available: boolean;
  bookingId?: string;
  bookingTitle?: string;
}

// Data awal untuk ruangan
const initialRooms: Room[] = [
  {
    id: "1",
    name: "Room 101",
    type: "Classroom",
    capacity: 30,
    floor: 1,
    building: "Main Building",
    facilities: ["Projector", "Whiteboard", "AC"],
    image: "https://images.unsplash.com/photo-1581074840583-15aa2d6cec0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
  },
  {
    id: "2",
    name: "Room 201",
    type: "Classroom",
    capacity: 35,
    floor: 2,
    building: "Main Building",
    facilities: ["Projector", "Whiteboard", "AC", "Sound System"],
    image: "https://images.unsplash.com/photo-1580584126903-c17d41830450?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
  },
  {
    id: "3",
    name: "Lab 301",
    type: "Science Lab",
    capacity: 25,
    floor: 3,
    building: "Science Building",
    facilities: ["Lab Equipment", "Safety Gear", "Demonstration Table"],
    image: "https://images.unsplash.com/photo-1580584126903-c17d41830450?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
  },
  {
    id: "4",
    name: "Computer Lab A",
    type: "Computer Lab",
    capacity: 24,
    floor: 1,
    building: "Technology Building",
    facilities: ["Computers", "Projector", "Whiteboard", "Internet"],
    image: "https://images.unsplash.com/photo-1542626991-a2f572c3a30f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
  },
  {
    id: "5",
    name: "Auditorium",
    type: "Auditorium",
    capacity: 200,
    floor: 1,
    building: "Main Building",
    facilities: ["Stage", "Sound System", "Projector", "Seating"],
    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
  },
  {
    id: "6",
    name: "Meeting Room",
    type: "Meeting Room",
    capacity: 15,
    floor: 2,
    building: "Admin Building",
    facilities: ["Table", "Chairs", "Projector", "Whiteboard"],
    image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1180&q=80"
  }
];

// Data awal untuk pemesanan
const initialBookings: Booking[] = [
  {
    id: "1",
    title: "Mathematics Class",
    roomId: "1",
    roomName: "Room 101",
    date: "2023-06-19",
    startTime: "08:00",
    endTime: "09:30",
    purpose: "Regular mathematics class for grade 10",
    bookedBy: "Ahmad Wijaya",
    status: "confirmed"
  },
  {
    id: "2",
    title: "Physics Lab",
    roomId: "3",
    roomName: "Lab 301",
    date: "2023-06-19",
    startTime: "10:00",
    endTime: "11:30",
    purpose: "Physics experiment session",
    bookedBy: "Siti Nurhaliza",
    status: "confirmed"
  },
  {
    id: "3",
    title: "Computer Class",
    roomId: "4",
    roomName: "Computer Lab A",
    date: "2023-06-19",
    startTime: "13:00",
    endTime: "14:30",
    purpose: "Computer science practical",
    bookedBy: "Rudi Hartono",
    status: "confirmed"
  },
  {
    id: "4",
    title: "Staff Meeting",
    roomId: "6",
    roomName: "Meeting Room",
    date: "2023-06-19",
    startTime: "15:00",
    endTime: "16:30",
    purpose: "Weekly staff meeting",
    bookedBy: "Dewi Lestari",
    status: "confirmed"
  },
  {
    id: "5",
    title: "School Assembly",
    roomId: "5",
    roomName: "Auditorium",
    date: "2023-06-19",
    startTime: "09:00",
    endTime: "10:00",
    purpose: "Weekly school assembly",
    bookedBy: "Principal",
    status: "confirmed"
  }
];

// Time slots untuk setiap hari
const timeSlots = [
  "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00"
];

const StaffRoomAvailability = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomAvailability, setRoomAvailability] = useState<{ [roomId: string]: TimeSlot[] }>({});
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState<boolean>(false);
  const [newRoom, setNewRoom] = useState<Omit<Room, "id">>({
    name: "",
    type: "Classroom",
    capacity: 30,
    floor: 1,
    building: "",
    facilities: [],
    image: ""
  });
  const [facilityInput, setFacilityInput] = useState<string>("");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    } else {
      fetchRoomsAndBookings();
    }
  }, [isAuthenticated, user, navigate]);

  const fetchRoomsAndBookings = async () => {
    try {
      setLoading(true);

      // Fetch rooms
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('*')
        .order('name');

      if (roomsError) throw roomsError;

      // Transform rooms data
      const transformedRooms: Room[] = roomsData.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type as Room["type"],
        capacity: item.capacity,
        floor: item.floor,
        building: item.building,
        facilities: item.facilities ? JSON.parse(item.facilities) : [],
        image: item.image
      }));

      setRooms(transformedRooms);

      // Fetch bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .order('date', { ascending: true });

      if (bookingsError) throw bookingsError;

      // Transform bookings data
      const transformedBookings: Booking[] = bookingsData.map(item => ({
        id: item.id,
        title: item.event_name || "Untitled Booking",
        roomId: item.room_id || "unknown",
        roomName: item.room_name || "Unknown Room",
        date: item.date,
        startTime: item.start_time,
        endTime: item.end_time,
        purpose: item.event_description || "",
        bookedBy: item.user_name || "Unknown User",
        status: item.status as Booking["status"]
      }));

      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate room availability data
  useEffect(() => {
    const availability: { [roomId: string]: TimeSlot[] } = {};

    rooms.forEach(room => {
      const slots: TimeSlot[] = timeSlots.map(time => {
        const booking = bookings.find(b =>
          b.roomId === room.id &&
          b.date === selectedDate &&
          b.startTime <= time &&
          b.endTime > time
        );

        return {
          time,
          available: !booking,
          bookingId: booking?.id,
          bookingTitle: booking?.title
        };
      });

      availability[room.id] = slots;
    });

    setRoomAvailability(availability);
  }, [rooms, bookings, selectedDate]);

  // Filter rooms based on selected filter
  const filteredRooms = filter === "all"
    ? rooms
    : rooms.filter(room => room.type === filter);

  // Function to get room availability status
  const getRoomAvailabilityStatus = (roomId: string) => {
    const slots = roomAvailability[roomId] || [];
    const availableSlots = slots.filter(slot => slot.available).length;
    const totalSlots = slots.length;

    if (availableSlots === totalSlots) return "available";
    if (availableSlots === 0) return "fully-booked";
    return "partially-booked";
  };

  // Function to get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "partially-booked": return "bg-yellow-100 text-yellow-800";
      case "fully-booked": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Function to get room type icon
  const getRoomTypeIcon = (type: Room["type"]) => {
    switch (type) {
      case "Classroom": return "🏫";
      case "Laboratory": return "🔬";
      case "Library": return "📚";
      case "Auditorium": return "🎭";
      case "Computer Lab": return "💻";
      case "Science Lab": return "🧪";
      case "Meeting Room": return "👥";
      default: return "🏢";
    }
  };

  // Function to handle date change
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
    setSelectedRoom(null);
  };

  // Function to handle booking a time slot
  const handleBookSlot = (roomId: string, time: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    alert(`Booking ${room.name} at ${time} on ${selectedDate}`);
    // In a real app, this would open a booking form or redirect to booking page
  };

  // Function to handle adding facility
  const handleAddFacility = () => {
    if (facilityInput.trim()) {
      setNewRoom({
        ...newRoom,
        facilities: [...newRoom.facilities, facilityInput.trim()]
      });
      setFacilityInput("");
    }
  };

  // Function to handle removing facility
  const handleRemoveFacility = (index: number) => {
    setNewRoom({
      ...newRoom,
      facilities: newRoom.facilities.filter((_, i) => i !== index)
    });
  };

  // Function to reset form
  const resetForm = () => {
    setNewRoom({
      name: "",
      type: "Classroom",
      capacity: 30,
      floor: 1,
      building: "",
      facilities: [],
      image: ""
    });
    setFacilityInput("");
  };

  // Function to handle adding new room
  const handleAddRoom = async () => {
    // Validation
    if (!newRoom.name.trim()) {
      toast.error("Nama ruangan harus diisi");
      return;
    }
    if (!newRoom.building.trim()) {
      toast.error("Nama gedung harus diisi");
      return;
    }
    if (newRoom.capacity < 1) {
      toast.error("Kapasitas harus lebih dari 0");
      return;
    }

    try {
      const { data, error } = await supabase
        .from('rooms')
        .insert([
          {
            name: newRoom.name,
            type: newRoom.type,
            capacity: newRoom.capacity,
            floor: newRoom.floor,
            building: newRoom.building,
            facilities: JSON.stringify(newRoom.facilities),
            image: newRoom.image || null,
            status: 'active',
            created_at: new Date().toISOString()
          }
        ])
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        // Add new room to local state
        const addedRoom: Room = {
          id: data[0].id,
          name: data[0].name,
          type: data[0].type,
          capacity: data[0].capacity,
          floor: data[0].floor,
          building: data[0].building,
          facilities: JSON.parse(data[0].facilities),
          image: data[0].image
        };
        
        setRooms([...rooms, addedRoom]);
        setIsAddDialogOpen(false);
        resetForm();
        toast.success(`Ruangan "${newRoom.name}" berhasil ditambahkan!`);
      }
    } catch (error) {
      console.error('Error adding room:', error);
      toast.error('Gagal menambahkan ruangan. Silakan coba lagi.');
    }
  };

  if (!isAuthenticated || user?.role !== "staff") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Room Availability</h1>
        <p className="text-muted-foreground">Check and update room availability</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Availability Overview</CardTitle>
            <div className="flex items-center space-x-4">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Ruangan
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Tambah Ruangan Baru</DialogTitle>
                    <DialogDescription>
                      Isi form di bawah untuk menambahkan ruangan baru ke sistem
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="room-name">Nama Ruangan *</Label>
                        <Input
                          id="room-name"
                          placeholder="Contoh: Room 101"
                          value={newRoom.name}
                          onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="room-type">Tipe Ruangan *</Label>
                        <Select
                          value={newRoom.type}
                          onValueChange={(value) => setNewRoom({ ...newRoom, type: value as Room["type"] })}
                        >
                          <SelectTrigger id="room-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Classroom">Classroom</SelectItem>
                            <SelectItem value="Laboratory">Laboratory</SelectItem>
                            <SelectItem value="Computer Lab">Computer Lab</SelectItem>
                            <SelectItem value="Science Lab">Science Lab</SelectItem>
                            <SelectItem value="Library">Library</SelectItem>
                            <SelectItem value="Auditorium">Auditorium</SelectItem>
                            <SelectItem value="Meeting Room">Meeting Room</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="room-capacity">Kapasitas *</Label>
                        <Input
                          id="room-capacity"
                          type="number"
                          min="1"
                          value={newRoom.capacity}
                          onChange={(e) => setNewRoom({ ...newRoom, capacity: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="room-floor">Lantai *</Label>
                        <Input
                          id="room-floor"
                          type="number"
                          min="1"
                          value={newRoom.floor}
                          onChange={(e) => setNewRoom({ ...newRoom, floor: parseInt(e.target.value) || 1 })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="room-building">Nama Gedung *</Label>
                      <Input
                        id="room-building"
                        placeholder="Contoh: Main Building"
                        value={newRoom.building}
                        onChange={(e) => setNewRoom({ ...newRoom, building: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="room-image">URL Gambar (opsional)</Label>
                      <Input
                        id="room-image"
                        placeholder="https://example.com/image.jpg"
                        value={newRoom.image}
                        onChange={(e) => setNewRoom({ ...newRoom, image: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Fasilitas</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Contoh: Projector, Whiteboard"
                          value={facilityInput}
                          onChange={(e) => setFacilityInput(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFacility();
                            }
                          }}
                        />
                        <Button type="button" onClick={handleAddFacility} variant="outline">
                          Tambah
                        </Button>
                      </div>
                      {newRoom.facilities.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {newRoom.facilities.map((facility, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                            >
                              {facility}
                              <button
                                type="button"
                                onClick={() => handleRemoveFacility(index)}
                                className="hover:text-blue-900"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => {
                      setIsAddDialogOpen(false);
                      resetForm();
                    }}>
                      Batal
                    </Button>
                    <Button onClick={handleAddRoom} className="bg-blue-600 hover:bg-blue-700">
                      Simpan Ruangan
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mr-2">Date:</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="all">All Types</option>
                  <option value="Classroom">Classroom</option>
                  <option value="Laboratory">Laboratory</option>
                  <option value="Computer Lab">Computer Lab</option>
                  <option value="Science Lab">Science Lab</option>
                  <option value="Auditorium">Auditorium</option>
                  <option value="Meeting Room">Meeting Room</option>
                </select>
              </div>
            </div>
          </div>
          <CardDescription>Select a date to view availability</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map(room => {
              const availabilityStatus = getRoomAvailabilityStatus(room.id);
              const slots = roomAvailability[room.id] || [];
              const availableSlots = slots.filter(slot => slot.available).length;

              return (
                <Card
                  key={room.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${selectedRoom?.id === room.id ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => setSelectedRoom(room)}
                >
                  <div className="h-40 bg-gray-200 relative">
                    <img
                      src={room.image}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(availabilityStatus)}`}>
                        {availabilityStatus === "available" && "Available"}
                        {availabilityStatus === "partially-booked" && "Partially Booked"}
                        {availabilityStatus === "fully-booked" && "Fully Booked"}
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold">{room.name}</h3>
                      <span className="text-xl">{getRoomTypeIcon(room.type)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{room.type} • {room.capacity} people</p>
                    <p className="text-xs text-gray-500 mt-1">{room.building}, Floor {room.floor}</p>
                    <div className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Availability:</span>
                        <span>{availableSlots}/{slots.length} slots</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${availabilityStatus === "available" ? "bg-green-600" :
                              availabilityStatus === "partially-booked" ? "bg-yellow-500" : "bg-red-600"
                            }`}
                          style={{ width: `${(availableSlots / slots.length) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {room.facilities.slice(0, 2).map((facility, index) => (
                        <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {facility}
                        </span>
                      ))}
                      {room.facilities.length > 2 && (
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          +{room.facilities.length - 2} more
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedRoom && (
        <Card>
          <CardHeader>
            <CardTitle>{selectedRoom.name} - Time Slots</CardTitle>
            <CardDescription>Availability for {new Date(selectedDate).toLocaleDateString()}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-2">
              {(roomAvailability[selectedRoom.id] || []).map((slot, index) => (
                <div
                  key={index}
                  onClick={() => slot.available && handleBookSlot(selectedRoom.id, slot.time)}
                  className={`p-2 text-center rounded-md cursor-pointer transition-colors ${slot.available
                      ? 'bg-green-100 hover:bg-green-200 text-green-800'
                      : 'bg-red-100 text-red-800'
                    }`}
                >
                  <div className="font-medium text-sm">{slot.time}</div>
                  {slot.bookingTitle && (
                    <div className="text-xs mt-1 truncate" title={slot.bookingTitle}>
                      {slot.bookingTitle}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6">
              <h4 className="font-medium mb-2">Room Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Type:</span>
                  <div className="font-medium">{selectedRoom.type}</div>
                </div>
                <div>
                  <span className="text-gray-500">Capacity:</span>
                  <div className="font-medium">{selectedRoom.capacity} people</div>
                </div>
                <div>
                  <span className="text-gray-500">Location:</span>
                  <div className="font-medium">{selectedRoom.building}, Floor {selectedRoom.floor}</div>
                </div>
                <div>
                  <span className="text-gray-500">Facilities:</span>
                  <div className="font-medium">{selectedRoom.facilities.join(", ")}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
              <Button onClick={() => {
                // Navigate to booking page with pre-selected room and date
                navigate(`/staff/bookings/new?roomId=${selectedRoom.id}&date=${selectedDate}`);
              }}>
                Book This Room
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StaffRoomAvailability;