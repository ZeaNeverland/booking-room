import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Definisikan tipe untuk Report
interface Report {
  id: string;
  title: string;
  type: "attendance" | "academic" | "behavior" | "facility" | "financial" | "enrollment";
  description: string;
  dateRange: {
    start: string;
    end: string;
  };
  generatedAt: string;
  generatedBy: string;
  status: "generated" | "generating" | "scheduled";
  format: "pdf" | "excel" | "csv";
  size?: string; // in KB or MB
  data?: any;
}

// Definisikan tipe untuk Report Template
interface ReportTemplate {
  id: string;
  name: string;
  type: Report["type"];
  description: string;
  icon: string;
  category: "daily" | "weekly" | "monthly" | "quarterly" | "yearly" | "custom";
}

// Data awal untuk laporan
const initialReports: Report[] = [
  {
    id: "1",
    title: "Daily Attendance Report - June 15, 2023",
    type: "attendance",
    description: "Daily student attendance report for all grades",
    dateRange: {
      start: "2023-06-15",
      end: "2023-06-15"
    },
    generatedAt: "2023-06-15T16:30:00",
    generatedBy: "Ahmad Wijaya",
    status: "generated",
    format: "pdf",
    size: "245 KB"
  },
  {
    id: "2",
    title: "Weekly Academic Performance Report",
    type: "academic",
    description: "Weekly academic performance summary for all classes",
    dateRange: {
      start: "2023-06-12",
      end: "2023-06-16"
    },
    generatedAt: "2023-06-16T09:15:00",
    generatedBy: "Siti Nurhaliza",
    status: "generated",
    format: "excel",
    size: "1.2 MB"
  },
  {
    id: "3",
    title: "Monthly Facility Usage Report",
    type: "facility",
    description: "Monthly report on facility usage and maintenance",
    dateRange: {
      start: "2023-06-01",
      end: "2023-06-30"
    },
    generatedAt: "2023-06-30T14:20:00",
    generatedBy: "Rudi Hartono",
    status: "generated",
    format: "pdf",
    size: "3.7 MB"
  },
  {
    id: "4",
    title: "Quarterly Enrollment Report",
    type: "enrollment",
    description: "Quarterly student enrollment statistics",
    dateRange: {
      start: "2023-04-01",
      end: "2023-06-30"
    },
    generatedAt: "2023-07-01T10:45:00",
    generatedBy: "Dewi Lestari",
    status: "generated",
    format: "pdf",
    size: "1.8 MB"
  }
];

// Template laporan yang tersedia
const reportTemplates: ReportTemplate[] = [
  {
    id: "1",
    name: "Daily Attendance Report",
    type: "attendance",
    description: "Daily student attendance report with absence statistics",
    icon: "📋",
    category: "daily"
  },
  {
    id: "2",
    name: "Weekly Academic Performance",
    type: "academic",
    description: "Weekly summary of grades and academic progress",
    icon: "📊",
    category: "weekly"
  },
  {
    id: "3",
    name: "Monthly Behavior Report",
    type: "behavior",
    description: "Monthly student behavior and disciplinary actions",
    icon: "📝",
    category: "monthly"
  },
  {
    id: "4",
    name: "Monthly Facility Usage",
    type: "facility",
    description: "Monthly facility usage and maintenance status",
    icon: "🏫",
    category: "monthly"
  },
  {
    id: "5",
    name: "Quarterly Financial Report",
    type: "financial",
    description: "Quarterly financial summary and budget status",
    icon: "💰",
    category: "quarterly"
  },
  {
    id: "6",
    name: "Annual Enrollment Report",
    type: "enrollment",
    description: "Annual enrollment statistics and demographic data",
    icon: "👥",
    category: "yearly"
  }
];

