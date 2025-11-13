import React, { useState } from "react";

// Definisikan tipe untuk Activity Log
interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: "admin" | "teacher" | "student" | "staff" | "parent";
  action: string;
  details: string;
  timestamp: string;
  ipAddress: string;
  category: "authentication" | "data" | "system" | "academic" | "attendance" | "grading";
  severity: "low" | "medium" | "high" | "critical";
}

// Data awal untuk log aktivitas
const initialLogs: ActivityLog[] = [
  {
    id: "1",
    userId: "u-001",
    userName: "Ahmad Wijaya",
    userRole: "admin",
    action: "Login",
    details: "Successful login from Chrome browser",
    timestamp: "2023-06-15T08:30:45",
    ipAddress: "192.168.1.100",
    category: "authentication",
    severity: "low"
  },
  {
    id: "2",
    userId: "t-025",
    userName: "Siti Nurhaliza",
    userRole: "teacher",
    action: "Update Grade",
    details: "Updated grade for Mathematics class 10A for student Budi Santoso",
    timestamp: "2023-06-15T09:15:22",
    ipAddress: "192.168.1.105",
    category: "grading",
    severity: "medium"
  },
  {
    id: "3",
    userId: "s-112",
    userName: "Budi Santoso",
    userRole: "student",
    action: "View Report",
    details: "Viewed academic report for semester 1",
    timestamp: "2023-06-15T10:45:18",
    ipAddress: "192.168.1.120",
    category: "academic",
    severity: "low"
  },
  {
    id: "4",
    userId: "t-018",
    userName: "Rudi Hartono",
    userRole: "teacher",
    action: "Mark Attendance",
    details: "Marked attendance for History class 11B",
    timestamp: "2023-06-15T11:20:33",
    ipAddress: "192.168.1.108",
    category: "attendance",
    severity: "low"
  },
  {
    id: "5",
    userId: "u-001",
    userName: "Ahmad Wijaya",
    userRole: "admin",
    action: "System Update",
    details: "Updated system settings: Changed academic year to 2023/2024",
    timestamp: "2023-06-15T13:10:55",
    ipAddress: "192.168.1.100",
    category: "system",
    severity: "high"
  },
  {
    id: "6",
    userId: "s-087",
    userName: "Dewi Lestari",
    userRole: "student",
    action: "Failed Login",
    details: "Failed login attempt with incorrect password",
    timestamp: "2023-06-15T14:05:12",
    ipAddress: "192.168.1.125",
    category: "authentication",
    severity: "medium"
  },
  {
    id: "7",
    userId: "u-001",
    userName: "Ahmad Wijaya",
    userRole: "admin",
    action: "Data Export",
    details: "Exported student data for Grade 10",
    timestamp: "2023-06-15T15:30:40",
    ipAddress: "192.168.1.100",
    category: "data",
    severity: "medium"
  },
  {
    id: "8",
    userId: "p-034",
    userName: "Susilo Bambang",
    userRole: "parent",
    action: "View Attendance",
    details: "Viewed attendance report for child Budi Santoso",
    timestamp: "2023-06-15T16:45:28",
    ipAddress: "192.168.1.130",
    category: "attendance",
    severity: "low"
  }
];

