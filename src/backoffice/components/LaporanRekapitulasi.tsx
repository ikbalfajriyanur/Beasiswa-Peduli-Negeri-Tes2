import { useState, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  TrendingUp,
  Award,
  Users,
  Percent,
  Layers,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  XCircle,
  HelpCircle,
  Download,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { backOfficeAuth } from '../services/auth';

// --- Types ---
interface RegistrationRaw {
  id_pendaftaran: number;
  nomor_pendaftaran: string;
  status_saat_ini: string;
  tanggal_daftar: string;
  id_program: number;
  nama_program: string;
  kategori_program: string;
  id_sekolah: number | null;
  nama_sekolah: string | null;
  id_pendaftar: number;
  nama_pendaftar: string;
}

interface QuotaRaw {
  id_kuota: number;
  id_program: number;
  nama_program: string;
  id_sekolah: number;
  nama_sekolah: string;
  jumlah_kuota: number;
  kuota_terpakai: number;
}

const COLORS = ['#10377E', '#FDB72B', '#16A34A', '#DC2626', '#8B5CF6', '#EC4899', '#3B82F6', '#14B8A6'];

export default function LaporanRekapitulasi() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRaw[]>([]);
  const [quotas, setQuotas] = useState<QuotaRaw[]>([]);
  
  // Filtering & searching states
  const [schoolFilter, setSchoolFilter] = useState('Semua');
  const [programFilter, setProgramFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Active subtab
  const [activeSubTab, setActiveSubTab] = useState<'kpi' | 'kuota' | 'daftar'>('kpi');

  // User role details
  const [currentUser, setCurrentUser] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/laporan', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil data laporan');

      setRegistrations(data.registrations || []);
      setQuotas(data.quotas || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function loadUser() {
      const u = await backOfficeAuth.getCurrentUser();
      setCurrentUser(u);
    }
    loadUser();
    fetchData();
  }, []);

  const isMitra = currentUser?.peran_sesi === 'Admin Mitra Sekolah';

  // --- Real-Time Client Side Aggregations (Filter & Simulation Guarded) ---
  // Note: All data returned from /api/backoffice/laporan is already production data (adalah_data_simulasi = 'Tidak')
  const aggregatedStats = useMemo(() => {
    const totalPendaftar = registrations.length;
    
    let totalKuota = 0;
    let totalTerpakai = 0;
    
    quotas.forEach(q => {
      totalKuota += q.jumlah_kuota;
      totalTerpakai += q.kuota_terpakai;
    });

    const sisaKuota = totalKuota - totalTerpakai;
    const persentasePenyerapan = totalKuota > 0 ? (totalTerpakai / totalKuota) * 100 : 0;

    // 1. Group by Status
    const statusMap: Record<string, number> = {};
    registrations.forEach(r => {
      statusMap[r.status_saat_ini] = (statusMap[r.status_saat_ini] || 0) + 1;
    });
    const statusChartData = Object.keys(statusMap).map(status => ({
      name: status,
      value: statusMap[status]
    }));

    // 2. Group by Program Beasiswa
    const programMap: Record<string, { count: number; accepted: number }> = {};
    registrations.forEach(r => {
      if (!programMap[r.nama_program]) {
        programMap[r.nama_program] = { count: 0, accepted: 0 };
      }
      programMap[r.nama_program].count += 1;
      if (r.status_saat_ini === 'Penerima Beasiswa') {
        programMap[r.nama_program].accepted += 1;
      }
    });
    const programChartData = Object.keys(programMap).map(prog => ({
      name: prog,
      Pendaftar: programMap[prog].count,
      Diterima: programMap[prog].accepted
    }));

    // 3. Group by Sekolah Mitra
    const sekolahMap: Record<string, { count: number; accepted: number }> = {};
    registrations.forEach(r => {
      const name = r.nama_sekolah || 'Jalur Mandiri / Pusat';
      if (!sekolahMap[name]) {
        sekolahMap[name] = { count: 0, accepted: 0 };
      }
      sekolahMap[name].count += 1;
      if (r.status_saat_ini === 'Penerima Beasiswa') {
        sekolahMap[name].accepted += 1;
      }
    });
    const sekolahChartData = Object.keys(sekolahMap).map(sch => ({
      name: sch.length > 25 ? sch.substring(0, 22) + '...' : sch,
      fullName: sch,
      Pendaftar: sekolahMap[sch].count,
      Diterima: sekolahMap[sch].accepted
    }));

    // 4. Group by Period (Month & Year)
    const periodMap: Record<string, number> = {};
    registrations.forEach(r => {
      const date = new Date(r.tanggal_daftar);
      const monthYear = date.toLocaleString('id-ID', { month: 'short', year: 'numeric' });
      periodMap[monthYear] = (periodMap[monthYear] || 0) + 1;
    });
    const periodChartData = Object.keys(periodMap).map(period => ({
      name: period,
      Pendaftar: periodMap[period]
    }));

    return {
      totalPendaftar,
      totalKuota,
      totalTerpakai,
      sisaKuota,
      persentasePenyerapan,
      statusChartData,
      programChartData,
      sekolahChartData,
      periodChartData
    };
  }, [registrations, quotas]);

  // --- Filter options ---
  const listSekolah = useMemo(() => {
    const list = new Set<string>();
    registrations.forEach(r => {
      if (r.nama_sekolah) list.add(r.nama_sekolah);
    });
    return ['Semua', ...Array.from(list)];
  }, [registrations]);

  const listProgram = useMemo(() => {
    const list = new Set<string>();
    registrations.forEach(r => list.add(r.nama_program));
    return ['Semua', ...Array.from(list)];
  }, [registrations]);

  const listStatus = [
    'Semua',
    'Terkirim',
    'Diverifikasi Sekolah',
    'Ditolak Sekolah',
    'Lolos Verifikasi',
    'Ditolak Pusat',
    'Penerima Beasiswa',
    'Tidak Lolos'
  ];

  // --- Filtered lists for table displays ---
  const filteredRegistrations = useMemo(() => {
    return registrations.filter(r => {
      const matchSchool = schoolFilter === 'Semua' || r.nama_sekolah === schoolFilter;
      const matchProgram = programFilter === 'Semua' || r.nama_program === programFilter;
      const matchStatus = statusFilter === 'Semua' || r.status_saat_ini === statusFilter;
      
      const searchLower = searchQuery.toLowerCase();
      const matchSearch = 
        r.nama_pendaftar.toLowerCase().includes(searchLower) ||
        r.nomor_pendaftaran.toLowerCase().includes(searchLower) ||
        (r.nama_sekolah || '').toLowerCase().includes(searchLower) ||
        r.nama_program.toLowerCase().includes(searchLower);

      return matchSchool && matchProgram && matchStatus && matchSearch;
    });
  }, [registrations, schoolFilter, programFilter, statusFilter, searchQuery]);

  const filteredQuotas = useMemo(() => {
    return quotas.filter(q => {
      const matchSchool = schoolFilter === 'Semua' || q.nama_sekolah === schoolFilter;
      const matchProgram = programFilter === 'Semua' || q.nama_program === programFilter;
      return matchSchool && matchProgram;
    });
  }, [quotas, schoolFilter, programFilter]);

  // --- CSV Export Functions ---
  const exportQuotaToCSV = () => {
    let csvContent = '\uFEFF'; // Add BOM for Excel UTF-8 support
    csvContent += 'No;Sekolah Mitra;Program Beasiswa;Kuota Dialokasikan;Kuota Terpakai;Sisa Kuota;Persentase Penyerapan\n';
    
    filteredQuotas.forEach((q, index) => {
      const sisa = q.jumlah_kuota - q.kuota_terpakai;
      const persen = q.jumlah_kuota > 0 ? ((q.kuota_terpakai / q.jumlah_kuota) * 100).toFixed(1) + '%' : '0%';
      csvContent += `${index + 1};"${q.nama_sekolah}";"${q.nama_program}";${q.jumlah_kuota};${q.kuota_terpakai};${sisa};${persen}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Rekap_Kuota_Beasiswa_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportRegistrationsToCSV = () => {
    let csvContent = '\uFEFF'; // Add BOM for Excel UTF-8 support
    csvContent += 'No;Nomor Pendaftaran;Nama Pendaftar;Sekolah Mitra;Program Beasiswa;Kategori;Tanggal Daftar;Status Saat Ini\n';

    filteredRegistrations.forEach((r, index) => {
      const school = r.nama_sekolah || 'Jalur Mandiri / Pusat';
      const dateStr = new Date(r.tanggal_daftar).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'});
      csvContent += `${index + 1};"${r.nomor_pendaftaran}";"${r.nama_pendaftar}";"${school}";"${r.nama_program}";"${r.kategori_program}";"${dateStr}";"${r.status_saat_ini}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Daftar_Pendaftar_Produksi_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Beautiful PDF Print Mode ---
  const handlePrintReport = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="bg-white p-16 rounded-2xl border border-gray-200 text-center space-y-4 shadow-sm" id="report-loading">
        <Loader2 className="h-10 w-10 text-[#10377E] animate-spin mx-auto" />
        <h3 className="text-sm font-extrabold text-gray-900">Mengkalkulasi Laporan Rekapitulasi...</h3>
        <p className="text-xs text-gray-400">Menghubungkan ke database dan mengagregasikan seluruh data produksi aktual.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-red-200 text-center space-y-4 shadow-sm" id="report-error">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-black text-red-900">Gagal Memuat Laporan</h3>
        <p className="text-xs text-red-700 max-w-md mx-auto leading-normal">{error}</p>
        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 bg-slate-900 text-white rounded-xl shadow-sm hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" /> Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn" id="laporan-rekapitulasi-root">
      
      {/* Printable CSS block for beautiful styling */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
            color: black;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Main Print Container Wrapper */}
      <div id="print-area" className="space-y-6">
        
        {/* Header Block with Printable Header letterhead */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-[#10377E]" />
              <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
                Laporan &amp; Rekapitulasi Beasiswa
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Data konsolidasi penyerapan kuota dan rekap pendaftar beasiswa jalur kemitraan &amp; mandiri.
            </p>
            <p className="text-[10px] text-green-700 font-bold uppercase mt-1 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
              Laporan Bersih: Menampilkan Data Produksi Riil Saja (Bukan Simulasi)
            </p>
          </div>

          <div className="flex items-center gap-3.5 no-print">
            <button
              onClick={fetchData}
              className="p-2 text-gray-600 hover:text-gray-900 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-xl transition-all"
              title="Perbarui data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            <button
              onClick={handlePrintReport}
              className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-800 rounded-xl transition-all shadow-xs"
            >
              <Printer className="h-4 w-4 text-gray-600" /> Cetak Laporan / PDF
            </button>
          </div>
        </div>

        {/* Printable-only Header Letterhead */}
        <div className="hidden print:block border-b-2 border-slate-900 pb-5 mb-5">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-black text-[#10377E]">KOMITE PENGELOLA BEASISWA PEDULI NEGERI</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Laporan Resmi Hasil Rekapitulasi Nasional - Data Produksi</p>
            <p className="text-[10px] text-slate-400">Dicetak pada tanggal: {new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</p>
          </div>
        </div>

        {/* KPI Dashboard Grid Block */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-4 hover:border-[#10377E]/20 transition-all">
            <div className="p-3 bg-blue-50 text-[#10377E] rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Total Pendaftar (Produksi)</span>
              <span className="text-2xl font-black text-gray-900 leading-tight">
                {aggregatedStats.totalPendaftar} <span className="text-xs font-normal text-gray-400">Siswa</span>
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-4 hover:border-emerald-200 transition-all">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Total Alokasi Kuota</span>
              <span className="text-2xl font-black text-gray-900 leading-tight">
                {aggregatedStats.totalKuota} <span className="text-xs font-normal text-gray-400">Siswa</span>
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-4 hover:border-indigo-200 transition-all">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Kuota Terpakai</span>
              <span className="text-2xl font-black text-gray-900 leading-tight">
                {aggregatedStats.totalTerpakai} <span className="text-xs font-normal text-gray-400">Terisi</span>
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-4 hover:border-amber-200 transition-all">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Percent className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Rasio Penyerapan</span>
              <span className="text-2xl font-black text-amber-600 leading-tight">
                {aggregatedStats.persentasePenyerapan.toFixed(1)}%
              </span>
            </div>
          </div>

        </div>

        {/* Filters Panel - Hide on print */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-gray-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end text-xs no-print">
          
          <div className="space-y-1">
            <label className="font-extrabold text-gray-500 uppercase text-[9px] tracking-wider block flex items-center gap-1">
              <Building2 className="h-3 w-3" /> Filter Sekolah
            </label>
            <select
              disabled={isMitra}
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-full p-2 bg-white border border-gray-200 rounded-xl font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#10377E]"
            >
              {isMitra ? (
                <option value={currentUser.nama_sekolah}>{currentUser.nama_sekolah || 'Sekolah Mitra Anda'}</option>
              ) : (
                listSekolah.map(s => <option key={s} value={s}>{s}</option>)
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-extrabold text-gray-500 uppercase text-[9px] tracking-wider block flex items-center gap-1">
              <Layers className="h-3 w-3" /> Filter Program Beasiswa
            </label>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="w-full p-2 bg-white border border-gray-200 rounded-xl font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#10377E]"
            >
              {listProgram.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-extrabold text-gray-500 uppercase text-[9px] tracking-wider block flex items-center gap-1">
              <CheckCircle className="h-3 w-3" /> Filter Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 bg-white border border-gray-200 rounded-xl font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#10377E]"
            >
              {listStatus.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>

          <div className="space-y-1 relative">
            <label className="font-extrabold text-gray-500 uppercase text-[9px] tracking-wider block flex items-center gap-1">
              <Search className="h-3 w-3" /> Pencarian Pintar
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nama / No Pendaftaran..."
                className="w-full p-2 pl-8 bg-white border border-gray-200 rounded-xl font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#10377E]"
              />
              <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-3" />
            </div>
          </div>

        </div>

        {/* Sub Navigation Tabs Bar for report views - Hide on print */}
        <div className="flex border-b border-gray-200 bg-white p-1 rounded-xl border no-print" id="subtab-report-navigation">
          
          <button
            onClick={() => setActiveSubTab('kpi')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'kpi' 
                ? 'bg-[#10377E] text-white shadow-xs' 
                : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Visualisasi Grafik &amp; Tren
          </button>

          <button
            onClick={() => setActiveSubTab('kuota')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'kuota' 
                ? 'bg-[#10377E] text-white shadow-xs' 
                : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
            }`}
          >
            <Percent className="h-4 w-4" />
            Rekap Penyerapan Kuota Sekolah
          </button>

          <button
            onClick={() => setActiveSubTab('daftar')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'daftar' 
                ? 'bg-[#10377E] text-white shadow-xs' 
                : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
            }`}
          >
            <Users className="h-4 w-4" />
            Daftar Rincian Pendaftar Produksi ({filteredRegistrations.length})
          </button>

        </div>

        {/* SUBTAB 1: VISUALISASI GRAFIK & TREN */}
        {(activeSubTab === 'kpi' || window.matchMedia('print').matches) && (
          <div className="space-y-6">
            
            {/* Grid 1: Komparasi Sekolah & Program */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Bar Chart: Komparasi Antar Sekolah */}
              {!isMitra && (
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[320px]">
                  <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                    Komparasi Pendaftar Antar Sekolah Mitra (Produksi)
                  </h3>
                  <div className="flex-1 w-full text-[10px] font-semibold">
                    {aggregatedStats.sekolahChartData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-gray-400">Belum ada data pendaftar produksi.</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={aggregatedStats.sekolahChartData}
                          margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" stroke="#94a3b8" />
                          <YAxis allowDecimals={false} stroke="#94a3b8" />
                          <Tooltip formatter={(value) => [value, 'Pendaftar']} />
                          <Bar dataKey="Pendaftar" fill="#10377E" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              )}

              {/* Bar Chart: Komparasi Antar Program */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[320px]">
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                  Komparasi Pendaftar Antar Program Beasiswa
                </h3>
                <div className="flex-1 w-full text-[10px] font-semibold">
                  {aggregatedStats.programChartData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-400">Belum ada data program beasiswa yang dipilih.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={aggregatedStats.programChartData}
                        margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis allowDecimals={false} stroke="#94a3b8" />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="Pendaftar" fill="#10377E" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Diterima" fill="#16A34A" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Pie Chart: Status Distribution */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-5 items-center justify-between h-[320px] lg:h-[280px]">
                <div className="flex-1 h-full flex flex-col">
                  <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 block w-full">
                    Distribusi Status Pendaftaran Aktual
                  </h3>
                  <div className="flex-1 w-full relative">
                    {aggregatedStats.statusChartData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-gray-400">Belum ada data.</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={aggregatedStats.statusChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {aggregatedStats.statusChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [value, 'Pendaftar']} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Pie Chart Custom Legend */}
                <div className="w-full sm:w-48 max-h-[220px] overflow-y-auto space-y-1.5 text-[10px] font-semibold text-gray-600 shrink-0 border-l border-gray-100 pl-4 self-center">
                  {aggregatedStats.statusChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="truncate">{entry.name}</span>
                      </div>
                      <span className="font-mono font-bold text-gray-900">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Line Chart: Period / Registration Trend over months */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[320px] lg:h-[280px]">
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                  Tren Pendaftaran Per Periode Bulanan
                </h3>
                <div className="flex-1 w-full text-[10px] font-semibold">
                  {aggregatedStats.periodChartData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-400">Belum ada data pendaftaran bulanan.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={aggregatedStats.periodChartData}
                        margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis allowDecimals={false} stroke="#94a3b8" />
                        <Tooltip />
                        <Line type="monotone" dataKey="Pendaftar" stroke="#10377E" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>

            {/* Stage 7 Reminder Alert */}
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl flex items-start gap-3 no-print">
              <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-black text-blue-900 uppercase">Verifikasi Integrasi Data</h4>
                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                  Laporan rekapitulasi di atas dihitung secara real-time dari database produksi <strong>(tb_pendaftaran &amp; tb_kuota_sekolah)</strong>. Data yang ditandai sebagai simulasi/tester otomatis diabaikan demi akurasi pelaporan resmi pemerintah dan pemberi dana beasiswa.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* SUBTAB 2: REKAP PENYERAPAN KUOTA SEKOLAH */}
        {(activeSubTab === 'kuota' || window.matchMedia('print').matches) && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            
            <div className="p-5 border-b border-gray-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Percent className="h-4.5 w-4.5 text-[#10377E]" />
                  Rekapitulasi Penyerapan Kuota Penerima Beasiswa
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Menganalisis jumlah kuota awal yang dialokasikan, kuota terpakai, dan sisa daya tampung per sekolah-program beasiswa.
                </p>
              </div>

              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={exportQuotaToCSV}
                  className="inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all"
                >
                  <Download className="h-3.5 w-3.5" /> Ekspor ke Excel (.csv)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-black tracking-wider">
                    <th className="py-3.5 px-5 w-16 text-center">No</th>
                    <th className="py-3.5 px-5">Sekolah Mitra</th>
                    <th className="py-3.5 px-5">Program Beasiswa</th>
                    <th className="py-3.5 px-5 text-center">Kuota Dialokasikan</th>
                    <th className="py-3.5 px-5 text-center">Kuota Terpakai</th>
                    <th className="py-3.5 px-5 text-center">Sisa Kuota</th>
                    <th className="py-3.5 px-5">Rasio Penyerapan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700">
                  {filteredQuotas.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400 font-bold">
                        Tidak ada data alokasi kuota sekolah yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    filteredQuotas.map((q, index) => {
                      const sisa = q.jumlah_kuota - q.kuota_terpakai;
                      const persen = q.jumlah_kuota > 0 ? (q.kuota_terpakai / q.jumlah_kuota) * 100 : 0;
                      
                      return (
                        <tr key={q.id_kuota} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3.5 px-5 text-center font-bold text-gray-400 font-mono">
                            {index + 1}
                          </td>
                          <td className="py-3.5 px-5 font-black text-gray-900">
                            {q.nama_sekolah}
                          </td>
                          <td className="py-3.5 px-5 font-bold text-slate-700">
                            {q.nama_program}
                          </td>
                          <td className="py-3.5 px-5 text-center font-mono font-extrabold text-gray-900 bg-emerald-50/30">
                            {q.jumlah_kuota}
                          </td>
                          <td className="py-3.5 px-5 text-center font-mono font-extrabold text-[#10377E] bg-blue-50/20">
                            {q.kuota_terpakai}
                          </td>
                          <td className="py-3.5 px-5 text-center font-mono font-extrabold text-rose-600">
                            {sisa}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-24 bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                                <div 
                                  className={`h-full rounded-full transition-all ${
                                    persen >= 100 ? 'bg-green-500' : persen >= 50 ? 'bg-amber-500' : 'bg-blue-500'
                                  }`}
                                  style={{ width: `${Math.min(persen, 100)}%` }}
                                ></div>
                              </div>
                              <span className="font-mono font-bold text-gray-800 text-[11px] shrink-0">
                                {persen.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* SUBTAB 3: DAFTAR RINCIAN PENDAFTAR PRODUKSI */}
        {(activeSubTab === 'daftar' || window.matchMedia('print').matches) && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            
            <div className="p-5 border-b border-gray-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-[#10377E]" />
                  Daftar Detil Log Pendaftar Produksi Aktual
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Menampilkan seluruh data pendaftar riil secara detail. Data simulasi/tester tersembunyi secara permanen dari tabel ini.
                </p>
              </div>

              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={exportRegistrationsToCSV}
                  className="inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all"
                >
                  <Download className="h-3.5 w-3.5" /> Ekspor ke Excel (.csv)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-black tracking-wider">
                    <th className="py-3.5 px-5 w-16 text-center">No</th>
                    <th className="py-3.5 px-5">No Registrasi</th>
                    <th className="py-3.5 px-5">Nama Pendaftar</th>
                    <th className="py-3.5 px-5">Asal Sekolah</th>
                    <th className="py-3.5 px-5">Program Beasiswa</th>
                    <th className="py-3.5 px-5">Tanggal Daftar</th>
                    <th className="py-3.5 px-5">Status Terkini</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400 font-bold">
                        Tidak ada pendaftar produksi yang memenuhi filter pencarian Anda.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((r, index) => (
                      <tr key={r.id_pendaftaran} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-5 text-center font-bold text-gray-400 font-mono">
                          {index + 1}
                        </td>
                        <td className="py-3.5 px-5 font-mono font-bold text-slate-800 select-all">
                          {r.nomor_pendaftaran}
                        </td>
                        <td className="py-3.5 px-5 font-black text-gray-900">
                          {r.nama_pendaftar}
                        </td>
                        <td className="py-3.5 px-5 text-gray-600">
                          {r.nama_sekolah || (
                            <span className="text-gray-400 italic text-[10px]">Jalur Mandiri / Pusat</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-gray-800">{r.nama_program}</div>
                          <div className="text-[10px] text-gray-400 font-semibold">{r.kategori_program}</div>
                        </td>
                        <td className="py-3.5 px-5 text-gray-500 font-medium">
                          {new Date(r.tanggal_daftar).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                            r.status_saat_ini === 'Penerima Beasiswa' ? 'bg-green-50 text-green-700 border-green-200' :
                            r.status_saat_ini.startsWith('Ditolak') || r.status_saat_ini === 'Tidak Lolos' ? 'bg-rose-50 text-rose-600 border-rose-200' :
                            r.status_saat_ini === 'Lolos Verifikasi' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {r.status_saat_ini}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
