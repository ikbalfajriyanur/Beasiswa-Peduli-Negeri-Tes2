import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  Settings, 
  ChevronDown, 
  LayoutDashboard,
  ShieldAlert,
  Loader2,
  // Added icons for navigation
  GraduationCap,
  Percent,
  Users,
  School,
  UserCog,
  Globe,
  FileSpreadsheet,
  ClipboardList,
  DatabaseZap,
  Building2,
  FileCheck,
  TrendingUp,
  FileText,
  Sparkles,
  Lock,
  Shield
} from 'lucide-react';
import { backOfficeAuth, BackOfficeUser } from '../services/auth';
import ManajemenSekolahMitra from '../components/ManajemenSekolahMitra';
import ManajemenPenggunaInternal from '../components/ManajemenPenggunaInternal';
import ManajemenProgramBeasiswa from '../components/ManajemenProgramBeasiswa';
import ManajemenKuota from '../components/ManajemenKuota';
import InformasiKuotaSekolah from '../components/InformasiKuotaSekolah';
import ManajemenPendaftar from '../components/ManajemenPendaftar';
import ManajemenKontenPublik from '../components/ManajemenKontenPublik';
import LaporanRekapitulasi from '../components/LaporanRekapitulasi';
import LogAktivitas from '../components/LogAktivitas';

const adminPusatMenus = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'manajemen-program-beasiswa', label: 'Manajemen Program Beasiswa', icon: GraduationCap },
  { id: 'manajemen-kuota', label: 'Manajemen Kuota', icon: Percent },
  { id: 'manajemen-pendaftar', label: 'Manajemen Pendaftar', icon: Users },
  { id: 'manajemen-sekolah-mitra', label: 'Manajemen Sekolah Mitra', icon: School },
  { id: 'manajemen-pengguna-internal', label: 'Manajemen Pengguna Internal', icon: UserCog },
  { id: 'manajemen-konten-publik', label: 'Manajemen Konten Publik', icon: Globe },
  { id: 'laporan-rekapitulasi', label: 'Laporan & Rekapitulasi', icon: FileSpreadsheet },
  { id: 'log-aktivitas', label: 'Log Aktivitas', icon: ClipboardList },
  { id: 'simulasi-data', label: 'Simulasi Data', icon: DatabaseZap },
  { id: 'pengaturan-sistem', label: 'Pengaturan Sistem', icon: Settings },
];

const adminMitraMenus = [
  { id: 'ringkasan-sekolah', label: 'Ringkasan Sekolah', icon: Building2 },
  { id: 'daftar-pendaftar-sekolah', label: 'Daftar Pendaftar Sekolah', icon: Users },
  { id: 'verifikasi-dokumen', label: 'Verifikasi Dokumen', icon: FileCheck },
  { id: 'informasi-kuota-sekolah', label: 'Informasi Kuota Sekolah', icon: Percent },
  { id: 'laporan-sekolah', label: 'Laporan Sekolah', icon: TrendingUp },
  { id: 'profil-sekolah', label: 'Profil Sekolah', icon: School },
  { id: 'riwayat-aktivitas-sekolah', label: 'Riwayat Aktivitas Sekolah', icon: ClipboardList },
];

