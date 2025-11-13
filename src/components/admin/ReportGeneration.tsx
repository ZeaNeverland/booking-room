import React, { useState, useEffect } from "react";
import { exportReportToPDF, exportReportToWord, exportReportToExcel } from '../../lib/reportExport';
import { Report } from '../../types';
import { supabase } from '../../lib/supabase';

// Data awal untuk laporan
const initialReports: Report[] = [
  {
    id: "1",
    title: "Monthly Booking Report",
    type: "booking",
    dateRange: {
      start: "2023-05-01",
      end: "2023-05-31"
    },
    description: "Monthly Booking Report - Generated on 2023-06-01",
    generatedAt: "2023-06-01",
    generatedBy: "System"
  },
  {
    id: "2",
    title: "Weekly Revenue Report",
    type: "revenue",
    dateRange: {
      start: "2023-05-25",
      end: "2023-05-31"
    },
    description: "Weekly Revenue Report - Generated on 2023-06-01",
    generatedAt: "2023-06-01",
    generatedBy: "System"
  }
];

// Helper function to get month name
const getMonthName = (month: number): string => {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  return months[month - 1] || "";
};

// Komponen utama
export const ReportGeneration: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReport, setNewReport] = useState<{
    title: string;
    type: Report["type"];
    dateRange: {
      start: string;
      end: string;
    };
  }>({
    title: "",
    type: "booking",
    dateRange: {
      start: "",
      end: ""
    }
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [reportType, setReportType] = useState<string>("all");
  const [dateRangeOption, setDateRangeOption] = useState<"custom" | "monthly" | "yearly">("custom");
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [calendarView, setCalendarView] = useState(false);

  // Load reports from database on component mount
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('generated_at', { ascending: false });

      if (error) throw error;
      
      // Transform data to match Report interface
      const transformedReports: Report[] = data.map(item => ({
        id: item.id,
        title: item.title,
        type: item.type,
        dateRange: {
          start: item.date_range_start,
          end: item.date_range_end
        },
        description: item.description,
        generatedAt: item.generated_at,
        generatedBy: item.generated_by
      }));
      
      setReports(transformedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      // Fallback to initial reports if database fetch fails
      setReports(initialReports);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk membuat laporan baru
  const handleGenerateReport = async () => {
    const currentUser = { id: 'current-user-id', name: 'Current User' }; // This should come from auth context

    // Calculate date range based on selected option
    let startDate = newReport.dateRange.start;
    let endDate = newReport.dateRange.end;
    let reportTitle = newReport.title;
    let reportType = newReport.type as Report["type"];

    if (dateRangeOption === "monthly" && selectedMonth) {
      // Set to first and last day of selected month
      const year = selectedYear || new Date().getFullYear().toString();
      const month = selectedMonth.padStart(2, '0');
      startDate = `${year}-${month}-01`;

      // Get last day of month
      const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
      endDate = `${year}-${month}-${lastDay}`;

      if (!reportTitle) {
        reportTitle = `${getMonthName(parseInt(month))} ${year} Report`;
      }

      // Set report type to monthly if not already set to a specific type
      if (!reportType || reportType === "booking") {
        reportType = "monthly";
      }
    } else if (dateRangeOption === "yearly" && selectedYear) {
      // Set to first and last day of selected year
      startDate = `${selectedYear}-01-01`;
      endDate = `${selectedYear}-12-31`;

      if (!reportTitle) {
        reportTitle = `${selectedYear} Yearly Report`;
      }

      // Set report type to yearly if not already set to a specific type
      if (!reportType || reportType === "booking") {
        reportType = "yearly";
      }
    }

    if (reportTitle && startDate && endDate) {
      setIsGenerating(true);
      
      const reportData = {
        title: reportTitle,
        type: reportType,
        date_range_start: startDate,
        date_range_end: endDate,
        description: `${reportTitle} - Generated on ${new Date().toISOString().split('T')[0]}`,
        generated_at: new Date().toISOString().split('T')[0],
        generated_by: currentUser.name
      };

      // Insert report into database
      try {
        const { data, error } = await supabase
          .from('reports')
          .insert([reportData])
          .select();

        if (error) throw error;

        // Transform the inserted data to match Report interface
        if (data && data.length > 0) {
          const insertedReport: Report = {
            id: data[0].id,
            title: data[0].title,
            type: data[0].type,
            dateRange: {
              start: data[0].date_range_start,
              end: data[0].date_range_end
            },
            description: data[0].description,
            generatedAt: data[0].generated_at,
            generatedBy: data[0].generated_by
          };
          
          // Add the new report to the state
          setReports([insertedReport, ...reports]);
          setSelectedReport(insertedReport);
        }

        // Reset form
        setNewReport({
          title: "",
          type: "booking",
          dateRange: {
            start: "",
            end: ""
          }
        });
        setSelectedMonth("");
        setSelectedYear(new Date().getFullYear().toString());
        setDateRangeOption("custom");
      } catch (error) {
        console.error('Error inserting report:', error);
        // Show error to user
        alert('Failed to generate report. Please try again.');
      } finally {
        setIsGenerating(false);
      }
    }
  };

  // Fungsi untuk menghapus laporan
  const handleDeleteReport = async (id: string) => {
    try {
      const { error } = await supabase
        .from('reports')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Update state only after successful deletion
      setReports(reports.filter(report => report.id !== id));
      if (selectedReport && selectedReport.id === id) {
        setSelectedReport(null);
      }
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report. Please try again.');
    }
  };

  // Filter berdasarkan jenis laporan
  const filteredReports = reportType === "all"
    ? reports
    : reports.filter(report => report.type === reportType);

  // Fungsi untuk mendapatkan ikon berdasarkan jenis laporan
  const getReportIcon = (type: Report["type"]) => {
    switch (type) {
      case "booking": return "📅";
      case "revenue": return "💰";
      case "customer": return "👥";
      case "activity": return "📊";
      case "daily": return "📅";
      case "weekly": return "📅";
      case "monthly": return "📅";
      case "yearly": return "📅";
      default: return "📄";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan jenis laporan
  const getReportColor = (type: Report["type"]) => {
    switch (type) {
      case "booking": return "bg-blue-100 text-blue-800";
      case "revenue": return "bg-green-100 text-green-800";
      case "customer": return "bg-purple-100 text-purple-800";
      case "activity": return "bg-yellow-100 text-yellow-800";
      case "daily": return "bg-indigo-100 text-indigo-800";
      case "weekly": return "bg-indigo-100 text-indigo-800";
      case "monthly": return "bg-indigo-100 text-indigo-800";
      case "yearly": return "bg-indigo-100 text-indigo-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Data dummy untuk preview laporan
  const getPreviewData = (type: Report["type"]) => {
    switch (type) {
      case "booking":
        return {
          totalBookings: 42,
          approvedBookings: 35,
          cancelledBookings: 5,
          pendingBookings: 2,
          mostBookedService: "Haircut",
          averageBookingValue: "$45"
        };
      case "revenue":
        return {
          totalRevenue: "$3,450",
          averageDailyRevenue: "$115",
          highestRevenueDay: "2023-05-27 ($210)",
          lowestRevenueDay: "2023-05-23 ($65)",
          revenueByService: {
            "Haircut": "$1,200",
            "Hair Coloring": "$980",
            "Beard Trim": "$570",
            "Facial": "$700"
          }
        };
      case "customer":
        return {
          totalCustomers: 38,
          newCustomers: 12,
          returningCustomers: 26,
          topCustomer: "John Doe (5 visits)",
          customerRetentionRate: "68%"
        };
      case "activity":
        return {
          peakHours: "10:00 - 14:00",
          busiestDay: "Friday",
          averageAppointmentsPerDay: 8.4,
          cancellationRate: "12%",
          noShowRate: "5%"
        };
      case "daily":
        return {
          bookingsToday: 12,
          revenueToday: "$540",
          staffOnDuty: 3,
          pendingRequests: 2
        };
      case "weekly":
        return {
          totalBookings: 68,
          totalRevenue: "$3,060",
          busiestDay: "Friday (18 bookings)",
          servicesRendered: 68
        };
      case "monthly":
        return {
          totalBookings: 284,
          totalRevenue: "$12,780",
          averageDailyBookings: 9.5,
          topService: "Haircut (85 bookings)"
        };
      case "yearly":
        return {
          totalBookings: 3245,
          totalRevenue: "$142,980",
          averageMonthlyBookings: 270,
          topService: "Haircut (980 bookings)"
        };
      default:
        return {};
    }
  };

  // Generate month options
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  // Generate year options (last 10 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear - i);

  // Format date for display
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get table data based on report type
  const getTableData = (type: Report["type"]) => {
    switch (type) {
      case "revenue":
        return [
          { service: "Haircut", revenue: "$1,200", percentage: "35%" },
          { service: "Hair Coloring", revenue: "$980", percentage: "28%" },
          { service: "Facial", revenue: "$700", percentage: "20%" },
          { service: "Beard Trim", revenue: "$570", percentage: "17%" }
        ];
      case "booking":
        return [
          { date: "2023-05-01", service: "Haircut", customer: "John Doe", status: "Completed" },
          { date: "2023-05-02", service: "Hair Coloring", customer: "Jane Smith", status: "Completed" },
          { date: "2023-05-03", service: "Facial", customer: "Robert Johnson", status: "Cancelled" },
          { date: "2023-05-04", service: "Beard Trim", customer: "Mike Wilson", status: "Completed" },
          { date: "2023-05-05", service: "Haircut", customer: "Sarah Brown", status: "Pending" }
        ];
      case "customer":
        return [
          { name: "John Doe", visits: 5, lastVisit: "2023-05-28", totalSpent: "$225" },
          { name: "Jane Smith", visits: 4, lastVisit: "2023-05-25", totalSpent: "$320" },
          { name: "Robert Johnson", visits: 3, lastVisit: "2023-05-20", totalSpent: "$180" },
          { name: "Mike Wilson", visits: 3, lastVisit: "2023-05-18", totalSpent: "$150" },
          { name: "Sarah Brown", visits: 2, lastVisit: "2023-05-15", totalSpent: "$120" }
        ];
      default:
        return [];
    }
  };

  // Get table headers based on report type
  const getTableHeaders = (type: Report["type"]) => {
    switch (type) {
      case "revenue":
        return ["Service", "Revenue", "Percentage"];
      case "booking":
        return ["Date", "Service", "Customer", "Status"];
      case "customer":
        return ["Customer Name", "Visits", "Last Visit", "Total Spent"];
      default:
        return [];
    }
  };

  // Toggle calendar view
  const toggleCalendarView = () => {
    setCalendarView(!calendarView);
  };

  // Handle calendar date selection for download
  const handleCalendarDownload = (date: string) => {
    // Find reports that match the selected date
    const reportsForDate = reports.filter(report =>
      report.generatedAt === date ||
      (new Date(report.dateRange.start) <= new Date(date) && new Date(report.dateRange.end) >= new Date(date))
    );

    if (reportsForDate.length > 0) {
      // For demo purposes, we'll just download the first report found
      const reportToDownload = reportsForDate[0];
      exportReportToPDF(reportToDownload);
    } else {
      alert("No reports found for the selected date");
    }
  };

  // Calendar component
  const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year: number, month: number) => {
      return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
      return new Date(year, month, 1).getDay();
    };

    const prevMonth = () => {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const renderCalendar = () => {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      const firstDayOfMonth = getFirstDayOfMonth(year, month);

      const days = [];

      // Empty cells for days before the first day of the month
      for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`empty-${i}`} className="p-2 border border-gray-200"></div>);
      }

      // Cells for each day of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        const hasReport = reports.some(report =>
          report.generatedAt === dateStr ||
          (new Date(report.dateRange.start) <= new Date(dateStr) && new Date(report.dateRange.end) >= new Date(dateStr))
        );

        days.push(
          <div
            key={day}
            className={`p-2 border border-gray-200 cursor-pointer text-center ${hasReport ? 'bg-blue-100 hover:bg-blue-200' : 'hover:bg-gray-100'
              }`}
            onClick={() => hasReport && handleCalendarDownload(dateStr)}
          >
            <div className={hasReport ? 'font-bold' : ''}>{day}</div>
            {hasReport && <div className="text-xs">📄</div>}
          </div>
        );
      }

      return days;
    };

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return (
      <div className="bg-white p-6 rounded-lg shadow-lg border">
        <div className="flex justify-between items-center mb-4">
          <button onClick={prevMonth} className="px-4 py-2 bg-gray-200 rounded-lg">‹</button>
          <h3 className="text-xl font-semibold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button onClick={nextMonth} className="px-4 py-2 bg-gray-200 rounded-lg">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="p-2 text-center font-medium text-gray-700">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {renderCalendar()}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-blue-100 mr-2"></div>
            <span>Click on highlighted dates to download reports</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Report Generation</h2>
          <p className="text-base text-muted-foreground mt-1">Generate and manage system reports</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={toggleCalendarView}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition text-sm font-medium"
          >
            {calendarView ? "Back to Table View" : "Calendar View"}
          </button>
          <button
            onClick={() => setIsGenerating(!isGenerating)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium"
          >
            {isGenerating ? "Cancel" : "Generate New Report"}
          </button>
        </div>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="bg-white p-6 rounded-lg shadow-lg border text-center">
          <p>Loading reports...</p>
        </div>
      )}

      {/* Calendar View */}
      {calendarView ? (
        <CalendarView />
      ) : (
        <>
          {/* Form untuk membuat laporan baru */}
          {isGenerating && (
            <div className="bg-white p-6 rounded-lg shadow-lg border">
              <h3 className="text-xl font-medium mb-6">Generate New Report</h3>

              {/* Date Range Options */}
              <div className="mb-6">
                <label className="block text-base font-medium text-gray-700 mb-3">Date Range Option</label>
                <div className="flex space-x-6">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      className="form-radio h-5 w-5 text-blue-600"
                      checked={dateRangeOption === "custom"}
                      onChange={() => setDateRangeOption("custom")}
                    />
                    <span className="ml-3 text-base">Custom Date Range</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      className="form-radio h-5 w-5 text-blue-600"
                      checked={dateRangeOption === "monthly"}
                      onChange={() => setDateRangeOption("monthly")}
                    />
                    <span className="ml-3 text-base">Monthly</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      className="form-radio h-5 w-5 text-blue-600"
                      checked={dateRangeOption === "yearly"}
                      onChange={() => setDateRangeOption("yearly")}
                    />
                    <span className="ml-3 text-base">Yearly</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-base font-medium text-gray-700 mb-2">Report Title</label>
                  <input
                    type="text"
                    value={newReport.title}
                    onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                    placeholder="Enter report title"
                  />
                </div>
                <div>
                  <label className="block text-base font-medium text-gray-700 mb-2">Report Type</label>
                  <select
                    value={newReport.type}
                    onChange={(e) => setNewReport({ ...newReport, type: e.target.value as Report["type"] })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                  >
                    <option value="booking">Booking Report</option>
                    <option value="revenue">Revenue Report</option>
                    <option value="customer">Customer Report</option>
                    <option value="activity">Activity Report</option>
                    <option value="daily">Daily Report</option>
                    <option value="weekly">Weekly Report</option>
                    <option value="monthly">Monthly Report</option>
                    <option value="yearly">Yearly Report</option>
                  </select>
                </div>

                {dateRangeOption === "custom" && (
                  <>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">Start Date</label>
                      <input
                        type="date"
                        value={newReport.dateRange.start}
                        onChange={(e) => setNewReport({ ...newReport, dateRange: { ...newReport.dateRange, start: e.target.value } })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                      />
                    </div>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">End Date</label>
                      <input
                        type="date"
                        value={newReport.dateRange.end}
                        onChange={(e) => setNewReport({ ...newReport, dateRange: { ...newReport.dateRange, end: e.target.value } })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                      />
                    </div>
                  </>
                )}

                {dateRangeOption === "monthly" && (
                  <>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">Select Month</label>
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                      >
                        <option value="">Select Month</option>
                        {monthOptions.map(month => (
                          <option key={month} value={month.toString()}>
                            {getMonthName(month)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">Select Year</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                      >
                        {yearOptions.map(year => (
                          <option key={year} value={year.toString()}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {dateRangeOption === "yearly" && (
                  <div>
                    <label className="block text-base font-medium text-gray-700 mb-2">Select Year</label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base"
                    >
                      {yearOptions.map(year => (
                        <option key={year} value={year.toString()}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="mt-6">
                <button
                  onClick={handleGenerateReport}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-sm font-medium"
                >
                  Generate Report
                </button>
              </div>
            </div>
          )}

          {/* Table-based layout for reports */}
          <div className="bg-white shadow-lg rounded-lg overflow-hidden border">
            <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center">
              <h3 className="font-medium text-base">Generated Reports</h3>
              <div className="flex space-x-2">
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value="all">All Types</option>
                  <option value="booking">Booking</option>
                  <option value="revenue">Revenue</option>
                  <option value="customer">Customer</option>
                  <option value="activity">Activity</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="py-3 px-4 text-left font-semibold text-gray-700 border-b">Title</th>
                    <th className="py-3 px-4 text-left font-semibold text-gray-700 border-b">Type</th>
                    <th className="py-3 px-4 text-left font-semibold text-gray-700 border-b">Date Range</th>
                    <th className="py-3 px-4 text-left font-semibold text-gray-700 border-b">Generated</th>
                    <th className="py-3 px-4 text-left font-semibold text-gray-700 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length > 0 ? (
                    filteredReports.map((report) => (
                      <tr
                        key={report.id}
                        className={`hover:bg-gray-50 cursor-pointer ${selectedReport?.id === report.id ? 'bg-blue-50' : ''}`}
                        onClick={() => setSelectedReport(report)}
                      >
                        <td className="py-2 px-3 border-b">
                          <div className="flex items-center">
                            <span className="mr-1 text-base">{getReportIcon(report.type)}</span>
                            <span className="font-medium text-sm">{report.title}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 border-b">
                          <span className={`text-xs px-2 py-1 rounded-full ${getReportColor(report.type)}`}>
                            {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                          </span>
                        </td>
                        <td className="py-2 px-3 border-b text-sm">
                          {formatDate(report.dateRange.start)} to {formatDate(report.dateRange.end)}
                        </td>
                        <td className="py-2 px-3 border-b text-sm">
                          {formatDate(report.generatedAt)}
                        </td>
                        <td className="py-2 px-3 border-b">
                          <div className="flex space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                exportReportToPDF(report);
                              }}
                              className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                            >
                              PDF
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                exportReportToWord(report);
                              }}
                              className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                            >
                              Word
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                exportReportToExcel(report);
                              }}
                              className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                            >
                              Excel
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteReport(report.id);
                              }}
                              className="px-2 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 px-4 text-center text-gray-500">
                        {loading ? "Loading reports..." : "No reports found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Report Preview */}
          {selectedReport && (
            <div className="bg-white shadow-lg rounded-lg overflow-hidden border mt-6">
              <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="font-medium text-base">
                  {selectedReport.title} Preview
                </h3>
                <div className="flex space-x-2">
                  <button className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-md text-sm hover:bg-gray-300 transition">
                    Print
                  </button>
                  <button
                    onClick={() => exportReportToPDF(selectedReport)}
                    className="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition"
                  >
                    Export as PDF
                  </button>
                  <button
                    onClick={() => exportReportToWord(selectedReport)}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"
                  >
                    Export as Word
                  </button>
                  <button
                    onClick={() => exportReportToExcel(selectedReport)}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition"
                  >
                    Export as Excel
                  </button>
                </div>
              </div>
              <div className="p-6">
                <div className="report-content">
                  {/* Report Header */}
                  <div className="mb-8 text-center border-b pb-6">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-2xl font-bold">SM</span>
                      </div>
                    </div>
                    <h1 className="text-3xl font-bold mb-2">{selectedReport.title}</h1>
                    <p className="text-lg text-gray-600 mb-4">{selectedReport.description}</p>
                    <div className="flex justify-center space-x-8 text-base">
                      <div>
                        <span className="font-medium">Period:</span> {formatDate(selectedReport.dateRange.start)} - {formatDate(selectedReport.dateRange.end)}
                      </div>
                      <div>
                        <span className="font-medium">Generated:</span> {formatDate(selectedReport.generatedAt)}
                      </div>
                      <div>
                        <span className="font-medium">By:</span> {selectedReport.generatedBy}
                      </div>
                    </div>
                  </div>

                  {/* Report Details */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 pb-2 border-b">Report Details</h2>
                    <div className="grid grid-cols-2 gap-4 text-base">
                      <div className="text-gray-600">Type:</div>
                      <div className="flex items-center">
                        <span className="mr-2 text-xl">{getReportIcon(selectedReport.type)}</span>
                        <span className={`px-3 py-1 rounded-full text-sm ${getReportColor(selectedReport.type)}`}>
                          {selectedReport.type.charAt(0).toUpperCase() + selectedReport.type.slice(1)}
                        </span>
                      </div>
                      <div className="text-gray-600">Date Range:</div>
                      <div>{formatDate(selectedReport.dateRange.start)} to {formatDate(selectedReport.dateRange.end)}</div>
                      <div className="text-gray-600">Generated:</div>
                      <div>{formatDate(selectedReport.generatedAt)}</div>
                      <div className="text-gray-600">Generated By:</div>
                      <div>{selectedReport.generatedBy}</div>
                    </div>
                  </div>

                  {/* Report Data */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 pb-2 border-b">Report Data</h2>
                    <div className="bg-gray-50 p-6 rounded-lg border">
                      {Object.entries(getPreviewData(selectedReport.type)).map(([key, value]) => (
                        <div key={key} className="mb-4 last:mb-0">
                          <div className="text-base text-gray-600 font-medium capitalize mb-1">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </div>
                          <div className="font-medium text-lg">
                            {typeof value === 'object' ? (
                              <ul className="list-disc pl-5 mt-2 space-y-1">
                                {Object.entries(value as Record<string, unknown>).map(([subKey, subValue]) => (
                                  <li key={subKey} className="text-base">
                                    <span className="font-medium">{subKey}:</span> {String(subValue)}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <span>{String(value)}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Table Data */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 pb-2 border-b">Detailed Data</h2>
                    <div className="overflow-x-auto">
                      <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                        <thead>
                          <tr className="bg-gray-100">
                            {getTableHeaders(selectedReport.type).map((header, index) => (
                              <th key={index} className="py-3 px-4 text-left font-semibold text-gray-700 border-b">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {getTableData(selectedReport.type).map((row, rowIndex) => (
                            <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              {Object.values(row).map((cell, cellIndex) => (
                                <td key={cellIndex} className="py-3 px-4 border-b text-gray-700">
                                  {String(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Visual Representation */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 pb-2 border-b">Visual Representation</h2>
                    <div className="bg-gray-100 p-8 rounded-lg border flex items-center justify-center min-h-[300px]">
                      <div className="text-center w-full">
                        <div className="text-6xl mb-4">📊</div>
                        <h3 className="text-xl font-medium mb-2">Data Visualization</h3>
                        <p className="text-gray-600 mb-6">This section contains charts and graphs representing the data above</p>

                        {/* Enhanced chart representation based on report type */}
                        {selectedReport.type === "revenue" && (
                          <div className="max-w-2xl mx-auto">
                            <div className="mb-6">
                              <h4 className="text-lg font-medium mb-3">Revenue by Service</h4>
                              <div className="space-y-4">
                                {Object.entries(getPreviewData(selectedReport.type).revenueByService as Record<string, string>).map(([service, revenue], index) => {
                                  const revenueValue = parseInt(revenue.replace(/[^0-9]/g, ''));
                                  const maxRevenue = 1200;
                                  const percentage = (revenueValue / maxRevenue) * 100;

                                  return (
                                    <div key={service} className="flex items-center">
                                      <div className="w-32 text-sm font-medium">{service}</div>
                                      <div className="flex-1 ml-4">
                                        <div className="w-full bg-gray-300 rounded-full h-6">
                                          <div
                                            className="bg-blue-600 h-6 rounded-full flex items-center justify-end pr-2"
                                            style={{ width: `${percentage}%` }}
                                          >
                                            <span className="text-xs text-white font-medium">{revenue}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {selectedReport.type === "booking" && (
                          <div className="max-w-2xl mx-auto">
                            <div className="mb-6">
                              <h4 className="text-lg font-medium mb-3">Booking Status</h4>
                              <div className="flex justify-center items-end h-40 space-x-8">
                                <div className="flex flex-col items-center">
                                  <div className="w-16 bg-green-500 rounded-t" style={{ height: '120px' }}></div>
                                  <span className="mt-2 text-sm font-medium">Approved</span>
                                  <span className="text-xs">35</span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <div className="w-16 bg-yellow-500 rounded-t" style={{ height: '20px' }}></div>
                                  <span className="mt-2 text-sm font-medium">Pending</span>
                                  <span className="text-xs">2</span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <div className="w-16 bg-red-500 rounded-t" style={{ height: '30px' }}></div>
                                  <span className="mt-2 text-sm font-medium">Cancelled</span>
                                  <span className="text-xs">5</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {selectedReport.type !== "revenue" && selectedReport.type !== "booking" && (
                          <div className="mt-6 max-w-md mx-auto">
                            <div className="flex items-end justify-center space-x-4 h-40">
                              <div className="flex flex-col items-center">
                                <div className="w-12 bg-blue-500 rounded-t" style={{ height: '60%' }}></div>
                                <span className="text-xs mt-1">Q1</span>
                              </div>
                              <div className="flex flex-col items-center">
                                <div className="w-12 bg-blue-500 rounded-t" style={{ height: '80%' }}></div>
                                <span className="text-xs mt-1">Q2</span>
                              </div>
                              <div className="flex flex-col items-center">
                                <div className="w-12 bg-blue-500 rounded-t" style={{ height: '45%' }}></div>
                                <span className="text-xs mt-1">Q3</span>
                              </div>
                              <div className="flex flex-col items-center">
                                <div className="w-12 bg-blue-500 rounded-t" style={{ height: '90%' }}></div>
                                <span className="text-xs mt-1">Q4</span>
                              </div>
                            </div>
                            <p className="text-sm text-gray-500 mt-4">Sample {selectedReport.type} data visualization</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Report Footer */}
                  <div className="mt-8 pt-6 border-t text-center text-gray-500 text-sm">
                    <p>Generated by Admin Panel Sistem Manajemen on {new Date().toLocaleDateString()}</p>
                    <p className="mt-1">This is an automatically generated report. For questions, contact the system administrator.</p>
                    <div className="mt-4 flex justify-center space-x-6">
                      <div>Page 1 of 1</div>
                      <div>Confidential</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};