// Komponen utama
export const ActivityLogs: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>(initialLogs);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>(initialLogs);
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [filters, setFilters] = useState({
    category: "all",
    severity: "all",
    userRole: "all",
    dateRange: {
      start: "",
      end: ""
    },
    searchQuery: ""
  });

  // Fungsi untuk menerapkan filter
  const applyFilters = () => {
    let result = [...logs];
    
    // Filter berdasarkan kategori
    if (filters.category !== "all") {
      result = result.filter(log => log.category === filters.category);
    }
    
    // Filter berdasarkan severity
    if (filters.severity !== "all") {
      result = result.filter(log => log.severity === filters.severity);
    }
    
    // Filter berdasarkan peran pengguna
    if (filters.userRole !== "all") {
      result = result.filter(log => log.userRole === filters.userRole);
    }
    
    // Filter berdasarkan rentang tanggal
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      result = result.filter(log => new Date(log.timestamp) >= startDate);
    }
    
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      endDate.setHours(23, 59, 59, 999); // Set to end of day
      result = result.filter(log => new Date(log.timestamp) <= endDate);
    }
    
    // Filter berdasarkan pencarian
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(log => 
        log.userName.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.details.toLowerCase().includes(query)
      );
    }
    
    setFilteredLogs(result);
  };

  // Terapkan filter saat berubah
  React.useEffect(() => {
    applyFilters();
  }, [filters, logs]);

  // Fungsi untuk menangani perubahan filter
  const handleFilterChange = (name: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Fungsi untuk menangani perubahan rentang tanggal
  const handleDateRangeChange = (start: string, end: string) => {
    setFilters(prev => ({
      ...prev,
      dateRange: {
        start,
        end
      }
    }));
  };

  // Fungsi untuk mereset filter
  const resetFilters = () => {
    setFilters({
      category: "all",
      severity: "all",
      userRole: "all",
      dateRange: {
        start: "",
        end: ""
      },
      searchQuery: ""
    });
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan kategori
  const getCategoryColor = (category: ActivityLog["category"]) => {
    switch (category) {
      case "authentication": return "bg-blue-100 text-blue-800";
      case "data": return "bg-purple-100 text-purple-800";
      case "system": return "bg-yellow-100 text-yellow-800";
      case "academic": return "bg-green-100 text-green-800";
      case "attendance": return "bg-indigo-100 text-indigo-800";
      case "grading": return "bg-pink-100 text-pink-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan severity
  const getSeverityColor = (severity: ActivityLog["severity"]) => {
    switch (severity) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "critical": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan ikon berdasarkan kategori
  const getCategoryIcon = (category: ActivityLog["category"]) => {
    switch (category) {
      case "authentication": return "🔐";
      case "data": return "💾";
      case "system": return "⚙️";
      case "academic": return "📚";
      case "attendance": return "📝";
      case "grading": return "📊";
      default: return "📋";
    }
  };

  // Fungsi untuk memformat timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Activity Logs</h2>
        <div className="flex space-x-2">
          <button 
            onClick={() => {
              // Implementasi ekspor log
              alert("Export functionality would be implemented here");
            }}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
          >
            Export Logs
          </button>
          <button 
            onClick={() => {
              // Implementasi refresh log
              alert("Refresh functionality would be implemented here");
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="bg-white p-4 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium">Filter Logs</h3>
          <button 
            onClick={resetFilters}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Reset Filters
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange("category", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Categories</option>
              <option value="authentication">Authentication</option>
              <option value="data">Data</option>
              <option value="system">System</option>
              <option value="academic">Academic</option>
              <option value="attendance">Attendance</option>
              <option value="grading">Grading</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
            <select
              value={filters.severity}
              onChange={(e) => handleFilterChange("severity", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User Role</label>
            <select
              value={filters.userRole}
              onChange={(e) => handleFilterChange("userRole", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="parent">Parent</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={filters.dateRange.start}
              onChange={(e) => handleDateRangeChange(e.target.value, filters.dateRange.end)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={filters.dateRange.end}
              onChange={(e) => handleDateRangeChange(filters.dateRange.start, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => handleFilterChange("searchQuery", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Search by user, action, or details..."
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Daftar Log */}
        <div className="lg:w-2/3">
          <div className="bg-white shadow-md rounded-md overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b">
              <h3 className="font-medium">Activity Logs ({filteredLogs.length})</h3>
            </div>
            
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedLog?.id === log.id ? 'bg-blue-50' : ''}`}
                    onClick={() => setSelectedLog(log)}
                  >
                    <div className="flex items-start">
                      <div className="mr-3 text-xl">{getCategoryIcon(log.category)}</div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className="font-medium">{log.action}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(log.severity)}`}>
                            {log.severity.charAt(0).toUpperCase() + log.severity.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{log.details}</p>
                        <div className="flex items-center mt-2 text-xs text-gray-500">
                          <span className="mr-3">{log.userName}</span>
                          <span className="mr-3">•</span>
                          <span className="mr-3">{formatTimestamp(log.timestamp)}</span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${getCategoryColor(log.category)}`}>
                            {log.category.charAt(0).toUpperCase() + log.category.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  No activity logs found matching your filters
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail Log */}
        <div className="lg:w-1/3">
          <div className="bg-white shadow-md rounded-md overflow-hidden sticky top-6">
            <div className="px-4 py-3 bg-gray-50 border-b">
              <h3 className="font-medium">Log Details</h3>
            </div>
            
            <div className="p-4">
              {selectedLog ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Action</h4>
                    <p className="font-medium">{selectedLog.action}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Details</h4>
                    <p>{selectedLog.details}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">User</h4>
                    <p>{selectedLog.userName} ({selectedLog.userRole.charAt(0).toUpperCase() + selectedLog.userRole.slice(1)})</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Timestamp</h4>
                    <p>{formatTimestamp(selectedLog.timestamp)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">IP Address</h4>
                    <p>{selectedLog.ipAddress}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Category</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getCategoryColor(selectedLog.category)}`}>
                      {getCategoryIcon(selectedLog.category)} {selectedLog.category.charAt(0).toUpperCase() + selectedLog.category.slice(1)}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Severity</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getSeverityColor(selectedLog.severity)}`}>
                      {selectedLog.severity.charAt(0).toUpperCase() + selectedLog.severity.slice(1)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📋</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No Log Selected</h3>
                  <p className="text-gray-500">Select a log from the list to view its details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};