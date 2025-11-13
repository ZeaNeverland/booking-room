import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { MessageCircle, BookOpen, HelpCircle } from "lucide-react";

const FAQ = () => {
  const categories = [
    {
      name: "Umum",
      icon: BookOpen,
      faqs: [
        {
          question: "Siapa saja yang bisa mengajukan peminjaman ruang?",
          answer: "Peminjaman ruang terbuka untuk seluruh civitas akademika (mahasiswa, dosen, staff) dan organisasi resmi yang terdaftar di institusi. Untuk pihak eksternal, diperlukan persetujuan khusus dari pimpinan institusi."
        },
        {
          question: "Berapa lama proses persetujuan peminjaman?",
          answer: "Proses verifikasi dan persetujuan memakan waktu maksimal 1x24 jam kerja. Kami sarankan untuk mengajukan minimal 3 hari sebelum tanggal penggunaan untuk mengantisipasi revisi dokumen jika diperlukan."
        },
        {
          question: "Apakah ada biaya untuk peminjaman ruang?",
          answer: "Untuk kegiatan akademik dan organisasi mahasiswa, peminjaman ruang gratis. Namun, untuk kegiatan komersial atau yang menghasilkan keuntungan, akan dikenakan biaya sesuai dengan ketentuan yang berlaku."
        },
        {
          question: "Berapa lama maksimal durasi peminjaman?",
          answer: "Durasi peminjaman bervariasi tergantung jenis ruang: Ruang Meeting (maksimal 3 jam), Ruang Kuliah (maksimal 4 jam), Ruang Seminar (maksimal 8 jam), dan Aula (maksimal 12 jam). Perpanjangan dapat diajukan dengan persetujuan admin."
        }
      ]
    },
    {
      name: "Prosedur & Persyaratan",
      icon: HelpCircle,
      faqs: [
        {
          question: "Dokumen apa saja yang diperlukan?",
          answer: "Dokumen yang diperlukan: (1) Formulir peminjaman yang telah diisi lengkap, (2) Surat pengantar dari organisasi/unit yang bersangkutan, (3) Proposal kegiatan (untuk acara besar), (4) KTM/KTP penanggung jawab. Semua dokumen dapat diunggah dalam format PDF, DOC, atau JPG."
        },
        {
          question: "Bagaimana cara mengecek ketersediaan ruang?",
          answer: "Anda dapat mengecek ketersediaan ruang melalui halaman Kalender di website ini. Kalender menampilkan jadwal booking real-time untuk semua ruang. Tanggal yang sudah dibooking akan ditandai dengan warna khusus."
        },
        {
          question: "Apakah bisa membatalkan atau mengubah jadwal?",
          answer: "Pembatalan atau perubahan jadwal harus dilakukan minimal 2 hari sebelum tanggal penggunaan. Hubungi admin melalui email atau telepon untuk mengajukan perubahan. Pembatalan mendadak tanpa alasan kuat dapat mempengaruhi prioritas peminjaman selanjutnya."
        },
        {
          question: "Apa yang harus dilakukan jika pengajuan ditolak?",
          answer: "Jika pengajuan ditolak, Anda akan menerima notifikasi beserta alasan penolakan. Anda dapat memperbaiki dokumen atau mengajukan ulang dengan tanggal/ruang alternatif. Untuk konsultasi lebih lanjut, hubungi admin kami."
        }
      ]
    },
    {
      name: "Penggunaan Ruang",
      icon: MessageCircle,
      faqs: [
        {
          question: "Fasilitas apa saja yang tersedia di ruang?",
          answer: "Fasilitas bervariasi tergantung jenis ruang: Semua ruang dilengkapi AC dan proyektor. Ruang Seminar dan Aula memiliki sound system profesional. Ruang Meeting dilengkapi whiteboard. Detail lengkap fasilitas dapat dilihat di halaman Prosedur."
        },
        {
          question: "Bolehkah membawa makanan dan minuman?",
          answer: "Makanan dan minuman ringan diperbolehkan, namun tidak diperkenankan membawa makanan berminyak atau berbau menyengat. Pastikan ruang tetap bersih setelah digunakan. Merokok di dalam ruang dilarang keras."
        },
        {
          question: "Bagaimana jika terjadi kerusakan fasilitas?",
          answer: "Jika terjadi kerusakan fasilitas, segera laporkan kepada petugas atau admin. Kerusakan akibat kelalaian akan menjadi tanggung jawab peminjam dan dikenakan biaya perbaikan/penggantian sesuai kerugian yang ditimbulkan."
        },
        {
          question: "Apakah ada staff teknis yang membantu?",
          answer: "Untuk acara besar di Ruang Seminar atau Aula, staff teknis dapat diajukan untuk membantu pengoperasian sound system dan proyektor. Ajukan kebutuhan ini dalam formulir peminjaman atau hubungi admin minimal 2 hari sebelumnya."
        }
      ]
    }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <Badge className="mb-4">Bantuan & Informasi</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Frequently Asked Questions
        </h1>
        <p className="text-lg text-muted-foreground">
          Temukan jawaban untuk pertanyaan yang sering diajukan seputar peminjaman ruang
        </p>
      </div>

      {/* FAQ Categories */}
      <div className="max-w-4xl mx-auto space-y-8">
        {categories.map((category, categoryIndex) => (
          <Card key={categoryIndex} className="shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <category.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">{category.name}</CardTitle>
                  <CardDescription>{category.faqs.length} pertanyaan</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {category.faqs.map((faq, faqIndex) => (
                  <AccordionItem key={faqIndex} value={`item-${categoryIndex}-${faqIndex}`}>
                    <AccordionTrigger className="text-left hover:text-primary">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contact CTA */}
      <Card className="max-w-4xl mx-auto mt-12 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-3">Masih ada pertanyaan?</h3>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Jika pertanyaan Anda belum terjawab, jangan ragu untuk menghubungi tim admin kami. 
            Kami siap membantu Anda!
          </p>
          <Link to="/kontak">
            <Button size="lg">
              <MessageCircle className="mr-2 h-5 w-5" />
              Hubungi Admin
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default FAQ;
