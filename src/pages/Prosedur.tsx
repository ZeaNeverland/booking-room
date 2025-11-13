import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, FileText, Users, AlertCircle } from "lucide-react";

const Prosedur = () => {
  const generalProcedures = [
    {
      title: "Pengajuan Peminjaman",
      items: [
        "Cek ketersediaan ruang melalui kalender online",
        "Isi formulir peminjaman minimal 3 hari sebelum tanggal penggunaan",
        "Lengkapi semua data yang diperlukan dengan benar",
        "Upload surat pengantar dari organisasi/unit (jika diperlukan)"
      ]
    },
    {
      title: "Verifikasi & Persetujuan",
      items: [
        "Admin akan memverifikasi kelengkapan dokumen (maksimal 1x24 jam)",
        "Notifikasi status persetujuan akan dikirim via email",
        "Jika disetujui, Anda akan menerima surat persetujuan peminjaman",
        "Jika ditolak, akan diberikan alasan penolakan"
      ]
    },
    {
      title: "Penggunaan Ruang",
      items: [
        "Tunjukkan surat persetujuan kepada petugas gedung",
        "Gunakan ruang sesuai waktu yang telah disetujui",
        "Jaga kebersihan dan kerapian ruangan",
        "Kembalikan ruang dalam kondisi semula"
      ]
    },
    {
      title: "Setelah Penggunaan",
      items: [
        "Laporkan kondisi ruangan kepada petugas",
        "Isi form evaluasi penggunaan ruang (opsional)",
        "Serahkan kunci ruangan kembali ke petugas",
        "Pastikan tidak ada barang tertinggal"
      ]
    }
  ];

  const roomTypes = [
    {
      type: "Ruang Kuliah",
      capacity: "50-100 orang",
      facilities: ["Proyektor", "AC", "Papan tulis", "Sound system"],
      duration: "Maksimal 4 jam"
    },
    {
      type: "Ruang Seminar",
      capacity: "100-200 orang",
      facilities: ["Proyektor", "AC", "Sound system", "Panggung", "Kursi auditorium"],
      duration: "Maksimal 8 jam"
    },
    {
      type: "Ruang Meeting",
      capacity: "10-20 orang",
      facilities: ["Proyektor", "AC", "Meja meeting", "Whiteboard"],
      duration: "Maksimal 3 jam"
    },
    {
      type: "Aula",
      capacity: "200-500 orang",
      facilities: ["Proyektor", "AC", "Sound system profesional", "Panggung besar", "Lighting"],
      duration: "Maksimal 12 jam"
    }
  ];

  const requirements = [
    {
      icon: FileText,
      title: "Dokumen Lengkap",
      description: "Surat pengantar dari organisasi/unit yang bersangkutan"
    },
    {
      icon: Users,
      title: "Penanggung Jawab",
      description: "Minimal 1 orang penanggung jawab yang dapat dihubungi"
    },
    {
      icon: Clock,
      title: "Waktu Pengajuan",
      description: "Minimal 3 hari kerja sebelum tanggal penggunaan"
    },
    {
      icon: AlertCircle,
      title: "Kepatuhan",
      description: "Menyetujui dan mematuhi semua syarat dan ketentuan yang berlaku"
    }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <Badge className="mb-4">Panduan Lengkap</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Prosedur Peminjaman Ruang
        </h1>
        <p className="text-lg text-muted-foreground">
          Ikuti panduan lengkap berikut untuk mengajukan peminjaman ruang dengan mudah dan lancar
        </p>
      </div>

      {/* Requirements Section */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Persyaratan Umum</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {requirements.map((req, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <req.icon className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-lg">{req.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{req.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* General Procedures */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Alur Peminjaman</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {generalProcedures.map((procedure, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <CardTitle>{procedure.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {procedure.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Room Types */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Jenis Ruang & Fasilitas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {roomTypes.map((room, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-xl">{room.type}</CardTitle>
                <div className="flex gap-2 flex-wrap mt-2">
                  <Badge variant="secondary">{room.capacity}</Badge>
                  <Badge variant="outline">{room.duration}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h4 className="font-semibold mb-3 text-sm">Fasilitas:</h4>
                <div className="flex flex-wrap gap-2">
                  {room.facilities.map((facility, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {facility}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Important Notes */}
      <section>
        <Card className="border-l-4 border-l-primary bg-accent/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-primary" />
              Catatan Penting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Peminjaman ruang untuk kegiatan komersial dikenakan biaya tambahan</li>
              <li>• Pembatalan peminjaman harus dilakukan minimal 2 hari sebelum tanggal penggunaan</li>
              <li>• Kerusakan fasilitas akan menjadi tanggung jawab peminjam</li>
              <li>• Pihak institusi berhak membatalkan peminjaman jika ada keperluan mendesak</li>
              <li>• Penggunaan ruang di luar jam yang disetujui tidak diperkenankan</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Prosedur;
