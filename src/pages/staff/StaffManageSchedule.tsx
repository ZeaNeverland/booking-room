import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Definisikan tipe untuk Schedule
interface Schedule {
  id: string;
  title: string;
  teacher: string;
  subject: string;
  class: string;
  room: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  startTime: string;
  endTime: string;
  color: string;
}

// Definisikan tipe untuk Room
interface Room {
  id: string;
  name: string;
  type: string;
  capacity: number;
}

// Data awal untuk jadwal
const initialSchedules: Schedule[] = [
  {
    id: "1",
    title: "Mathematics Class",
    teacher: "Ahmad Wijaya",
    subject: "Mathematics",
    class: "Grade 10A",
    room: "Room 201",
    day: "Monday",
    startTime: "08:00",
    endTime: "09:30",
    color: "bg-blue-100 border-blue-500"
  },
  {
    id: "2",
    title: "Physics Class",
    teacher: "Siti Nurhaliza",
    subject: "Physics",
    class: "Grade 11B",
    room: "Lab 301",
    day: "Monday",
    startTime: "10:00",
    endTime: "11:30",
    color: "bg-green-100 border-green-500"
  },
  {
    id: "3",
    title: "English Class",
    teacher: "Rudi Hartono",
    subject: "English",
    class: "Grade 9A",
    room: "Room 105",
    day: "Tuesday",
    startTime: "09:00",
    endTime: "10:30",
    color: "bg-yellow-100 border-yellow-500"
  },
  {
    id: "4",
    title: "Chemistry Class",
    teacher: "Dewi Lestari",
    subject: "Chemistry",
    class: "Grade 12A",
    room: "Lab 302",
    day: "Tuesday",
    startTime: "13:00",
    endTime: "14:30",
    color: "bg-purple-100 border-purple-500"
  },
  {
    id: "5",
    title: "History Class",
    teacher: "Budi Santoso",
    subject: "History",
    class: "Grade 8A",
    room: "Room 101",
    day: "Wednesday",
    startTime: "11:00",
    endTime: "12:30",
    color: "bg-pink-100 border-pink-500"
  }
];

// Data awal untuk ruangan
const initialRooms: Room[] = [
  { id: "1", name: "Room 101", type: "Classroom", capacity: 30 },
  { id: "2", name: "Room 105", type: "Classroom", capacity: 30 },
  { id: "3", name: "Room 201", type: "Classroom", capacity: 35 },
  { id: "4", name: "Lab 301", type: "Science Lab", capacity: 25 },
  { id: "5", name: "Lab 302", type: "Science Lab", capacity: 25 },
  { id: "6", name: "Computer Lab", type: "Computer Lab", capacity: 24 },
  { id: "7", name: "Auditorium", type: "Auditorium", capacity: 200 }
];

// Hari-hari dalam seminggu
const daysOfWeek: Schedule["day"][] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Waktu dalam format 24 jam
const timeSlots = [
  "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00"
];

