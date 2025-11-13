import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Definisikan tipe untuk Notification
interface Notification {
  id: string;
  title: string;
  message: string;
  sender: string;
  senderRole: "admin" | "teacher" | "staff";
  recipients: {
    type: "all" | "role" | "class" | "individual";
    target: string; // "all", "teacher", "student", "parent", "Grade 10A", atau ID pengguna
  };
  priority: "low" | "medium" | "high" | "urgent";
  timestamp: string;
  status: "draft" | "sent" | "scheduled";
  scheduledFor?: string; // ISO string untuk notifikasi terjadwal
  readBy: string[]; // Array of user IDs who have read the notification
}

// Definisikan tipe untuk Recipient Option
interface RecipientOption {
  id: string;
  name: string;
  type: "role" | "class" | "individual";
}

// Data awal untuk notifikasi
const initialNotifications: Notification[] = [
  {
    id: "1",
    title: "School Holiday Announcement",
    message: "Please be informed that the school will be closed next Monday for a public holiday.",
    sender: "Ahmad Wijaya",
    senderRole: "admin",
    recipients: {
      type: "all",
      target: "all"
    },
    priority: "medium",
    timestamp: "2023-06-15T08:30:00",
    status: "sent",
    readBy: ["u-001", "t-025", "s-112"]
  },
  {
    id: "2",
    title: "Parent-Teacher Meeting",
    message: "Parent-teacher meeting for Grade 10 students will be held this Friday at 2 PM.",
    sender: "Siti Nurhaliza",
    senderRole: "teacher",
    recipients: {
      type: "class",
      target: "Grade 10A"
    },
    priority: "high",
    timestamp: "2023-06-14T14:15:00",
    status: "sent",
    readBy: ["u-001", "p-034"]
  },
  {
    id: "3",
    title: "Exam Schedule Update",
    message: "The final exam schedule has been updated. Please check the portal for details.",
    sender: "Rudi Hartono",
    senderRole: "staff",
    recipients: {
      type: "role",
      target: "student"
    },
    priority: "high",
    timestamp: "2023-06-13T10:45:00",
    status: "sent",
    readBy: ["s-112", "s-087", "s-056"]
  },
  {
    id: "4",
    title: "Staff Meeting Reminder",
    message: "Reminder: Monthly staff meeting tomorrow at 9 AM in the conference room.",
    sender: "Dewi Lestari",
    senderRole: "admin",
    recipients: {
      type: "role",
      target: "teacher"
    },
    priority: "medium",
    timestamp: "2023-06-12T16:20:00",
    status: "scheduled",
    scheduledFor: "2023-06-13T09:00:00",
    readBy: []
  }
];

// Opsi penerima untuk notifikasi
const recipientOptions: RecipientOption[] = [
  { id: "all", name: "All Users", type: "role" },
  { id: "admin", name: "Administrators", type: "role" },
  { id: "teacher", name: "Teachers", type: "role" },
  { id: "student", name: "Students", type: "role" },
  { id: "parent", name: "Parents", type: "role" },
  { id: "staff", name: "Staff", type: "role" },
  { id: "Grade 7A", name: "Grade 7A", type: "class" },
  { id: "Grade 7B", name: "Grade 7B", type: "class" },
  { id: "Grade 8A", name: "Grade 8A", type: "class" },
  { id: "Grade 8B", name: "Grade 8B", type: "class" },
  { id: "Grade 9A", name: "Grade 9A", type: "class" },
  { id: "Grade 9B", name: "Grade 9B", type: "class" },
  { id: "Grade 10A", name: "Grade 10A", type: "class" },
  { id: "Grade 10B", name: "Grade 10B", type: "class" },
  { id: "Grade 11A", name: "Grade 11A", type: "class" },
  { id: "Grade 11B", name: "Grade 11B", type: "class" },
  { id: "Grade 12A", name: "Grade 12A", type: "class" },
  { id: "Grade 12B", name: "Grade 12B", type: "class" }
];

