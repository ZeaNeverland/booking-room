import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Search, MapPin, Calendar, BookOpen, Clock, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Room {
  id: string;
  name: string;
  description?: string;
  type?: string; // kategori ruangan
  building?: string;
  floor?: string;
  capacity?: number;
  created_at?: string;
}

const AvailableRooms: React.FC = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'name' | 'description'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      // Add timeout and limit for better performance
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('name')
        .limit(100); // Limit to 100 rooms to prevent overload

      clearTimeout(timeoutId);

      if (error) throw error;

      setRooms(data || []);
    } catch (error: any) {
      console.error('Error fetching rooms:', error);
      if (error.name === 'AbortError') {
        toast.error('Permintaan memuat ruangan terlalu lama. Silakan coba lagi.');
      } else {
        toast.error('Gagal memuat data ruangan');
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = rooms.filter(room => {
    // Filter by category
    if (categoryFilter !== 'all' && room.type !== categoryFilter) {
      return false;
    }

    // Filter by building
    if (buildingFilter !== 'all' && room.building !== buildingFilter) {
      return false;
    }

    // Filter by search term
    if (!searchTerm.trim()) return true;

    const searchLower = searchTerm.toLowerCase();

    switch (filterType) {
      case 'name':
        return room.name.toLowerCase().includes(searchLower);
      case 'description':
        return room.description?.toLowerCase().includes(searchLower) || false;
      case 'all':
      default:
        return room.name.toLowerCase().includes(searchLower) ||
          (room.description && room.description.toLowerCase().includes(searchLower));
    }
  });

  // Get unique categories and buildings for filter options
  const categories = Array.from(new Set(rooms.map(room => room.type).filter(Boolean)));
  const buildings = Array.from(new Set(rooms.map(room => room.building).filter(Boolean)));

  const handleBookRoom = (roomId: string, roomName: string) => {
    navigate('/booking', { state: { roomId, roomName } });
  };

  // Generate room image based on room name/id
  const getRoomImage = (roomName: string) => {
    // Generate gradient based on room name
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

  // Check if current time is within regular hours (07:00 - 15:30)
  const isRegularHours = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour + currentMinute / 60;

    // 07:00 = 7.0, 15:30 = 15.5
    return currentTime >= 7.0 && currentTime <= 15.5;
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Ruangan Tersedia</h1>
        <p className="text-muted-foreground">
          Pilih ruangan yang ingin Anda booking
        </p>
      </div>

      {/* Regular Hours Alert */}
      {isRegularHours() && (
        <Alert className="bg-amber-50 border-amber-200">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="font-semibold">Jam Reguler (07:00 - 15:30)</span>
            </div>
            <p className="mt-1 text-sm">
              Ruangan tidak dapat dibooking pada jam reguler. Booking hanya tersedia setelah jam 15:30 atau sebelum jam 07:00.
            </p>
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Ruangan</p>
                <p className="text-2xl font-bold">{rooms.length}</p>
              </div>
              <MapPin className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Dapat Di-booking</p>
                <p className="text-2xl font-bold text-green-600">{filteredRooms.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hasil Pencarian</p>
                <p className="text-2xl font-bold text-orange-600">{filteredRooms.length}</p>
              </div>
              <Search className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pencarian & Filter</CardTitle>
          <CardDescription>Gunakan filter untuk menemukan ruangan yang sesuai</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari ruangan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Search Type Filter */}
            <Select value={filterType} onValueChange={(value: 'all' | 'name' | 'description') => setFilterType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Cari di..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">🔍 Semua</SelectItem>
                <SelectItem value="name">📝 Nama</SelectItem>
                <SelectItem value="description">📄 Deskripsi</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">🏢 Semua Kategori</SelectItem>
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <SelectItem key={category} value={category || ''}>
                      {category === 'Classroom' && '🎓 Kelas'}
                      {category === 'Laboratory' && '🔬 Lab'}
                      {category === 'Meeting Room' && '💼 Rapat'}
                      {category === 'Auditorium' && '🎭 Auditorium'}
                      {category === 'Library' && '� Perpustakaan'}
                      {!['Classroom', 'Laboratory', 'Meeting Room', 'Auditorium', 'Library'].includes(category || '') && `📍 ${category}`}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>Tidak ada kategori</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Building Filter - Second Row */}
          {buildings.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <Select value={buildingFilter} onValueChange={setBuildingFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Gedung" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🏛️ Semua Gedung</SelectItem>
                  {buildings.map((building) => (
                    <SelectItem key={building} value={building || ''}>
                      🏢 {building}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Active Filters Info */}
              <div className="md:col-span-2 flex items-center gap-2 text-sm text-muted-foreground">
                {(categoryFilter !== 'all' || buildingFilter !== 'all' || searchTerm) && (
                  <>
                    <span className="font-medium">Filter Aktif:</span>
                    {categoryFilter !== 'all' && (
                      <Badge variant="secondary" className="gap-1">
                        {categoryFilter}
                        <button onClick={() => setCategoryFilter('all')} className="ml-1 hover:text-red-600">×</button>
                      </Badge>
                    )}
                    {buildingFilter !== 'all' && (
                      <Badge variant="secondary" className="gap-1">
                        {buildingFilter}
                        <button onClick={() => setBuildingFilter('all')} className="ml-1 hover:text-red-600">×</button>
                      </Badge>
                    )}
                    {searchTerm && (
                      <Badge variant="secondary" className="gap-1">
                        "{searchTerm}"
                        <button onClick={() => setSearchTerm('')} className="ml-1 hover:text-red-600">×</button>
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCategoryFilter('all');
                        setBuildingFilter('all');
                        setSearchTerm('');
                      }}
                      className="h-6 text-xs"
                    >
                      Reset Semua
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Room Cards Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-muted-foreground">Memuat data ruangan...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <BookOpen className="h-16 w-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">Tidak ada ruangan ditemukan</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Coba ubah kata kunci pencarian Anda' : 'Belum ada ruangan yang tersedia'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <Card key={room.id} className="hover:shadow-lg transition-all hover:scale-[1.02] overflow-hidden">
              {/* Room Image/Gradient Header */}
              <div className={`h-48 bg-gradient-to-br ${getRoomImage(room.name)} relative overflow-hidden`}>
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <MapPin className="h-16 w-16 mx-auto mb-2 drop-shadow-lg" />
                    <h3 className="text-2xl font-bold drop-shadow-lg">{room.name}</h3>
                  </div>
                </div>
                {/* Decorative Pattern */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent"></div>
              </div>

              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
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
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span className="text-xs">24/7</span>
                  </div>
                </div>
                {/* Building and Floor Info */}
                {(room.building || room.floor || room.capacity) && (
                  <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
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

              <CardContent className="space-y-4">
                {room.description && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      Deskripsi:
                    </p>
                    <p className="text-sm text-gray-700 line-clamp-3">
                      {room.description}
                    </p>
                  </div>
                )}

                {!room.description && (
                  <p className="text-sm text-muted-foreground italic">
                    Tidak ada deskripsi
                  </p>
                )}

                {/* Regular Hours Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-800">
                      <p className="font-semibold">Jam Booking Tersedia:</p>
                      <p className="mt-1">Sebelum 07:00 atau setelah 15:30</p>
                      <p className="text-blue-600 font-medium mt-1">
                        Jam Reguler: 07:00 - 15:30 (Tidak dapat dibooking)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    onClick={() => handleBookRoom(room.id, room.name)}
                    disabled={isRegularHours()}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    {isRegularHours() ? 'Tidak Tersedia (Jam Reguler)' : 'Booking Ruangan'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
};

export default AvailableRooms;
