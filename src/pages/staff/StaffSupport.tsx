import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Definisikan tipe untuk Support Ticket
interface SupportTicket {
  id: string;
  title: string;
  description: string;
  requester: {
    id: string;
    name: string;
    role: "admin" | "teacher" | "student" | "staff" | "parent";
    email: string;
  };
  category: "technical" | "academic" | "administrative" | "facility" | "account" | "other";
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in-progress" | "resolved" | "closed";
  assignedTo?: {
    id: string;
    name: string;
    role: "admin" | "staff";
  };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolution?: string;
  tags: string[];
  attachments?: string[];
}

// Definisikan tipe untuk FAQ
interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  views: number;
  helpful: number;
}

// Data awal untuk tiket dukungan
const initialTickets: SupportTicket[] = [
  {
    id: "1",
    title: "Cannot access student portal",
    description: "I'm unable to log in to the student portal. It keeps showing 'invalid credentials' even though I'm sure my password is correct.",
    requester: {
      id: "s-112",
      name: "Budi Santoso",
      role: "student",
      email: "budi@school.edu"
    },
    category: "technical",
    priority: "high",
    status: "in-progress",
    assignedTo: {
      id: "st-001",
      name: "Ahmad Wijaya",
      role: "staff"
    },
    createdAt: "2023-06-15T08:30:00",
    updatedAt: "2023-06-15T09:15:00",
    tags: ["login", "portal", "access"],
    attachments: []
  },
  {
    id: "2",
    title: "Grade discrepancy in Mathematics",
    description: "There seems to be a mistake with my grade for the recent Mathematics exam. I scored higher than what's shown in the system.",
    requester: {
      id: "s-087",
      name: "Dewi Lestari",
      role: "student",
      email: "dewi@school.edu"
    },
    category: "academic",
    priority: "medium",
    status: "open",
    createdAt: "2023-06-14T14:20:00",
    updatedAt: "2023-06-14T14:20:00",
    tags: ["grade", "mathematics", "discrepancy"],
    attachments: []
  },
  {
    id: "3",
    title: "Projector not working in Room 201",
    description: "The projector in Room 201 is not working. We have a class presentation scheduled for tomorrow morning.",
    requester: {
      id: "t-025",
      name: "Siti Nurhaliza",
      role: "teacher",
      email: "siti@school.edu"
    },
    category: "facility",
    priority: "urgent",
    status: "in-progress",
    assignedTo: {
      id: "st-002",
      name: "Rudi Hartono",
      role: "staff"
    },
    createdAt: "2023-06-15T10:45:00",
    updatedAt: "2023-06-15T11:00:00",
    tags: ["projector", "room 201", "equipment"],
    attachments: []
  },
  {
    id: "4",
    title: "Request for parent account creation",
    description: "I would like to create a parent account to monitor my child's progress. Please let me know the process.",
    requester: {
      id: "p-034",
      name: "Susilo Bambang",
      role: "parent",
      email: "susilo@email.com"
    },
    category: "account",
    priority: "medium",
    status: "resolved",
    assignedTo: {
      id: "st-001",
      name: "Ahmad Wijaya",
      role: "staff"
    },
    createdAt: "2023-06-13T09:30:00",
    updatedAt: "2023-06-13T14:15:00",
    resolvedAt: "2023-06-13T14:15:00",
    resolution: "Provided instructions for parent account creation. User has successfully created account.",
    tags: ["parent", "account", "creation"],
    attachments: []
  },
  {
    id: "5",
    title: "Missing transcript for previous semester",
    description: "I need my transcript from the previous semester for college applications, but it's not available in the system.",
    requester: {
      id: "s-056",
      name: "Rina Andriani",
      role: "student",
      email: "rina@school.edu"
    },
    category: "administrative",
    priority: "high",
    status: "open",
    createdAt: "2023-06-15T13:20:00",
    updatedAt: "2023-06-15T13:20:00",
    tags: ["transcript", "records", "previous semester"],
    attachments: []
  }
];

// Data awal untuk FAQ
const initialFAQs: FAQ[] = [
  {
    id: "1",
    question: "How do I reset my password?",
    answer: "You can reset your password by clicking on the 'Forgot Password' link on the login page. You will receive an email with instructions to reset your password.",
    category: "Account",
    views: 125,
    helpful: 42
  },
  {
    id: "2",
    question: "Where can I view my grades?",
    answer: "You can view your grades by logging into the student portal and navigating to the 'Academics' section. Click on 'Grades' to see all your grades for the current and previous semesters.",
    category: "Academic",
    views: 98,
    helpful: 37
  },
  {
    id: "3",
    question: "How do I book a room for an event?",
    answer: "To book a room, go to the 'Facilities' section in the portal and click on 'Room Booking'. Select the date, time, and room you need, then submit your request. You will receive a confirmation email once your booking is approved.",
    category: "Facility",
    views: 76,
    helpful: 31
  },
  {
    id: "4",
    question: "How can I contact my child's teacher?",
    answer: "You can contact your child's teacher through the parent portal. Go to the 'Messages' section and select the teacher you want to contact. You can also find teacher contact information in the 'Directory' section.",
    category: "Communication",
    views: 64,
    helpful: 28
  },
  {
    id: "5",
    question: "What is the process for applying for leave?",
    answer: "To apply for leave, go to the 'Attendance' section in the portal and click on 'Leave Application'. Fill out the form with the reason for leave, dates, and any supporting documents. Submit the form for approval.",
    category: "Administrative",
    views: 57,
    helpful: 25
  }
];