const StaffNotifications = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>(initialNotifications);
  const [newNotification, setNewNotification] = useState<Omit<Notification, "id" | "sender" | "senderRole" | "timestamp" | "readBy">>({
    title: "",
    message: "",
    recipients: {
      type: "all",
      target: "all"
    },
    priority: "medium",
    status: "draft"
  });
  const [isComposing, setIsComposing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [scheduledDate, setScheduledDate] = useState<string>("");
  const [scheduledTime, setScheduledTime] = useState<string>("");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  // Terapkan filter saat berubah
  useEffect(() => {
    let result = [...notifications];
    
    if (filter !== "all") {
      result = result.filter(notification => notification.status === filter);
    }
    
    setFilteredNotifications(result);
  }, [filter, notifications]);

  // Fungsi untuk menangani perubahan filter
  const handleFilterChange = (value: string) => {
    setFilter(value);
  };

  // Fungsi untuk menambah notifikasi baru
  const handleAddNotification = () => {
    if (!newNotification.title.trim() || !newNotification.message.trim()) {
      alert("Please fill in both title and message");
      return;
    }
    
    const notification: Notification = {
      ...newNotification,
      id: Date.now().toString(),
      sender: user?.name || "Staff",
      senderRole: "staff",
      timestamp: new Date().toISOString(),
      readBy: []
    };
    
    // Jika notifikasi dijadwalkan
    if (scheduledDate && scheduledTime) {
      notification.status = "scheduled";
      notification.scheduledFor = `${scheduledDate}T${scheduledTime}:00`;
    } else {
      notification.status = "sent";
    }
    
    setNotifications([notification, ...notifications]);
    setNewNotification({
      title: "",
      message: "",
      recipients: {
        type: "all",
        target: "all"
      },
      priority: "medium",
      status: "draft"
    });
    setScheduledDate("");
    setScheduledTime("");
    setIsComposing(false);
    
    alert(notification.status === "scheduled" 
      ? "Notification scheduled successfully!" 
      : "Notification sent successfully!");
  };

  // Fungsi untuk menghapus notifikasi
  const handleDeleteNotification = (id: string) => {
    if (confirm("Are you sure you want to delete this notification?")) {
      setNotifications(notifications.filter(notification => notification.id !== id));
      if (selectedNotification && selectedNotification.id === id) {
        setSelectedNotification(null);
      }
    }
  };

  // Fungsi untuk memformat timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan prioritas
  const getPriorityColor = (priority: Notification["priority"]) => {
    switch (priority) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "urgent": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan status
  const getStatusColor = (status: Notification["status"]) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-800";
      case "sent": return "bg-blue-100 text-blue-800";
      case "scheduled": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (!isAuthenticated || user?.role !== "staff") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Send notifications to users</p>
        </div>
        <Button 
          onClick={() => setIsComposing(!isComposing)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          {isComposing ? "Cancel" : "New Notification"}
        </Button>
      </div>

      {/* Form untuk membuat notifikasi baru */}
      {isComposing && (
        <Card>
          <CardHeader>
            <CardTitle>Compose Notification</CardTitle>
            <CardDescription>Create and send a notification</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={newNotification.title}
                onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Notification title"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={newNotification.message}
                onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Type your message..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Recipients</label>
              <select
                value={newNotification.recipients.target}
                onChange={(e) => {
                  const selectedOption = recipientOptions.find(option => option.id === e.target.value);
                  if (selectedOption) {
                    setNewNotification({
                      ...newNotification,
                      recipients: {
                        type: selectedOption.type,
                        target: selectedOption.id
                      }
                    });
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                {recipientOptions.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={newNotification.priority}
                onChange={(e) => setNewNotification({...newNotification, priority: e.target.value as Notification["priority"]})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={!!scheduledDate}
                  onChange={(e) => {
                    if (!e.target.checked) {
                      setScheduledDate("");
                      setScheduledTime("");
                    }
                  }}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Schedule for later</span>
              </label>
              
              {scheduledDate && (
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setIsComposing(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddNotification}>
                {scheduledDate && scheduledTime ? "Schedule Notification" : "Send Now"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Daftar Notifikasi */}
        <div className="lg:w-2/3">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Notification History</CardTitle>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleFilterChange("all")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => handleFilterChange("sent")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "sent" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Sent
                  </button>
                  <button 
                    onClick={() => handleFilterChange("scheduled")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "scheduled" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Scheduled
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-gray-200">
                {filteredNotifications.length > 0 ? (
                  filteredNotifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedNotification?.id === notification.id ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedNotification(notification)}
                    >
                      <div className="flex justify-between">
                        <h3 className="font-medium">{notification.title}</h3>
                        <div className="flex space-x-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(notification.priority)}`}>
                            {notification.priority.charAt(0).toUpperCase() + notification.priority.slice(1)}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(notification.status)}`}>
                            {notification.status.charAt(0).toUpperCase() + notification.status.slice(1)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 truncate">{notification.message}</p>
                      <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>{notification.sender} ({notification.senderRole})</span>
                        <span>{formatTimestamp(notification.timestamp)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    No notifications found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detail Notifikasi */}
        <div className="lg:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle>Notification Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedNotification ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Title</h4>
                    <p className="font-medium">{selectedNotification.title}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Message</h4>
                    <p>{selectedNotification.message}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Sender</h4>
                    <p>{selectedNotification.sender} ({selectedNotification.senderRole.charAt(0).toUpperCase() + selectedNotification.senderRole.slice(1)})</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Recipients</h4>
                    <p>
                      {selectedNotification.recipients.type === "all" 
                        ? "All Users" 
                        : selectedNotification.recipients.target}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Priority</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getPriorityColor(selectedNotification.priority)}`}>
                      {selectedNotification.priority.charAt(0).toUpperCase() + selectedNotification.priority.slice(1)}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getStatusColor(selectedNotification.status)}`}>
                      {selectedNotification.status.charAt(0).toUpperCase() + selectedNotification.status.slice(1)}
                    </span>
                  </div>
                  
                  {selectedNotification.scheduledFor && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Scheduled For</h4>
                      <p>{formatTimestamp(selectedNotification.scheduledFor)}</p>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Sent At</h4>
                    <p>{formatTimestamp(selectedNotification.timestamp)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Read By</h4>
                    <p>{selectedNotification.readBy.length} users</p>
                  </div>
                  
                  <div className="pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => handleDeleteNotification(selectedNotification.id)}
                      className="w-full"
                    >
                      Delete Notification
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📢</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No Notification Selected</h3>
                  <p className="text-gray-500">Select a notification from the list to view its details</p>
                </div>
              )}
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

export default StaffNotifications;