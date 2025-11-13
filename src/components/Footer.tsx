import { Link } from "react-router-dom";
import { Calendar, Mail, Phone, Clock, MapPin, Facebook, Twitter, Instagram } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    services: [
      { path: "/booking", label: "Peminjaman Ruang" },
      { path: "/kalender", label: "Cek Ketersediaan" },
      { path: "/kontak", label: "Bantuan Teknis" },
      { path: "/profile", label: "Manajemen Akun" },
    ],
    support: [
      { path: "/faq", label: "Pertanyaan Umum" },
      { path: "/kontak", label: "Hubungi Admin" },
      { path: "/prosedur", label: "Panduan Penggunaan" },
      { path: "/syarat", label: "Kebijakan Privasi" },
    ]
  };

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
  ];

  return (
    <footer className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Booking Room
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
              Sistem peminjaman ruang untuk institusi pendidikan yang mudah, cepat, dan efisien.
              Kelola peminjaman ruang dengan teknologi terdepan.
            </p>

            {/* Social Media Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-indigo-600 transition-colors duration-300 flex items-center justify-center group"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5 text-gray-600 dark:text-gray-300 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">Layanan</h3>
            <ul className="space-y-3">
              {footerLinks.services.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-300 text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">Kontak Kami</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">admin@bookingroom.edu</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Email Support</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">(021) 1234-5678</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Telepon Support</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Senin - Jumat</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">08:00 - 16:00 WIB</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Jakarta, Indonesia</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Lokasi Institusi</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                &copy; {currentYear} Booking Room. Semua hak cipta dilindungi undang-undang.
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Dibuat dengan ❤️ untuk kemudahan peminjaman ruang institusi pendidikan
              </p>
            </div>

            <div className="flex space-x-6 text-sm">
              <Link to="/syarat" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Syarat & Ketentuan
              </Link>
              <Link to="/kontak" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Kebijakan Privasi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;