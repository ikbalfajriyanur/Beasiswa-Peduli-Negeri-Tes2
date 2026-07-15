import { useState } from 'react';
import { Menu, X, Heart } from 'lucide-react';
import Logo from './Logo';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, tabIndex?: number) => void;
}

export default function Navbar({ currentView, onNavigate }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { label: 'Beranda', id: 'beranda' },
    { label: 'Program', id: 'program' },
    { label: 'Kabar Beasiswa', id: 'kabar_beasiswa' },
    { label: 'Cek Status', id: 'cek_status' },
    { label: 'Panduan', id: 'faq' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100 shadow-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <div 
            className="flex cursor-pointer items-center group"
            onClick={() => handleNavClick('beranda')}
            id="nav-logo"
          >
            <Logo className="transition-transform group-hover:scale-102" />
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8" id="desktop-menu">
            {menuItems.map((item) => {
              const isActive = currentView === item.id || (item.id === 'program' && currentView === 'program-detail');
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    isActive 
                      ? 'text-[#10377E] border-b-2 border-[#10377E] pb-1' 
                      : 'text-gray-500 hover:text-[#10377E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Donation CTA */}
          <div className="hidden md:flex items-center">
            <button
              onClick={() => handleNavClick('donasi')}
              id="nav-donasi-btn"
              className="inline-flex items-center justify-center rounded-xl bg-[#FDB72B] px-5 py-2.5 text-sm font-bold text-[#10377E] shadow-sm transition-all hover:bg-[#e09f1b] hover:shadow-md cursor-pointer active:scale-95 space-x-2"
            >
              <Heart className="h-4 w-4 fill-current text-[#10377E]" />
              <span>Donasi</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              id="mobile-menu-toggle"
              className="inline-flex items-center justify-center rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-3 px-4 shadow-inner" id="mobile-menu">
          <div className="space-y-1 pb-3 pt-2">
            {menuItems.map((item) => {
              const isActive = currentView === item.id || (item.id === 'program' && currentView === 'program-detail');
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left rounded-lg px-4 py-3 text-base font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#10377E]/5 text-[#10377E] font-semibold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="mt-4 px-4">
              <button
                onClick={() => handleNavClick('donasi')}
                id="mobile-nav-donasi"
                className="flex w-full items-center justify-center rounded-xl bg-[#FDB72B] py-3 text-base font-bold text-[#10377E] shadow-sm cursor-pointer"
              >
                <Heart className="h-5 w-5 fill-current text-[#10377E] mr-2" />
                Donasi Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
