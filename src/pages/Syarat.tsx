import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, FileCheck, AlertTriangle, CheckCircle } from "lucide-react";

const Syarat = () => {
  const terms = [
    {
      title: "Persyaratan Peminjam",
      icon: FileCheck,
      items: [
        "Peminjam harus merupakan bagian dari civitas akademika atau organisasi resmi institusi",
        "Menyertakan surat pengantar dari unit/organisasi yang bersangkutan",
        "Menyediakan identitas diri yang masih berlaku (KTM/KTP)",
        "Mengisi formulir peminjaman dengan data yang benar dan lengkap",
        "Bersedia menjadi penanggung jawab selama kegiatan berlangsung"
      ]
    },
    {
      title: "Ketentuan Penggunaan",
      icon: Shield,
      items: [
        "Menggunakan ruang sesuai dengan waktu yang telah disetujui",
        "Menjaga kebersihan, kerapian, dan keamanan ruangan",
        "Tidak mengubah tata letak atau memindahkan fasilitas tanpa izin",
        "Tidak melakukan kegiatan yang melanggar hukum atau norma",
        "Menggunakan fasilitas dengan bijak dan bertanggung jawab",
        "Tidak menyewakan atau memindahtangankan hak peminjaman kepada pihak lain"
      ]
    },
    {
      title: "Tanggung Jawab Peminjam",
      icon: CheckCircle,
      items: [
        "Bertanggung jawab penuh atas kerusakan fasilitas yang terjadi",
        "Mengganti kerugian akibat kehilangan atau kerusakan fasilitas",
        "Memastikan semua peserta kegiatan tertib dan mematuhi aturan",
        "Mengawasi penggunaan fasilitas selama kegiatan berlangsung",
        "Melaporkan segera jika terjadi kerusakan atau masalah",
        "Mengembalikan ruang dalam kondisi bersih dan rapi"
      ]
    },
    {
      title: "Larangan",
      icon: AlertTriangle,
      items: [
        "Merokok di dalam ruangan",
        "Membawa makanan atau minuman yang dapat merusak fasilitas",
        "Menggunakan ruang untuk kegiatan komersial tanpa izin khusus",
        "Menempel stiker atau poster yang merusak dinding",
        "Membuat keributan yang mengganggu kegiatan di ruang lain",
        "Membawa barang berbahaya atau ilegal",
        "Menggunakan fasilitas untuk kepentingan pribadi di luar kegiatan yang diajukan"
      ]
    }
  ];

  const penalties = [
    {
      violation: "Keterlambatan pengembalian",
      penalty: "Peringatan tertulis dan prioritas lebih rendah untuk peminjaman selanjutnya"
    },
    {
      violation: "Kerusakan fasilitas ringan",
      penalty: "Penggantian biaya perbaikan dan peringatan tertulis"
    },
    {
      violation: "Kerusakan fasilitas berat",
      penalty: "Penggantian penuh biaya perbaikan/penggantian dan sanksi administratif"
    },
    {
      violation: "Pelanggaran aturan penggunaan",
      penalty: "Pencabutan hak peminjaman untuk periode tertentu"
    },
    {
      violation: "Pelanggaran serius (kegiatan ilegal)",
      penalty: "Sanksi akademik dan/atau dilaporkan kepada pihak berwajib"
    }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <Badge className="mb-4">Peraturan Resmi</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Syarat & Ketentuan
        </h1>
        <p className="text-lg text-muted-foreground">
          Harap membaca dan memahami semua syarat dan ketentuan sebelum mengajukan peminjaman ruang
        </p>
      </div>

      {/* Main Terms */}
      <section className="mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
          {terms.map((term, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <term.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{term.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {term.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-2" />
                      <span className="text-sm text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Penalties */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Sanksi & Konsekuensi</h2>
        <Card className="max-w-5xl mx-auto border-2">
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left py-4 px-4 font-semibold">Jenis Pelanggaran</th>
                    <th className="text-left py-4 px-4 font-semibold">Sanksi</th>
                  </tr>
                </thead>
                <tbody>
                  {penalties.map((penalty, index) => (
                    <tr key={index} className="border-b hover:bg-accent/50 transition-colors">
                      <td className="py-4 px-4 font-medium">{penalty.violation}</td>
                      <td className="py-4 px-4 text-muted-foreground">{penalty.penalty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Additional Info */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Informasi Tambahan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Hak Institusi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Institusi berhak membatalkan peminjaman sewaktu-waktu jika ada keperluan mendesak</li>
                <li>• Institusi berhak melakukan inspeksi selama kegiatan berlangsung</li>
                <li>• Institusi berhak menambah atau mengubah syarat dan ketentuan</li>
                <li>• Keputusan institusi dalam hal persetujuan atau penolakan bersifat final</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-accent/50 to-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Perubahan Ketentuan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Syarat dan ketentuan dapat berubah sewaktu-waktu</li>
                <li>• Perubahan akan diinformasikan melalui website dan email</li>
                <li>• Peminjam dianggap menyetujui perubahan dengan melanjutkan penggunaan</li>
                <li>• Disarankan untuk memeriksa pembaruan ketentuan secara berkala</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Agreement Notice */}
      <section>
        <Card className="border-l-4 border-l-primary bg-primary/5 max-w-5xl mx-auto">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Shield className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-2 text-lg">Persetujuan</h3>
                <p className="text-sm text-muted-foreground">
                  Dengan mengajukan peminjaman ruang, Anda menyatakan telah membaca, memahami, dan menyetujui 
                  semua syarat dan ketentuan yang berlaku. Anda juga bersedia bertanggung jawab penuh atas 
                  penggunaan ruang dan mematuhi semua peraturan yang ada.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Syarat;
