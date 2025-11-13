import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Building, Users, MapPin, Image as ImageIcon, CheckCircle } from 'lucide-react';

interface Room {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
}

const StaffAddRoom: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'name' | 'description'>('all');
  
  const [newRoom, setNewRoom] = useState<Omit<Room, 'id' | 'created_at'>>({
    name: '',
    description: ''
  });

  const [editRoom, setEditRoom] = useState<Room>({
    id: '',
    name: '',
    description: ''
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'staff') {
      navigate('/');
    } else {
      fetchRooms();
    }
  }, [isAuthenticated, user, navigate]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('name');

      if (error) throw error;

      const transformedRooms: Room[] = data.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        created_at: item.created_at
      }));

      setRooms(transformedRooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast.error('Gagal memuat data ruangan');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNewRoom({
      name: '',
      description: ''
    });
  };

  const handleAddRoom = async () => {
    if (!newRoom.name.trim()) {
      toast.error('Nama ruangan harus diisi');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('rooms')
        .insert([
          {
            name: newRoom.name,
            description: newRoom.description || null
          }
        ])
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      if (data && data.length > 0) {
        const addedRoom: Room = {
          id: data[0].id,
          name: data[0].name,
          description: data[0].description,
          created_at: data[0].created_at
        };
        
        setRooms([...rooms, addedRoom]);
        setIsAddDialogOpen(false);
        resetForm();
        toast.success(`Ruangan "${newRoom.name}" berhasil ditambahkan!`);
      }
    } catch (error: unknown) {
      console.error('Error adding room:', error);
      const errorMessage = error instanceof Error ? error.message : 'Gagal menambahkan ruangan';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleStartEdit = (room: Room) => {
    setEditRoom({ ...room });
    setSelectedRoom(room);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editRoom.name.trim()) {
      toast.error('Nama ruangan harus diisi');
      return;
    }

    try {
      const { error } = await supabase
        .from('rooms')
        .update({
          name: editRoom.name,
          description: editRoom.description || null
        })
        .eq('id', editRoom.id);

      if (error) throw error;

      setRooms(rooms.map(room =>
        room.id === editRoom.id ? editRoom : room
      ));
      setIsEditDialogOpen(false);
      toast.success('Ruangan berhasil diupdate!');
    } catch (error) {
      console.error('Error updating room:', error);
      toast.error('Gagal mengupdate ruangan');
    }
  };

  const handleDeleteRoom = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus ruangan "${name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('rooms')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setRooms(rooms.filter(room => room.id !== id));
      toast.success('Ruangan berhasil dihapus!');
    } catch (error) {
      console.error('Error deleting room:', error);
      toast.error('Gagal menghapus ruangan');
    }
  };

  const filteredRooms = rooms.filter(room => {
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

  if (!isAuthenticated || user?.role !== 'staff') {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6 flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Ruangan</h1>
          <p className="text-muted-foreground">Tambah dan kelola ruangan di sistem</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Ruangan
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Ruangan</p>
                <p className="text-2xl font-bold">{rooms.length}</p>
              </div>
              <Building className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ruangan Tersedia</p>
                <p className="text-2xl font-bold text-green-600">
                  {rooms.length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scrollable Table Container */}
      <div className="flex-1 overflow-hidden">
        <Card className="h-full flex flex-col">
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="w-full md:flex-1">
                <Input
                  placeholder="Cari ruangan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={filterType} onValueChange={(value: 'all' | 'name' | 'description') => setFilterType(value)}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter pencarian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🔍 Semua</SelectItem>
                  <SelectItem value="name">📝 Nama Ruangan</SelectItem>
                  <SelectItem value="description">📄 Deskripsi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : filteredRooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Tidak ada ruangan ditemukan
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Ruangan</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRooms.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">{room.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {room.description || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStartEdit(room)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteRoom(room.id, room.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Room Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Ruangan Baru</DialogTitle>
            <DialogDescription>
              Isi form di bawah untuk menambahkan ruangan baru ke sistem
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="add-room-name">Nama Ruangan *</Label>
              <Input
                id="add-room-name"
                placeholder="Contoh: Room 101, Lab Komputer A"
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="add-room-description">Deskripsi (opsional)</Label>
              <Textarea
                id="add-room-description"
                placeholder="Deskripsi ruangan, fasilitas, atau informasi tambahan"
                value={newRoom.description}
                onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                rows={4}
              />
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

      {/* Edit Room Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Ruangan</DialogTitle>
            <DialogDescription>
              Update informasi ruangan
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-room-name">Nama Ruangan *</Label>
              <Input
                id="edit-room-name"
                value={editRoom.name}
                onChange={(e) => setEditRoom({ ...editRoom, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-room-description">Deskripsi (opsional)</Label>
              <Textarea
                id="edit-room-description"
                placeholder="Deskripsi ruangan, fasilitas, atau informasi tambahan"
                value={editRoom.description}
                onChange={(e) => setEditRoom({ ...editRoom, description: e.target.value })}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSaveEdit} className="bg-blue-600 hover:bg-blue-700">
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Kembali
        </Button>
      </div>
    </div>
  );
};

export default StaffAddRoom;