const StaffReports = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [filteredReports, setFilteredReports] = useState<Report[]>(initialReports);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [isGenerating, setIsGenerating] = useState(false);
  const [newReport, setNewReport] = useState({
    title: "",
    type: "attendance" as Report["type"],
    dateRange: {
      start: "",
      end: ""
    },
    format: "pdf" as Report["format"]
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  // Terapkan filter saat berubah
  useEffect(() => {
    let result = [...reports];
    
    if (filter !== "all") {
      result = result.filter(report => report.type === filter);
    }
    
    setFilteredReports(result);
  }, [filter, reports]);

  // Fungsi untuk menangani perubahan filter
  const handleFilterChange = (value: string) => {
    setFilter(value);
  };

  // Fungsi untuk membuat laporan baru
  const handleGenerateReport = () => {
    if (!newReport.title || !newReport.dateRange.start || !newReport.dateRange.end) {
      alert("Please fill in all required fields");
      return;
    }
    
    const report: Report = {
      ...newReport,
      id: Date.now().toString(),
      description: `Report for ${newReport.title}`,
      generatedAt: new Date().toISOString(),
      generatedBy: user?.name || "Staff",
      status: "generating"
    };
    
    // Add to reports list
    setReports([report, ...reports]);
    setIsGenerating(false);
    setNewReport({
      title: "",
      type: "attendance",
      dateRange: {
        start: "",
        end: ""
      },
      format: "pdf"
    });
    
    // Simulate report generation
    setTimeout(() => {
      setReports(reports.map(r => 
        r.id === report.id 
          ? { ...r, status: "generated", size: Math.floor(Math.random() * 5) + 1 + " MB" } 
          : r
      ));
      
      if (selectedReport?.id === report.id) {
        setSelectedReport({
          ...report,
          status: "generated",
          size: Math.floor(Math.random() * 5) + 1 + " MB"
        });
      }
      
      alert("Report generated successfully!");
    }, 2000);
  };

  // Fungsi untuk mengunduh laporan
  const handleDownloadReport = (id: string) => {
    const report = reports.find(r => r.id === id);
    if (report) {
      alert(`Downloading ${report.title} in ${report.format.toUpperCase()} format`);
    }
  };

  // Fungsi untuk menghapus laporan
  const handleDeleteReport = (id: string) => {
    if (confirm("Are you sure you want to delete this report?")) {
      setReports(reports.filter(report => report.id !== id));
      if (selectedReport && selectedReport.id === id) {
        setSelectedReport(null);
      }
    }
  };

  // Fungsi untuk mendapatkan ikon berdasarkan tipe laporan
  const getReportIcon = (type: Report["type"]) => {
    switch (type) {
      case "attendance": return "📋";
      case "academic": return "📊";
      case "behavior": return "📝";
      case "facility": return "🏫";
      case "financial": return "💰";
      case "enrollment": return "👥";
      default: return "📄";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan tipe laporan
  const getReportColor = (type: Report["type"]) => {
    switch (type) {
      case "attendance": return "bg-blue-100 text-blue-800";
      case "academic": return "bg-green-100 text-green-800";
      case "behavior": return "bg-yellow-100 text-yellow-800";
      case "facility": return "bg-purple-100 text-purple-800";
      case "financial": return "bg-red-100 text-red-800";
      case "enrollment": return "bg-indigo-100 text-indigo-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan status
  const getStatusColor = (status: Report["status"]) => {
    switch (status) {
      case "generated": return "bg-green-100 text-green-800";
      case "generating": return "bg-yellow-100 text-yellow-800";
      case "scheduled": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk memformat tanggal
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Fungsi untuk memformat timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (!isAuthenticated || user?.role !== "staff") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">View daily and weekly reports</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Panel Kiri - Template Laporan & Pembuatan Laporan Baru */}
        <div className="lg:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle>Report Templates</CardTitle>
              <CardDescription>Choose a template to generate a new report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportTemplates.map(template => (
                  <div 
                    key={template.id} 
                    className="p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setNewReport({
                        title: template.name,
                        type: template.type,
                        dateRange: {
                          start: "",
                          end: ""
                        },
                        format: "pdf"
                      });
                      setIsGenerating(true);
                    }}
                  >
                    <div className="flex items-center">
                      <span className="text-xl mr-3">{template.icon}</span>
                      <div>
                        <h4 className="font-medium">{template.name}</h4>
                        <p className="text-sm text-gray-600">{template.description}</p>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full mt-1 inline-block">
                          {template.category.charAt(0).toUpperCase() + template.category.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {isGenerating && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Generate New Report</CardTitle>
                <CardDescription>Fill in the details to generate a report</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Title</label>
                  <input
                    type="text"
                    value={newReport.title}
                    onChange={(e) => setNewReport({...newReport, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="Enter report title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                  <select
                    value={newReport.type}
                    onChange={(e) => setNewReport({...newReport, type: e.target.value as Report["type"]})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="attendance">Attendance</option>
                    <option value="academic">Academic</option>
                    <option value="behavior">Behavior</option>
                    <option value="facility">Facility</option>
                    <option value="financial">Financial</option>
                    <option value="enrollment">Enrollment</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={newReport.dateRange.start}
                      onChange={(e) => setNewReport({...newReport, dateRange: {...newReport.dateRange, start: e.target.value}})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={newReport.dateRange.end}
                      onChange={(e) => setNewReport({...newReport, dateRange: {...newReport.dateRange, end: e.target.value}})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Format</label>
                  <select
                    value={newReport.format}
                    onChange={(e) => setNewReport({...newReport, format: e.target.value as Report["format"]})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                  </select>
                </div>
                
                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline" onClick={() => setIsGenerating(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleGenerateReport}>
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Panel Kanan - Daftar Laporan & Detail */}
        <div className="lg:w-2/3">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Generated Reports</CardTitle>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleFilterChange("all")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => handleFilterChange("attendance")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "attendance" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Attendance
                  </button>
                  <button 
                    onClick={() => handleFilterChange("academic")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "academic" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Academic
                  </button>
                  <button 
                    onClick={() => handleFilterChange("facility")}
                    className={`px-3 py-1 text-sm rounded-md ${filter === "facility" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                  >
                    Facility
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-gray-200">
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <div 
                      key={report.id} 
                      className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedReport?.id === report.id ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedReport(report)}
                    >
                      <div className="flex justify-between">
                        <h3 className="font-medium">{report.title}</h3>
                        <div className="flex space-x-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${getReportColor(report.type)}`}>
                            {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(report.status)}`}>
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                      <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>{formatDate(report.dateRange.start)} - {formatDate(report.dateRange.end)}</span>
                        <span>{report.generatedBy}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    No reports found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {selectedReport && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Report Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Title</h4>
                    <p className="font-medium">{selectedReport.title}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Description</h4>
                    <p>{selectedReport.description}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Type</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getReportColor(selectedReport.type)}`}>
                      {getReportIcon(selectedReport.type)} {selectedReport.type.charAt(0).toUpperCase() + selectedReport.type.slice(1)}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Date Range</h4>
                    <p>{formatDate(selectedReport.dateRange.start)} - {formatDate(selectedReport.dateRange.end)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Generated By</h4>
                    <p>{selectedReport.generatedBy}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Generated At</h4>
                    <p>{formatTimestamp(selectedReport.generatedAt)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getStatusColor(selectedReport.status)}`}>
                      {selectedReport.status.charAt(0).toUpperCase() + selectedReport.status.slice(1)}
                    </span>
                  </div>
                  
                  {selectedReport.size && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">File Size</h4>
                      <p>{selectedReport.size}</p>
                    </div>
                  )}
                  
                  <div className="pt-4 flex space-x-2">
                    <Button 
                      onClick={() => handleDownloadReport(selectedReport.id)}
                      disabled={selectedReport.status !== "generated"}
                      className="flex-1"
                    >
                      Download {selectedReport.format.toUpperCase()}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleDeleteReport(selectedReport.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
      </div>
    </div>
  );
};

export default StaffReports;