import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, FileCheck, MessageSquare, Clock, Shield, Users, MapPin, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";

interface Room {
  id: string;
  name: string;
  description?: string;
  type?: string;
  building?: string;
  floor?: string;
  capacity?: number;
}

const Home = () => {
  const [featuredRooms, setFeaturedRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => {
    fetchFeaturedRooms();
  }, []);

  const fetchFeaturedRooms = async () => {
    try {
      setLoadingRooms(true);
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('name')
        .limit(6); // Tampilkan 6 ruangan

      if (error) throw error;
      setFeaturedRooms(data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoadingRooms(false);
    }
  };

  // Generate room image based on room name/id
  const getRoomImage = (roomName: string) => {
    const colors = [
      'from-blue-400 to-blue-600',
      'from-purple-400 to-purple-600',
      'from-green-400 to-green-600',
      'from-orange-400 to-orange-600',
      'from-pink-400 to-pink-600',
      'from-indigo-400 to-indigo-600',
      'from-teal-400 to-teal-600',
      'from-red-400 to-red-600',
    ];
    const index = roomName.length % colors.length;
    return colors[index];
  };

  const features = [
    {
      icon: Calendar,
      title: "Booking Online",
      description: "Ajukan peminjaman ruang secara online dengan mudah dan cepat"
    },
    {
      icon: Clock,
      title: "Cek Ketersediaan",
      description: "Lihat jadwal ketersediaan ruang secara real-time"
    },
    {
      icon: FileCheck,
      title: "Proses Cepat",
      description: "Pengajuan diproses dengan cepat dan transparan"
    },
    {
      icon: Shield,
      title: "Aman & Terpercaya",
      description: "Data Anda aman dan terenkripsi dengan baik"
    },
    {
      icon: MessageSquare,
      title: "Notifikasi",
      description: "Dapatkan update status peminjaman via notifikasi"
    },
    {
      icon: Users,
      title: "Support 24/7",
      description: "Tim admin siap membantu Anda kapan saja"
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Cek Kalender",
      description: "Lihat ketersediaan ruang di kalender online"
    },
    {
      number: "02",
      title: "Isi Form",
      description: "Lengkapi formulir peminjaman dengan detail acara"
    },
    {
      number: "03",
      title: "Verifikasi",
      description: "Tunggu konfirmasi dari admin maksimal 1x24 jam"
    },
    {
      number: "04",
      title: "Gunakan Ruang",
      description: "Gunakan ruang sesuai jadwal yang telah disetujui"
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80')"
          }}
        ></div>
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-indigo-800/80 to-cyan-900/90"></div>
        
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center px-4 py-2 mb-6 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-medium shadow-lg">
              <Calendar className="w-4 h-4 mr-2" />
              Sistem Peminjaman Ruang Terpadu
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
              Booking Room Institusi Pendidikan
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto">
              Platform peminjaman ruang yang mudah, cepat, dan efisien untuk kebutuhan akademik dan non-akademik Anda
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/booking">
                <Button size="lg" className="w-full sm:w-auto text-base shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white border-0">
                  <Calendar className="mr-2 h-5 w-5" />
                  Ajukan Peminjaman
                </Button>
              </Link>
      
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-white to-transparent dark:from-gray-800"></div>
        <div className="absolute top-10 right-10 w-20 h-20 rounded-full bg-indigo-200 dark:bg-indigo-900/30 blur-xl opacity-70"></div>
        <div className="absolute bottom-20 left-10 w-32 h-32 rounded-full bg-cyan-200 dark:bg-cyan-900/30 blur-xl opacity-70"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Mengapa Booking Room?</h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Nikmati kemudahan dalam mengajukan peminjaman ruang dengan berbagai fitur unggulan
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group bg-white dark:bg-gray-800 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-md">
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">{feature.title}</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Rooms Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Ruangan Tersedia</h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Lihat beberapa ruangan yang dapat Anda booking untuk kegiatan Anda
            </p>
          </div>

          {loadingRooms ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Memuat ruangan...</p>
            </div>
          ) : featuredRooms.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredRooms.map((room) => (
                  <Card key={room.id} className="hover:shadow-xl transition-all duration-300 hover:scale-[1.02] overflow-hidden border-0 bg-white dark:bg-gray-800">
                    {/* Room Image/Gradient Header */}
                    <div className={`h-40 bg-gradient-to-br ${getRoomImage(room.name)} relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/20"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white">
                          <MapPin className="h-12 w-12 mx-auto mb-2 drop-shadow-lg" />
                          <h3 className="text-xl font-bold drop-shadow-lg">{room.name}</h3>
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/30 to-transparent"></div>
                    </div>
                    
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          ✓ Tersedia
                        </Badge>
                        {room.type && (
                          <Badge variant="secondary" className="text-xs">
                            {room.type === 'Classroom' && '🎓 Kelas'}
                            {room.type === 'Laboratory' && '🔬 Lab'}
                            {room.type === 'Meeting Room' && '💼 Rapat'}
                            {room.type === 'Auditorium' && '🎭 Auditorium'}
                            {room.type === 'Library' && '📚 Perpustakaan'}
                            {!['Classroom', 'Laboratory', 'Meeting Room', 'Auditorium', 'Library'].includes(room.type) && room.type}
                          </Badge>
                        )}
                      </div>
                      {/* Building and Floor Info */}
                      {(room.building || room.floor || room.capacity) && (
                        <div className="flex gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                          {room.building && (
                            <span className="flex items-center gap-1">
                              🏢 {room.building}
                            </span>
                          )}
                          {room.floor && (
                            <span className="flex items-center gap-1">
                              📍 Lantai {room.floor}
                            </span>
                          )}
                          {room.capacity && (
                            <span className="flex items-center gap-1">
                              👥 {room.capacity} orang
                            </span>
                          )}
                        </div>
                      )}
                    </CardHeader>
                    
                    <CardContent className="space-y-3">
                      {room.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {room.description}
                        </p>
                      )}
                      
                      <Link to="/rooms">
                        <Button className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white">
                          <Calendar className="h-4 w-4 mr-2" />
                          Lihat Detail & Booking
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {/* View All Button */}
              <div className="text-center mt-12">
                <Link to="/rooms">
                  <Button size="lg" variant="outline" className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-indigo-600 text-indigo-600 hover:text-indigo-700 shadow-md">
                    Lihat Semua Ruangan
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <MapPin className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Belum ada ruangan tersedia</p>
            </div>
          )}
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Cara Peminjaman</h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Ikuti 4 langkah mudah untuk meminjam ruang
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <Card key={index} className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-0 bg-white dark:bg-gray-800 h-full">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-bl-full"></div>
                <CardHeader className="relative z-10">
                  <div className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent mb-2">{step.number}</div>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">{step.title}</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300 text-base">{step.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;