export default function BackOfficeDashboardShell() {
  const [currentUser, setCurrentUser] = useState<BackOfficeUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string>('');

  // Authenticate & load current session
  useEffect(() => {
    async function checkAuthentication() {
      const user = await backOfficeAuth.getCurrentUser();
      if (!user) {
        // Not authenticated, redirect to backoffice login
        window.history.pushState({}, '', '/backoffice/login');
        // Dispatch popstate to notify App.tsx to update its currentView
        window.dispatchEvent(new PopStateEvent('popstate'));
      } else {
        setCurrentUser(user);
        // Default active menu per role
        setActiveMenu(user.peran_sesi === 'Admin Pusat' ? 'ringkasan' : 'ringkasan-sekolah');
      }
      setIsCheckingAuth(false);
    }
    checkAuthentication();
  }, []);

  const handleLogout = async () => {
    await backOfficeAuth.logout();
    window.history.pushState({}, '', '/backoffice/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <Loader2 className="h-10 w-10 text-[#10377E] animate-spin mb-4" />
        <p className="text-sm text-gray-500 font-medium">Memverifikasi sesi administrator...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null; // Will redirect via useEffect
  }

  const currentMenus = currentUser.peran_sesi === 'Admin Pusat' ? adminPusatMenus : adminMitraMenus;

  const renderContent = () => {
    const currentMenuObj = currentMenus.find((m) => m.id === activeMenu) || currentMenus[0];
    if (!currentMenuObj) return null;

    const Icon = currentMenuObj.icon;
    const isPusatOnly = adminPusatMenus.some(m => m.id === activeMenu);

    return (
      <div className="space-y-6" id={`content-panel-${activeMenu}`}>
        {/* Title and Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1 rounded-md bg-[#10377E]/5 text-[#10377E]">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-[#10377E] tracking-wider uppercase">Portal Administrasi</span>
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">{currentMenuObj.label}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Halaman manajemen sistem untuk fitur <span className="font-semibold text-gray-800">{currentMenuObj.label}</span>.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {isPusatOnly ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <Lock className="h-3 w-3" /> Akses Admin Pusat
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#10377E]/5 text-[#10377E] border border-[#10377E]/10">
                <Shield className="h-3 w-3" /> Akses Multi-peran
              </span>
            )}
            {currentUser.peran_sesi === 'Admin Mitra Sekolah' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                Mitra ID: {currentUser.id_sekolah}
              </span>
            )}
          </div>
        </div>

        {/* Content Box */}
        {activeMenu === 'manajemen-sekolah-mitra' ? (
          <ManajemenSekolahMitra />
        ) : activeMenu === 'manajemen-pengguna-internal' ? (
          <ManajemenPenggunaInternal currentUser={currentUser} />
        ) : activeMenu === 'manajemen-program-beasiswa' ? (
          <ManajemenProgramBeasiswa currentUser={currentUser} />
        ) : activeMenu === 'manajemen-kuota' ? (
          <ManajemenKuota currentUser={currentUser} />
        ) : activeMenu === 'informasi-kuota-sekolah' ? (
          <InformasiKuotaSekolah />
        ) : activeMenu === 'manajemen-pendaftar' ? (
          <ManajemenPendaftar />
        ) : activeMenu === 'manajemen-konten-publik' ? (
          <ManajemenKontenPublik />
        ) : activeMenu === 'laporan-rekapitulasi' || activeMenu === 'laporan-sekolah' ? (
          <LaporanRekapitulasi />
        ) : activeMenu === 'log-aktivitas' || activeMenu === 'riwayat-aktivitas-sekolah' ? (
          <LogAktivitas currentUser={currentUser} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main Placeholder Workspace Card */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-8 shadow-sm flex flex-col items-center justify-center min-h-[350px] text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-transparent pointer-events-none" />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-16 w-16 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-[#10377E] mb-5 shadow-sm">
                  <Icon className="h-8 w-8 text-[#10377E]" />
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 uppercase tracking-wider mb-3">
                  Siap Diintegrasikan
                </span>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Workspace Placeholder: {currentMenuObj.label}</h3>
                <p className="text-sm text-gray-500 max-w-md mb-6 leading-relaxed">
                  Struktur layout dan integrasi navigasi peran untuk <strong className="text-gray-700">{currentUser.peran_sesi}</strong> telah terpasang dengan sukses. <strong className="text-[#10377E] font-semibold">Modul akan dibangun pada tahap berikutnya.</strong>
                </p>
                
                <div className="flex flex-wrap gap-2.5 justify-center">
                  <span className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-gray-600">
                    ID Menu: <span className="font-mono text-gray-800 font-bold">{activeMenu}</span>
                  </span>
                  <span className="px-3 py-1.5 bg-[#10377E]/5 border border-[#10377E]/10 rounded-lg text-xs font-semibold text-[#10377E]">
                    Peran Sesi: {currentUser.peran_sesi}
                  </span>
                </div>
              </div>
            </div>

            {/* Sesi & Meta Info Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2.5 flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 text-[#FDB72B]" />
                  <span>Kredensial Otorisasi</span>
                </h3>
                <div className="space-y-3.5 text-xs text-gray-600">
                  <div>
                    <span className="font-semibold block text-gray-400 uppercase tracking-wider text-[10px]">Petugas Sesi</span>
                    <span className="font-bold text-gray-900 text-sm">{currentUser.nama_lengkap}</span>
                  </div>
                  <div>
                    <span className="font-semibold block text-gray-400 uppercase tracking-wider text-[10px]">Alamat Surat Elektronik</span>
                    <span className="font-bold text-gray-900 text-sm truncate block">{currentUser.email}</span>
                  </div>
                  <div>
                    <span className="font-semibold block text-gray-400 uppercase tracking-wider text-[10px]">Tingkat Peran Utama</span>
                    <span className="font-bold text-gray-900 text-sm">{currentUser.peran}</span>
                  </div>
                  <div>
                    <span className="font-semibold block text-gray-400 uppercase tracking-wider text-[10px]">Keterikatan Wilayah</span>
                    <span className="font-bold text-gray-900 text-sm">
                      {currentUser.id_sekolah ? `Sekolah Mitra (ID: ${currentUser.id_sekolah})` : 'Kantor Pusat Beasiswa'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#10377E] to-[#0d2e6a] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 text-white/5 font-bold text-7xl select-none">BPN</div>
                <h4 className="font-bold text-sm text-[#FDB72B] mb-1">Catatan Akses Keamanan</h4>
                <p className="text-xs text-white/80 leading-relaxed">
                  Portal Back Office ini menggunakan enkripsi sesi berbasis memori transien yang aman. Tindakan Anda di log secara otomatis dalam sistem kepatuhan audit.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="backoffice-dashboard-root">
      
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-sm" id="dashboard-header">
        <div className="flex items-center gap-3">
          {/* Mobile menu toggle */}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg text-gray-500 hover:bg-slate-50 hover:text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#10377E]/10"
            id="sidebar-toggle"
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          
          {/* Branding */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-[#10377E] tracking-tight">Beasiswa Peduli Negeri</span>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FDB72B]/10 text-[#10377E] border border-[#FDB72B]/20">
              Back Office
            </span>
          </div>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          {/* Notifications Placeholder */}
          <button className="p-2 rounded-lg text-gray-400 hover:bg-slate-50 hover:text-gray-600 transition-colors relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"></span>
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-50 transition-colors focus:outline-none"
              id="profile-dropdown-button"
            >
              <div className="h-8 w-8 rounded-full bg-[#10377E]/10 border border-[#10377E]/20 flex items-center justify-center text-[#10377E]">
                <User className="h-4.5 w-4.5" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-gray-800 leading-none">{currentUser.nama_lengkap}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{currentUser.peran_sesi}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400 hidden md:block" />
            </button>

            {/* Dropdown Menu */}
            {isProfileDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsProfileDropdownOpen(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-gray-50">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Sesi Anda</p>
                    <p className="text-sm font-bold text-gray-800 truncate mt-0.5">{currentUser.email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50/50 transition-colors font-medium text-left cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar Sesi
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-16 min-h-screen">
        {/* Mobile Sidebar Backdrop Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-10 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            id="mobile-sidebar-backdrop"
          />
        )}

        {/* Sidebar Navigation */}
        <aside 
          className={`bg-white border-r border-gray-200 fixed top-16 bottom-0 left-0 z-20 w-64 transform ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } transition-transform duration-200 ease-in-out md:static md:translate-x-0`}
          id="dashboard-sidebar"
        >
          <div className="h-full flex flex-col justify-between py-4">
            {/* Main navigation list */}
            <div className="px-3 space-y-6 flex flex-col h-full overflow-hidden">
              {/* Profile Card Summary inside sidebar */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3 shrink-0">
                <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center border border-slate-200/60 shadow-sm text-[#10377E]">
                  <LayoutDashboard className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 leading-tight">Dashboard Utama</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">Role: {currentUser.peran}</p>
                </div>
              </div>

              {/* Sidebar Navigation Items */}
              <div className="flex-1 overflow-y-auto pr-1">
                <div className="px-3 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Menu Utama Back Office
                </div>
                <nav className="space-y-1" id="sidebar-nav">
                  {currentMenus.map((menu) => {
                    const IconComponent = menu.icon;
                    const isActive = activeMenu === menu.id;
                    return (
                      <button
                        key={menu.id}
                        onClick={() => {
                          setActiveMenu(menu.id);
                          if (window.innerWidth < 768) {
                            setIsSidebarOpen(false);
                          }
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 text-left ${
                          isActive
                            ? 'bg-[#10377E] text-white shadow-md shadow-[#10377E]/10 translate-x-1'
                            : 'text-gray-600 hover:bg-slate-50 hover:text-gray-900'
                        }`}
                        id={`menu-${menu.id}`}
                      >
                        <IconComponent className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FDB72B]' : 'text-gray-400'}`} />
                        <span>{menu.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* School identification tag for Mitra School admins */}
              {currentUser.id_sekolah && (
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl shrink-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span>ID Sekolah Anda</span>
                  </div>
                  <p className="text-[11px] text-indigo-700/80 mt-1 font-semibold">
                    Terikat ke ID: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-indigo-950 font-bold">{currentUser.id_sekolah}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Bottom info */}
            <div className="px-6 text-center text-[10px] text-gray-400 shrink-0 mt-auto">
              Beasiswa Peduli Negeri &copy; 2026
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 min-w-0 bg-slate-50 p-4 sm:p-6 lg:p-8 overflow-y-auto" id="dashboard-content-area">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

    </div>
  );
}
