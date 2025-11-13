import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

// Definisikan tipe untuk Room (dalam konteks sekolah, kita sebut sebagai Classroom)
interface Classroom {
  id: string;
  name: string;
  type: "Classroom" | "Laboratory" | "Library" | "Auditorium" | "Computer Lab" | "Science Lab";
  capacity: number;
  description: string;
  facilities: string[];
  status: "available" | "in-use" | "maintenance" | "cleaning";
  floor: number;
  building: string;
  location: string; // Menambahkan properti location yang sebelumnya tidak ada
  image?: string;
}

// Komponen utama
const RoomManagement: React.FC = () => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newClassroom, setNewClassroom] = useState<Omit<Classroom, "id">>({
    name: "",
    type: "Classroom",
    capacity: 30,
    description: "",
    facilities: [],
    status: "available",
    floor: 1,
    building: "Main Building",
    location: "" // Menambahkan inisialisasi untuk location
  });
  const [isAdding, setIsAdding] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [facilityInput, setFacilityInput] = useState<string>("");

  // Fetch classrooms from Supabase
  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Attempting to fetch rooms from Supabase...");

      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('name');

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Data fetched from Supabase:', data);
      console.log('Number of rooms:', data?.length || 0);

      // Transform data to match Classroom interface
      const transformedClassrooms: Classroom[] = (data || []).map(item => {
        let facilities = [];
        try {
          if (item.facilities) {
            facilities = typeof item.facilities === 'string' ? JSON.parse(item.facilities) : item.facilities;
          }
        } catch (error) {
          console.error('Error parsing facilities:', error);
          facilities = [];
        }

        return {
          id: item.id || '',
          name: item.name || '',
          type: item.type || 'Classroom',
          capacity: item.capacity || 0,
          description: item.description || '',
          facilities: facilities,
          status: item.status || 'available',
          floor: item.floor || 1,
          building: item.building || '',
          location: item.location || "",
          image: item.image || `https://source.unsplash.com/featured/?classroom,school&${Date.now()}`
        };
      });

      console.log('Transformed classrooms:', transformedClassrooms);
      console.log('Number of transformed classrooms:', transformedClassrooms.length);
      setClassrooms(transformedClassrooms);
    } catch (error: unknown) {
      console.error('Error fetching classrooms:', error);
      const message = error instanceof Error ? error.message : String(error);
      setError(`Failed to fetch classrooms: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk menambah ruangan/kelas baru
  const handleAddClassroom = async () => {
    if (!newClassroom.name.trim()) {
      alert("Classroom name is required");
      return;
    }

    if (newClassroom.capacity <= 0) {
      alert("Capacity must be greater than 0");
      return;
    }

    try {
      console.log("Adding new classroom...");
      console.log("Classroom data:", newClassroom);

      const { data, error } = await supabase
        .from('rooms')
        .insert([
          {
            name: newClassroom.name,
            type: newClassroom.type,
            capacity: newClassroom.capacity,
            description: newClassroom.description,
            facilities: JSON.stringify(newClassroom.facilities),
            status: newClassroom.status,
            floor: newClassroom.floor,
            building: newClassroom.building,
            location: newClassroom.location, // Menambahkan location ke insert
            image: `https://source.unsplash.com/featured/?classroom,school&${Date.now()}`
          }
        ])
        .select();

      if (error) {
        console.error('Error adding classroom:', error);
        throw error;
      }

      console.log('Added classroom:', data);

      // Transform and add to local state
      if (data && data.length > 0) {
        const classroom: Classroom = {
          id: data[0].id,
          name: data[0].name,
          type: data[0].type,
          capacity: data[0].capacity,
          description: data[0].description,
          facilities: data[0].facilities ? JSON.parse(data[0].facilities) : [],
          status: data[0].status,
          floor: data[0].floor,
          building: data[0].building,
          location: data[0].location || "", // Menambahkan default value untuk location
          image: data[0].image
        };
        setClassrooms([...classrooms, classroom]);
      }

      setNewClassroom({
        name: "",
        type: "Classroom",
        capacity: 30,
        description: "",
        facilities: [],
        status: "available",
        floor: 1,
        building: "Main Building",
        location: "" // Menambahkan inisialisasi untuk location
      });
      setIsAdding(false);
    } catch (error: unknown) {
      console.error('Error adding classroom:', error);
      const message = error instanceof Error ? error.message : String(error);
      alert(`Failed to add classroom: ${message}`);
    }
  };

  // Fungsi untuk memulai edit ruangan/kelas
  const handleStartEdit = (classroom: Classroom) => {
    setEditingClassroom({ ...classroom });
    setFacilityInput("");
  };

  // Fungsi untuk menyimpan perubahan edit
  const handleSaveEdit = async () => {
    if (editingClassroom) {
      try {
        console.log("Updating classroom...");
        console.log("Classroom data:", editingClassroom);

        const { error } = await supabase
          .from('rooms')
          .update({
            name: editingClassroom.name,
            type: editingClassroom.type,
            capacity: editingClassroom.capacity,
            description: editingClassroom.description,
            facilities: JSON.stringify(editingClassroom.facilities),
            status: editingClassroom.status,
            floor: editingClassroom.floor,
            building: editingClassroom.building,
            location: editingClassroom.location, // Menambahkan location ke update
            image: editingClassroom.image
          })
          .eq('id', editingClassroom.id);

        if (error) {
          console.error('Error updating classroom:', error);
          throw error;
        }

        console.log("Classroom updated successfully");

        // Update local state
        setClassrooms(classrooms.map(room => room.id === editingClassroom.id ? editingClassroom : room));
        setEditingClassroom(null);
      } catch (error: unknown) {
        console.error('Error updating classroom:', error);
        const message = error instanceof Error ? error.message : String(error);
        alert(`Failed to update classroom: ${message}`);
      }
    }
  };

  // Fungsi untuk menghapus ruangan/kelas
  const handleDeleteClassroom = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this classroom?")) {
      try {
        console.log(`Deleting classroom with ID: ${id}`);

        const { error } = await supabase
          .from('rooms')
          .delete()
          .eq('id', id);

        if (error) {
          console.error('Error deleting classroom:', error);
          throw error;
        }

        console.log("Classroom deleted successfully");

        // Update local state
        setClassrooms(classrooms.filter(room => room.id !== id));
        if (editingClassroom && editingClassroom.id === id) {
          setEditingClassroom(null);
        }
      } catch (error: unknown) {
        console.error('Error deleting classroom:', error);
        const message = error instanceof Error ? error.message : String(error);
        alert(`Failed to delete classroom: ${message}`);
      }
    }
  };

  // Fungsi untuk menambah fasilitas
  const handleAddFacility = (isNewClassroom = false) => {
    if (facilityInput.trim()) {
      if (isNewClassroom) {
        setNewClassroom({
          ...newClassroom,
          facilities: [...newClassroom.facilities, facilityInput.trim()]
        });
      } else if (editingClassroom) {
        setEditingClassroom({
          ...editingClassroom,
          facilities: [...editingClassroom.facilities, facilityInput.trim()]
        });
      }
      setFacilityInput("");
    }
  };

  // Fungsi untuk menghapus fasilitas
  const handleRemoveFacility = (index: number, isNewClassroom = false) => {
    if (isNewClassroom) {
      const updatedFacilities = [...newClassroom.facilities];
      updatedFacilities.splice(index, 1);
      setNewClassroom({
        ...newClassroom,
        facilities: updatedFacilities
      });
    } else if (editingClassroom) {
      const updatedFacilities = [...editingClassroom.facilities];
      updatedFacilities.splice(index, 1);
      setEditingClassroom({
        ...editingClassroom,
        facilities: updatedFacilities
      });
    }
  };

  // Filter berdasarkan status
  const filteredClassrooms = filter === "all"
    ? classrooms
    : classrooms.filter(room => room && room.status === filter);

  // Fungsi untuk mendapatkan warna badge berdasarkan status
  const getStatusColor = (status: Classroom["status"]) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "in-use": return "bg-red-100 text-red-800";
      case "maintenance": return "bg-yellow-100 text-yellow-800";
      case "cleaning": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Fungsi untuk mendapatkan ikon berdasarkan tipe ruangan
  const getTypeIcon = (type: Classroom["type"]) => {
    switch (type) {
      case "Classroom": return "🏫";
      case "Laboratory": return "🔬";
      case "Library": return "📚";
      case "Auditorium": return "🎭";
      case "Computer Lab": return "💻";
      case "Science Lab": return "🧪";
      default: return "🏢";
    }
  };

  // Fungsi untuk test koneksi
  const testConnection = async () => {
    try {
      setError(null);
      console.log("Testing Supabase connection...");

      const { data, error } = await supabase.from('rooms').select('count', { count: 'exact', head: true });

      if (error) {
        console.error('Connection test failed:', error);
        setError(`Connection test failed: ${error.message}`);
        alert("Connection to Supabase failed");
      } else {
        console.log(`Connection successful. Total rooms: ${data}`);
        setError(`Connection successful. Total rooms: ${data}`);
        alert("Connection to Supabase successful");
      }
    } catch (error: unknown) {
      console.error('Test error:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      setError(`Test error: ${errorMessage}`);
      alert("Error testing connection");
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Classroom Management</h2>
        <div className="flex space-x-2">
          <button
            onClick={testConnection}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            Test Connection
          </button>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            {isAdding ? "Cancel" : "Add New Classroom"}
          </button>
        </div>
      </div>

      {/* Debug Info Panel */}
      <div className="bg-gray-100 p-4 rounded-md">
        <h3 className="font-medium mb-2">Debug Information</h3>
        <div className="text-xs font-mono bg-black text-green-400 p-2 rounded max-h-32 overflow-y-auto">
          <div>No debug information available</div>
        </div>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="flex justify-center items-center h-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2">Loading classrooms...</p>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p>{error}</p>
          <div className="mt-2">
            <button
              onClick={fetchClassrooms}
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 mr-2"
            >
              Retry
            </button>
            <button
              onClick={() => setError(null)}
              className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Form untuk menambah ruangan/kelas baru */}
      {isAdding && (
        <div className="bg-white p-4 rounded-md shadow-md">
          <h3 className="text-lg font-medium mb-4">Add New Classroom</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Classroom Name</label>
              <input
                type="text"
                value={newClassroom.name}
                onChange={(e) => setNewClassroom({ ...newClassroom, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter classroom name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Classroom Type</label>
              <select
                value={newClassroom.type}
                onChange={(e) => setNewClassroom({ ...newClassroom, type: e.target.value as Classroom["type"] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="Classroom">Classroom</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Library">Library</option>
                <option value="Auditorium">Auditorium</option>
                <option value="Computer Lab">Computer Lab</option>
                <option value="Science Lab">Science Lab</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input
                type="number"
                min="1"
                value={newClassroom.capacity}
                onChange={(e) => setNewClassroom({ ...newClassroom, capacity: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Building</label>
              <input
                type="text"
                value={newClassroom.building}
                onChange={(e) => setNewClassroom({ ...newClassroom, building: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter building name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={newClassroom.location}
                onChange={(e) => setNewClassroom({ ...newClassroom, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter location"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
              <input
                type="number"
                min="1"
                value={newClassroom.floor}
                onChange={(e) => setNewClassroom({ ...newClassroom, floor: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={newClassroom.status}
                onChange={(e) => setNewClassroom({ ...newClassroom, status: e.target.value as Classroom["status"] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="available">Available</option>
                <option value="in-use">In Use</option>
                <option value="maintenance">Maintenance</option>
                <option value="cleaning">Cleaning</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={newClassroom.description}
                onChange={(e) => setNewClassroom({ ...newClassroom, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={2}
                placeholder="Enter classroom description"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Facilities</label>
              <div className="flex mb-2">
                <input
                  type="text"
                  value={facilityInput}
                  onChange={(e) => setFacilityInput(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Add a facility"
                />
                <button
                  type="button"
                  onClick={() => handleAddFacility(true)}
                  className="ml-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {newClassroom.facilities.map((facility, index) => (
                  <span key={index} className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-sm">
                    {facility}
                    <button
                      type="button"
                      onClick={() => handleRemoveFacility(index, true)}
                      className="ml-1 text-blue-800 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={handleAddClassroom}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
            >
              Save Classroom
            </button>
          </div>
        </div>
      )}

      {/* Filter controls */}
      <div className="flex space-x-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-md ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("available")}
          className={`px-3 py-1 rounded-md ${filter === "available" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Available
        </button>
        <button
          onClick={() => setFilter("in-use")}
          className={`px-3 py-1 rounded-md ${filter === "in-use" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          In Use
        </button>
        <button
          onClick={() => setFilter("maintenance")}
          className={`px-3 py-1 rounded-md ${filter === "maintenance" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Maintenance
        </button>
        <button
          onClick={() => setFilter("cleaning")}
          className={`px-3 py-1 rounded-md ${filter === "cleaning" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Cleaning
        </button>
      </div>

      {/* Daftar ruangan/kelas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClassrooms.length > 0 ? (
          filteredClassrooms.map((classroom) => (
            <div key={classroom.id} className="bg-white rounded-md shadow-md overflow-hidden">
              <div className="h-48 bg-gray-200 relative">
                <img
                  src={classroom.image}
                  alt={classroom.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback jika gambar gagal dimuat
                    const target = e.target as HTMLImageElement;
                    target.src = `https://source.unsplash.com/featured/?classroom,school&${Date.now()}`;
                  }}
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(classroom.status)}`}>
                    {classroom.status === "in-use" ? "In Use" : classroom.status.charAt(0).toUpperCase() + classroom.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold">{classroom.name || 'Unnamed Room'}</h3>
                  <span className="text-sm bg-gray-100 px-2 py-1 rounded flex items-center">
                    <span className="mr-1">{getTypeIcon(classroom.type)}</span>
                    {classroom.type || 'Classroom'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{classroom.description || 'No description'}</p>
                <div className="mt-3">
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    Capacity: {classroom.capacity} {classroom.capacity > 1 ? 'students' : 'student'}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    {classroom.building || 'Unknown'}, {classroom.location || "No location"}, Floor {classroom.floor || 1}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(classroom.facilities || []).slice(0, 3).map((facility, index) => (
                      <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {facility}
                      </span>
                    ))}
                    {(classroom.facilities || []).length > 3 && (
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        +{classroom.facilities.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleStartEdit(classroom)}
                    className="flex-1 px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClassroom(classroom.id)}
                    className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8">
            <p className="text-gray-500">
              {loading ? "Loading classrooms..." : "No classrooms found"}
            </p>
            {!loading && (
              <button
                onClick={fetchClassrooms}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
              >
                Refresh
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal untuk edit ruangan/kelas */}
      {editingClassroom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-md shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Edit Classroom</h3>
                <button
                  onClick={() => setEditingClassroom(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Classroom Name</label>
                  <input
                    type="text"
                    value={editingClassroom.name}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Classroom Type</label>
                  <select
                    value={editingClassroom.type}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, type: e.target.value as Classroom["type"] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="Classroom">Classroom</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Library">Library</option>
                    <option value="Auditorium">Auditorium</option>
                    <option value="Computer Lab">Computer Lab</option>
                    <option value="Science Lab">Science Lab</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={editingClassroom.capacity}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, capacity: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Building</label>
                  <input
                    type="text"
                    value={editingClassroom.building}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, building: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={editingClassroom.location}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
                  <input
                    type="number"
                    min="1"
                    value={editingClassroom.floor}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, floor: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={editingClassroom.status}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, status: e.target.value as Classroom["status"] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="available">Available</option>
                    <option value="in-use">In Use</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="cleaning">Cleaning</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingClassroom.description}
                    onChange={(e) => setEditingClassroom({ ...editingClassroom, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facilities</label>
                  <div className="flex mb-2">
                    <input
                      type="text"
                      value={facilityInput}
                      onChange={(e) => setFacilityInput(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Add a facility"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddFacility()}
                      className="ml-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {editingClassroom.facilities.map((facility, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-sm">
                        {facility}
                        <button
                          type="button"
                          onClick={() => handleRemoveFacility(index)}
                          className="ml-1 text-blue-800 hover:text-blue-900"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setEditingClassroom(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { RoomManagement };