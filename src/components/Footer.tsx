import { Mail, Phone, MapPin } from 'lucide-react';
import Logo from './Logo';

interface FooterProps {
  onNavigate: (view: string, tabIndex?: number) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (view: string, tabIndex?: number) => {
    onNavigate(view, tabIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#10377E] text-white pt-16 pb-8" id="main-footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-white/10">
          
          {/* Column 1: Mission statement */}
          <div className="space-y-6" id="footer-col-1">
            <div className="flex items-center cursor-pointer" onClick={() => handleLinkClick('beranda')}>
              <Logo variant="light" />
            </div>
            <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
              Membangun generasi unggul melalui pendidikan berkarakter dan pemberdayaan masyarakat yang berkelanjutan untuk mewujudkan masyarakat yang mandiri dan berilmu.
            </p>
          </div>

          {/* Column 2: Internal Links */}
          <div id="footer-col-2">
            <h3 className="font-display text-base font-bold tracking-wide text-[#FDB72B] uppercase mb-6">
              Program &amp; Navigasi
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
              <ul className="space-y-3">
                <li>
                  <button 
                    onClick={() => handleLinkClick('program-detail')} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    Beasiswa Pelajar
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleLinkClick('program', 1)} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    Beasiswa Mahasiswa
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleLinkClick('program', 2)} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    Beasiswa Hafidz
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleLinkClick('beranda')} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    Kisah Alumni
                  </button>
                </li>
              </ul>
              <ul className="space-y-3">
                <li>
                  <button 
                    onClick={() => handleLinkClick('tentang_kami')} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    Tentang Kami
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleLinkClick('faq')} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleLinkClick('donasi')} 
                    className="hover:text-white hover:underline transition-colors cursor-pointer text-left text-[#FDB72B] font-semibold"
                  >
                    Donasi
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Contact */}
          <div className="space-y-6" id="footer-col-3">
            <h3 className="font-display text-base font-bold tracking-wide text-[#FDB72B] uppercase mb-1">
              Hubungi Kami
            </h3>
            <ul className="space-y-4 text-sm text-gray-300">
              <li className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-[#FDB72B] shrink-0 mt-0.5" />
                <span>Jl. Gegerkalong Girang No.32, Gegerkalong, Kec. Sukasari, Kota Bandung, Jawa Barat 40153</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-[#FDB72B] shrink-0" />
                <a href="mailto:info@pedulinegeri.id" className="hover:text-white hover:underline transition-colors">
                  info@pedulinegeri.id
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-[#FDB72B] shrink-0" />
                <a href="tel:+622212345678" className="hover:text-white hover:underline transition-colors">
                  +62 22 1234 5678
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4" id="footer-bottom">
          <p>© {currentYear} Beasiswa Peduli Negeri. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