const StaffSupport = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>(initialTickets);
  const [faqs] = useState<FAQ[]>(initialFAQs);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [resolution, setResolution] = useState<string>("");
  const [showResolutionModal, setShowResolutionModal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("tickets");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "staff") {
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  // Terapkan filter saat berubah
  useEffect(() => {
    let result = [...tickets];
    
    if (filter !== "all") {
      result = result.filter(ticket => ticket.status === filter);
    }
    
    if (categoryFilter !== "all") {
      result = result.filter(ticket => ticket.category === categoryFilter);
    }
    
    if (priorityFilter !== "all") {
      result = result.filter(ticket => ticket.priority === priorityFilter);
    }
    
    setFilteredTickets(result);
  }, [filter, categoryFilter, priorityFilter, tickets]);

  // Fungsi untuk menangani perubahan filter
  const handleFilterChange = (name: string, value: string) => {
    if (name === "status") setFilter(value);
    if (name === "category") setCategoryFilter(value);
    if (name === "priority") setPriorityFilter(value);
  };

  // Fungsi untuk memperbarui status tiket
  const handleStatusUpdate = (id: string, status: SupportTicket["status"]) => {
    setTickets(tickets.map(ticket => 
      ticket.id === id 
        ? { ...ticket, status, updatedAt: new Date().toISOString() } 
        : ticket
    ));
    
    if (selectedTicket && selectedTicket.id === id) {
      setSelectedTicket({
        ...selectedTicket,
        status,
        updatedAt: new Date().toISOString()
      });
    }
    
    alert(`Ticket status updated to ${status}`);
  };

  // Fungsi untuk menyelesaikan tiket
  const handleResolveTicket = () => {
    if (!selectedTicket || !resolution.trim()) {
      alert("Please provide a resolution");
      return;
    }
    
    setTickets(tickets.map(ticket => 
      ticket.id === selectedTicket.id 
        ? { 
            ...ticket, 
            status: "resolved", 
            resolution,
            resolvedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          } 
        : ticket
    ));
    
    setSelectedTicket({
      ...selectedTicket,
      status: "resolved",
      resolution,
      resolvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    setResolution("");
    setShowResolutionModal(false);
    alert("Ticket resolved successfully!");
  };

  // Fungsi untuk menandai FAQ sebagai helpful
  const handleMarkHelpful = (id: string) => {
    alert("Thank you for your feedback!");
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan kategori
  const getCategoryColor = (category: SupportTicket["category"]) => {
    switch (category) {
      case "technical": return "bg-blue-100 text-blue-800";
      case "academic": return "bg-green-100 text-green-800";
      case "administrative": return "bg-purple-100 text-purple-800";
      case "facility": return "bg-yellow-100 text-yellow-800";
      case "account": return "bg-indigo-100 text-indigo-800";
      case "other": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan prioritas
  const getPriorityColor = (priority: SupportTicket["priority"]) => {
    switch (priority) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "urgent": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan warna badge berdasarkan status
  const getStatusColor = (status: SupportTicket["status"]) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800";
      case "in-progress": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "closed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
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
        <h1 className="text-3xl font-bold">Support</h1>
        <p className="text-muted-foreground">Handle user inquiries and support requests</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex -mb-px">
          <button
            onClick={() => setActiveTab("tickets")}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === "tickets" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
          >
            Support Tickets
          </button>
          <button
            onClick={() => setActiveTab("faq")}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === "faq" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
          >
            FAQ
          </button>
        </nav>
      </div>

      {activeTab === "tickets" ? (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Daftar Tiket */}
          <div className="lg:w-2/3">
            <Card>
              <CardHeader>
                <CardTitle>Support Tickets</CardTitle>
                <CardDescription>View and manage support requests</CardDescription>
                
                {/* Filter Controls */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mr-2">Status:</label>
                    <select
                      value={filter}
                      onChange={(e) => handleFilterChange("status", e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="all">All</option>
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700 mr-2">Category:</label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => handleFilterChange("category", e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="all">All</option>
                      <option value="technical">Technical</option>
                      <option value="academic">Academic</option>
                      <option value="administrative">Administrative</option>
                      <option value="facility">Facility</option>
                      <option value="account">Account</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700 mr-2">Priority:</label>
                    <select
                      value={priorityFilter}
                      onChange={(e) => handleFilterChange("priority", e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="all">All</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-gray-200">
                  {filteredTickets.length > 0 ? (
                    filteredTickets.map((ticket) => (
                      <div 
                        key={ticket.id} 
                        className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedTicket?.id === ticket.id ? 'bg-blue-50' : ''}`}
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <div className="flex justify-between">
                          <h3 className="font-medium">{ticket.title}</h3>
                          <div className="flex space-x-2">
                            <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(ticket.status)}`}>
                              {ticket.status === "in-progress" ? "In Progress" : ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 truncate">{ticket.description}</p>
                        <div className="flex justify-between mt-2 text-xs text-gray-500">
                          <span>{ticket.requester.name} ({ticket.requester.role})</span>
                          <span>{formatTimestamp(ticket.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      No support tickets found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detail Tiket */}
          <div className="lg:w-1/3">
            <Card>
              <CardHeader>
                <CardTitle>Ticket Details</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedTicket ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Title</h4>
                      <p className="font-medium">{selectedTicket.title}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Description</h4>
                      <p>{selectedTicket.description}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Requester</h4>
                      <p>{selectedTicket.requester.name} ({selectedTicket.requester.role.charAt(0).toUpperCase() + selectedTicket.requester.role.slice(1)})</p>
                      <p className="text-sm text-gray-600">{selectedTicket.requester.email}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Category</h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getCategoryColor(selectedTicket.category)}`}>
                        {selectedTicket.category.charAt(0).toUpperCase() + selectedTicket.category.slice(1)}
                      </span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Priority</h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getPriorityColor(selectedTicket.priority)}`}>
                        {selectedTicket.priority.charAt(0).toUpperCase() + selectedTicket.priority.slice(1)}
                      </span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Status</h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm ${getStatusColor(selectedTicket.status)}`}>
                        {selectedTicket.status === "in-progress" ? "In Progress" : selectedTicket.status.charAt(0).toUpperCase() + selectedTicket.status.slice(1)}
                      </span>
                    </div>
                    
                    {selectedTicket.assignedTo && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Assigned To</h4>
                        <p>{selectedTicket.assignedTo.name} ({selectedTicket.assignedTo.role})</p>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Created At</h4>
                      <p>{formatTimestamp(selectedTicket.createdAt)}</p>
                    </div>
                    
                    {selectedTicket.updatedAt !== selectedTicket.createdAt && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Last Updated</h4>
                        <p>{formatTimestamp(selectedTicket.updatedAt)}</p>
                      </div>
                    )}
                    
                    {selectedTicket.resolution && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Resolution</h4>
                        <p className="bg-green-50 p-3 rounded-md">{selectedTicket.resolution}</p>
                      </div>
                    )}
                    
                    {selectedTicket.tags.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Tags</h4>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedTicket.tags.map((tag, index) => (
                            <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="pt-4 space-y-2">
                      {selectedTicket.status === "open" && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedTicket.id, "in-progress")}
                          className="w-full bg-yellow-600 hover:bg-yellow-700"
                        >
                          Mark as In Progress
                        </Button>
                      )}
                      
                      {selectedTicket.status === "in-progress" && (
                        <>
                          <Button 
                            onClick={() => setShowResolutionModal(true)}
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            Resolve Ticket
                          </Button>
                          <Button 
                            onClick={() => handleStatusUpdate(selectedTicket.id, "open")}
                            variant="outline"
                            className="w-full"
                          >
                            Reopen Ticket
                          </Button>
                        </>
                      )}
                      
                      {selectedTicket.status === "resolved" && (
                        <Button 
                          onClick={() => handleStatusUpdate(selectedTicket.id, "open")}
                          variant="outline"
                          className="w-full"
                        >
                          Reopen Ticket
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-5xl mb-4">🎫</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No Ticket Selected</h3>
                    <p className="text-gray-500">Select a ticket from the list to view its details</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
            <CardDescription>Common questions and answers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium">{faq.question}</h3>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {faq.category}
                    </span>
                  </div>
                  <p className="text-gray-600 mt-2">{faq.answer}</p>
                  <div className="flex justify-between mt-3 text-xs text-gray-500">
                    <span>{faq.views} views</span>
                    <button 
                      onClick={() => handleMarkHelpful(faq.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Mark as helpful ({faq.helpful})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Modal untuk Resolusi Tiket */}
      {showResolutionModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-md shadow-lg w-full max-w-md">
            <div className="p-6">
              <h3 className="text-lg font-medium mb-4">Resolve Ticket</h3>
              <p className="text-gray-600 mb-4">Please provide a resolution for this ticket:</p>
              
              <textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter resolution..."
              />
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowResolutionModal(false);
                    setResolution("");
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResolveTicket}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Resolve Ticket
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

export default StaffSupport;