const StaffManageSchedule = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [rooms] = useState<Room[]>(initialRooms);
  const [selectedDay, setSelectedDay] = useState<Schedule["day"]>("Monday");
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newSchedule, setNewSchedule] = useState<Omit<Schedule, "id">>({
    title: "",
    teacher: "",
    subject: "",
    class: "",
    room: "",
    day: "Monday",
    startTime: "08:00",
    endTime: "09:30",
    color: "bg-blue-100 border-blue-500"
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  // Filter jadwal berdasarkan hari yang dipilih
  const filteredSchedules = schedules.filter(schedule => schedule.day === selectedDay);

  // Fungsi untuk menambah jadwal baru
  const handleAddSchedule = () => {
    if (newSchedule.title && newSchedule.teacher && newSchedule.subject && newSchedule.class && newSchedule.room) {
      const schedule: Schedule = {
        ...newSchedule,
        id: Date.now().toString()
      };
      setSchedules([...schedules, schedule]);
      setNewSchedule({
        title: "",
        teacher: "",
        subject: "",
        class: "",
        room: "",
        day: "Monday",
        startTime: "08:00",
        endTime: "09:30",
        color: "bg-blue-100 border-blue-500"
      });
      setIsEditing(false);
    }
  };

  // Fungsi untuk memulai edit jadwal
  const handleStartEdit = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setNewSchedule({
      title: schedule.title,
      teacher: schedule.teacher,
      subject: schedule.subject,
      class: schedule.class,
      room: schedule.room,
      day: schedule.day,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      color: schedule.color
    });
    setIsEditing(true);
  };

  // Fungsi untuk menyimpan perubahan edit
  const handleSaveEdit = () => {
    if (selectedSchedule && newSchedule.title && newSchedule.teacher && newSchedule.subject && newSchedule.class && newSchedule.room) {
      setSchedules(schedules.map(schedule => 
        schedule.id === selectedSchedule.id ? { ...newSchedule, id: selectedSchedule.id } : schedule
      ));
      setSelectedSchedule(null);
      setIsEditing(false);
    }
  };

  // Fungsi untuk menghapus jadwal
  const handleDeleteSchedule = (id: string) => {
    setSchedules(schedules.filter(schedule => schedule.id !== id));
    if (selectedSchedule && selectedSchedule.id === id) {
      setSelectedSchedule(null);
      setIsEditing(false);
    }
  };

  // Fungsi untuk mendapatkan ruangan berdasarkan nama
  const getRoomByName = (name: string) => {
    return rooms.find(room => room.name === name);
  };

  // Fungsi untuk menghitung durasi dalam menit
  const calculateDuration = (startTime: string, endTime: string) => {
    const start = new Date(`1970-01-01T${startTime}:00`);
    const end = new Date(`1970-01-01T${endTime}:00`);
    const diffMs = end.getTime() - start.getTime();
    return Math.floor(diffMs / 60000); // Convert to minutes
  };

  if (!isAuthenticated || user?.role !== "staff") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Schedule</h1>
        <p className="text-muted-foreground">Update room schedules and bookings</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Panel Kiri - Hari dan Jadwal */}
        <div className="lg:w-2/3">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Schedule</CardTitle>
              <CardDescription>Select a day to view and manage schedules</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Tab Hari */}
              <div className="flex overflow-x-auto pb-2 mb-4">
                {daysOfWeek.map(day => (
                  <button
                    key={day}
                    onClick={() => {
                      setSelectedDay(day);
                      setSelectedSchedule(null);
                      setIsEditing(false);
                    }}
                    className={`px-4 py-2 mr-2 rounded-md whitespace-nowrap ${selectedDay === day ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                  >
                    {day}
                  </button>
                ))}
              </div>

              {/* Tabel Jadwal */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                      <th className="py-2 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {timeSlots.map(time => {
                      const scheduleAtTime = filteredSchedules.find(s => s.startTime === time);
                      return (
                        <tr key={time} className="hover:bg-gray-50">
                          <td className="py-3 px-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {time} - {timeSlots[timeSlots.indexOf(time) + 1] || "18:00"}
                          </td>
                          <td className="py-3 px-4">
                            {scheduleAtTime ? (
                              <div className={`p-2 rounded-md border-l-4 ${scheduleAtTime.color}`}>
                                <div className="font-medium">{scheduleAtTime.title}</div>
                                <div className="text-sm text-gray-600">{scheduleAtTime.subject}</div>
                              </div>
                            ) : (
                              <span className="text-gray-400">No schedule</span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-900">
                            {scheduleAtTime?.teacher || "-"}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-900">
                            {scheduleAtTime?.class || "-"}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-900">
                            {scheduleAtTime?.room ? (
                              <div>
                                <div>{scheduleAtTime.room}</div>
                                {getRoomByName(scheduleAtTime.room) && (
                                  <div className="text-xs text-gray-500">
                                    {getRoomByName(scheduleAtTime.room)?.type} • {getRoomByName(scheduleAtTime.room)?.capacity} seats
                                  </div>
                                )}
                              </div>
                            ) : "-"}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-sm">
                            {scheduleAtTime && (
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStartEdit(scheduleAtTime)}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteSchedule(scheduleAtTime.id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panel Kanan - Form Edit/Tambah */}
        <div className="lg:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle>{isEditing ? "Edit Schedule" : "Add New Schedule"}</CardTitle>
              <CardDescription>
                {isEditing ? "Update schedule details" : "Create a new schedule entry"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newSchedule.title}
                  onChange={(e) => setNewSchedule({...newSchedule, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="e.g., Mathematics Class"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                <input
                  type="text"
                  value={newSchedule.teacher}
                  onChange={(e) => setNewSchedule({...newSchedule, teacher: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Teacher name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  value={newSchedule.subject}
                  onChange={(e) => setNewSchedule({...newSchedule, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Subject name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                <input
                  type="text"
                  value={newSchedule.class}
                  onChange={(e) => setNewSchedule({...newSchedule, class: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="e.g., Grade 10A"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
                <select
                  value={newSchedule.day}
                  onChange={(e) => setNewSchedule({...newSchedule, day: e.target.value as Schedule["day"]})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {daysOfWeek.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <select
                    value={newSchedule.startTime}
                    onChange={(e) => setNewSchedule({...newSchedule, startTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <select
                    value={newSchedule.endTime}
                    onChange={(e) => setNewSchedule({...newSchedule, endTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                <select
                  value={newSchedule.room}
                  onChange={(e) => setNewSchedule({...newSchedule, room: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select a room</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.name}>
                      {room.name} ({room.type}, {room.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { name: "Blue", class: "bg-blue-100 border-blue-500" },
                    { name: "Green", class: "bg-green-100 border-green-500" },
                    { name: "Yellow", class: "bg-yellow-100 border-yellow-500" },
                    { name: "Purple", class: "bg-purple-100 border-purple-500" },
                    { name: "Pink", class: "bg-pink-100 border-pink-500" }
                  ].map(color => (
                    <button
                      key={color.name}
                      onClick={() => setNewSchedule({...newSchedule, color: color.class})}
                      className={`h-8 rounded-md border-2 ${color.class} ${newSchedule.color === color.class ? "ring-2 ring-offset-2 ring-blue-500" : ""}`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
              
              <div className="flex space-x-2 pt-4">
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={isEditing ? handleSaveEdit : handleAddSchedule}
                  className="flex-1"
                >
                  {isEditing ? "Save Changes" : "Add Schedule"}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Room Availability</CardTitle>
              <CardDescription>Check room availability for scheduling</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {rooms.map(room => {
                  const roomSchedules = schedules.filter(s => s.room === room.name && s.day === selectedDay);
                  const isAvailable = roomSchedules.length === 0;
                  
                  return (
                    <div key={room.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                      <div>
                        <div className="font-medium">{room.name}</div>
                        <div className="text-sm text-gray-600">{room.type} • {room.capacity} seats</div>
                      </div>
                      <div>
                        {isAvailable ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Available</span>
                        ) : (
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                            {roomSchedules.length} schedule{roomSchedules.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
      </div>
    </div>
  );
};

export default StaffManageSchedule;