import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2,
  Calendar, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  X,
  FileText,
  Bookmark,
  Users,
  Clock,
  MapPin,
  GraduationCap,
  ListFilter,
  Info,
  Layers,
  School,
  TrendingUp,
  AlertTriangle,
  Activity,
  SlidersHorizontal,
  RefreshCw
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface QuotaItem {
  id_kuota: number;
  id_program: number;
  id_sekolah: number;
  jumlah_kuota: number;
  kuota_terpakai: number;
  tanggal_diperbarui: string;
  nama_program: string;
  total_kuota_program: number;
  nama_sekolah: string;
  kota_kabupaten: string;
}

interface ProgramOption {
  id_program: number;
  nama_program: string;
  kategori: string;
  kuota: number;
  status: string;
}

interface SchoolOption {
  id_sekolah: number;
  nama_sekolah: string;
  status_kemitraan: string;
  kota_kabupaten: string;
}

interface HistoryLogItem {
  id_log: number;
  tipe_pelaku: string;
  id_pelaku: number;
  jenis_aktivitas: string;
  entitas_terkait: string;
  id_entitas_terkait: number;
  detail_perubahan: string;
  tanggal_waktu: string;
}

interface ManajemenKuotaProps {
  currentUser: any;
}

export default function ManajemenKuota({ currentUser }: ManajemenKuotaProps) {
  const [quotas, setQuotas] = useState<QuotaItem[]>([]);
  const [programs, setPrograms] = useState<ProgramOption[]>([]);
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [historyLogs, setHistoryLogs] = useState<HistoryLogItem[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuota, setEditingQuota] = useState<QuotaItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form Fields
  const [formFields, setFormFields] = useState({
    id_program: '',
    id_sekolah: '',
    jumlah_kuota: '',
  });

  // Load Main Quota Data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/quota', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Gagal memuat data kuota');
      }

      setQuotas(resData.quotas || []);
      setPrograms(resData.programs || []);
      setSchools(resData.schools || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load Quota Activity Logs History
  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/quota/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();
      if (response.ok) {
        setHistoryLogs(resData.history || []);
      }
    } catch (err) {
      console.error('Gagal mengambil data riwayat perubahan kuota:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchHistory();
  }, []);

  // Form validations & handling
  const handleOpenModal = (quota: QuotaItem | null = null) => {
    setError(null);
    if (quota) {
      setEditingQuota(quota);
      setFormFields({
        id_program: quota.id_program.toString(),
        id_sekolah: quota.id_sekolah.toString(),
        jumlah_kuota: quota.jumlah_kuota.toString(),
      });
    } else {
      setEditingQuota(null);
      // Pick first active program & first active school as defaults if available
      const firstProg = programs.length > 0 ? programs[0].id_program.toString() : '';
      const activeSchools = schools.filter(s => s.status_kemitraan === 'Aktif');
      const firstSch = activeSchools.length > 0 ? activeSchools[0].id_sekolah.toString() : '';

      setFormFields({
        id_program: firstProg,
        id_sekolah: firstSch,
        jumlah_kuota: '10',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const progId = parseInt(formFields.id_program);
    const schId = parseInt(formFields.id_sekolah);
    const quotaVal = parseInt(formFields.jumlah_kuota);

    if (isNaN(progId) || progId <= 0) {
      setError('Silakan pilih program beasiswa');
      return;
    }
    if (isNaN(schId) || schId <= 0) {
      setError('Silakan pilih sekolah mitra');
      return;
    }
    if (isNaN(quotaVal) || quotaVal < 0) {
      setError('Jumlah kuota harus bernilai positif');
      return;
    }

    // Verify program-wide quota limit safety warning
    const currentProgram = programs.find(p => p.id_program === progId);
    if (currentProgram) {
      // Calculate total allocated so far for this program excluding current school if editing
      const totalAllocated = quotas
        .filter(q => q.id_program === progId && (!editingQuota || q.id_sekolah !== editingQuota.id_sekolah))
        .reduce((sum, q) => sum + q.jumlah_kuota, 0);

      const totalProposed = totalAllocated + quotaVal;
      if (totalProposed > currentProgram.kuota) {
        // Trigger a nice warning overlay but let them confirm if they intentionally want to over-allocate
        if (!confirm(`Peringatan: Total alokasi kuota sekolah (${totalProposed}) akan melebihi total kuota program beasiswa ini (${currentProgram.kuota}). Tetap lanjutkan distribusi?`)) {
          return;
        }
      }
    }

    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/quota', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id_program: progId,
          id_sekolah: schId,
          jumlah_kuota: quotaVal
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menyimpan alokasi kuota');
      }

      setSuccessMsg(editingQuota ? 'Distribusi kuota sekolah berhasil diperbarui' : 'Kuota sekolah berhasil didistribusikan');
      setIsModalOpen(false);
      fetchData();
      fetchHistory();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteQuota = async (id_kuota: number) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch(`/api/backoffice/quota/${id_kuota}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menghapus alokasi kuota');
      }

      setSuccessMsg('Alokasi kuota sekolah berhasil dihapus secara permanen');
      setDeleteConfirmId(null);
      fetchData();
      fetchHistory();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Filter clientside search queries
  const filteredQuotas = quotas.filter(q => {
    const query = searchQuery.toLowerCase();
    
    // Program filter check
    const matchesProgram = programFilter === 'Semua' || q.nama_program === programFilter;
    
    // Search input check
    const matchesSearch = 
      q.nama_program.toLowerCase().includes(query) ||
      q.nama_sekolah.toLowerCase().includes(query) ||
      q.kota_kabupaten.toLowerCase().includes(query);

    return matchesProgram && matchesSearch;
  });

  // Pre-calculate statistics
  const totalAllocatedQuota = quotas.reduce((sum, q) => sum + q.jumlah_kuota, 0);
  const totalUsedQuota = quotas.reduce((sum, q) => sum + q.kuota_terpakai, 0);
  
  // Calculate critical warning warnings (kuota_terpakai / jumlah_kuota >= 0.90)
  const criticalWarningQuotas = quotas.filter(q => {
    if (q.jumlah_kuota === 0) return false;
    return (q.kuota_terpakai / q.jumlah_kuota) >= 0.90;
  });

  // Calculate program level distributed summaries
  const programSummaries = programs.map(p => {
    const allocated = quotas
      .filter(q => q.id_program === p.id_program)
      .reduce((sum, q) => sum + q.jumlah_kuota, 0);

    return {
      ...p,
      allocated,
      remaining: p.kuota - allocated,
      percentAllocated: p.kuota > 0 ? Math.min(Math.round((allocated / p.kuota) * 100), 100) : 0
    };
  });

  return (
    <div className="space-y-6" id="manajemen-kuota-sekolah-mitra">
      
      {/* Alert Error */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="quota-error-alert">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-red-900">Kesalahan Operasi</h4>
            <p className="text-xs text-red-700 mt-1">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Alert Success */}
      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="quota-success-alert">
          <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-green-900">Berhasil</h4>
            <p className="text-xs text-green-700 mt-0.5">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-green-400 hover:text-green-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Cards Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="quota-summary-widgets">
        
        {/* Total kuota program */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700 shrink-0">
            <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Total Program Beasiswa</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{programs.length} Program</h3>
          </div>
        </div>

        {/* Total distributed quotas to school */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-[#10377E]/5 border border-[#10377E]/10 flex items-center justify-center text-[#10377E] shrink-0">
            <School className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Kuota Terdistribusi</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{totalAllocatedQuota} Slot</h3>
          </div>
        </div>

        {/* Used Quotas */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Kuota Terpakai</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{totalUsedQuota} Terpakai</h3>
          </div>
        </div>

        {/* Warning Indicator (Used Quota approaching limit) */}
        <div className={`p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center gap-3 sm:gap-4 transition-colors ${
          criticalWarningQuotas.length > 0 
            ? 'bg-amber-50 border-amber-200 text-amber-900' 
            : 'bg-white border-gray-200/80 text-gray-900'
        }`}>
          <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center shrink-0 border ${
            criticalWarningQuotas.length > 0 
              ? 'bg-amber-100 border-amber-200 text-amber-700 animate-pulse' 
              : 'bg-gray-50 border-gray-100 text-gray-500'
          }`}>
            <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Peringatan Kritis (&gt;=90%)</p>
            <h3 className="text-lg sm:text-2xl font-black mt-0.5">
              {criticalWarningQuotas.length} Sekolah
            </h3>
          </div>
        </div>

      </div>

      {/* Program Level Quota Summary Bars */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm" id="program-allocations-dashboard">
        <h4 className="text-xs font-extrabold uppercase text-gray-400 tracking-wider mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#10377E]" />
          Alokasi Tingkat Program (tb_program_beasiswa.total_kuota)
        </h4>

        {loading ? (
          <div className="py-6 text-center text-gray-400">
            <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
          </div>
        ) : programSummaries.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Belum ada program beasiswa yang dibuat di database.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {programSummaries.map(p => {
              const overAllocated = p.allocated > p.kuota;
              return (
                <div key={p.id_program} className="bg-slate-50/70 p-4 rounded-xl border border-gray-150 relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2 block leading-snug">{p.nama_program}</span>
                      <span className="px-2 py-0.5 rounded text-[8px] font-extrabold bg-[#10377E]/10 text-[#10377E] uppercase shrink-0">
                        {p.kategori}
                      </span>
                    </div>

                    <div className="flex justify-between items-end mt-4 text-xs font-semibold text-gray-600">
                      <span>Terdistribusi: <strong className="text-gray-900">{p.allocated}</strong></span>
                      <span>Total Kuota: <strong className="text-gray-900">{p.kuota}</strong></span>
                    </div>

                    {/* Progress Bar of allocations */}
                    <div className="w-full bg-gray-200 h-2 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          overAllocated 
                            ? 'bg-red-500' 
                            : p.percentAllocated >= 100 
                            ? 'bg-green-500' 
                            : 'bg-[#10377E]'
                        }`}
                        style={{ width: `${p.percentAllocated}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 mt-3 border-t border-gray-200/50 pt-2">
                    <span>ID Program: <strong>#{p.id_program}</strong></span>
                    {overAllocated ? (
                      <span className="text-red-500 font-bold">Melebihi Kapasitas!</span>
                    ) : (
                      <span className="text-gray-500">Sisa: <strong>{p.remaining}</strong> kuota</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Quotas Distributed Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="distributed-quotas-panel">
        
        {/* Search, Filter & Add Header */}
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-1 max-w-2xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <Search className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sekolah atau program..."
                className="w-full text-xs sm:text-sm pl-9.5 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] focus:bg-white transition-all"
                id="search-quotas-input"
              />
            </div>

            {/* Program selection Filter */}
            <div className="relative min-w-[200px]">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <ListFilter className="h-4 w-4" />
              </span>
              <select
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
                className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
              >
                <option value="Semua">Semua Program Beasiswa</option>
                {programs.map(p => (
                  <option key={p.id_program} value={p.nama_program}>{p.nama_program}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center gap-2 px-4.5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#10377E]/10 hover:bg-[#10377E]/90 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            id="btn-tambah-distribusi-kuota"
          >
            <Plus className="h-5 w-5" />
            Distribusikan Kuota Baru
          </button>
        </div>

        {/* List of quotas table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-16 text-center text-gray-500">
              <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#10377E] mb-3" />
              <p className="text-sm font-medium">Memuat data daftar alokasi kuota sekolah...</p>
            </div>
          ) : filteredQuotas.length === 0 ? (
            <div className="p-16 text-center text-gray-400">
              <School className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-base font-bold text-gray-500">Tidak Ada Alokasi Kuota</p>
              <p className="text-xs text-gray-400 mt-1">Belum ada sekolah yang dialokasikan kuota dengan kriteria filter saat ini.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-5">Sekolah Penerima</th>
                  <th className="py-4 px-5">Program Beasiswa</th>
                  <th className="py-4 px-5">Kapasitas Alokasi</th>
                  <th className="py-4 px-5">Kuota Terpakai</th>
                  <th className="py-4 px-5">Status Keterisian & Peringatan</th>
                  <th className="py-4 px-5">Terakhir Diubah</th>
                  <th className="py-4 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                {filteredQuotas.map((quota) => {
                  const percentUsed = quota.jumlah_kuota > 0 
                    ? Math.round((quota.kuota_terpakai / quota.jumlah_kuota) * 100) 
                    : 0;
                  const isCritical = percentUsed >= 90;
                  const isFull = percentUsed >= 100;

                  return (
                    <tr key={quota.id_kuota} className="hover:bg-slate-50/40 transition-colors">
                      {/* School Name */}
                      <td className="py-4 px-5">
                        <div className="flex items-start gap-2.5">
                          <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#10377E] shrink-0">
                            <School className="h-5 w-5" />
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block leading-snug">{quota.nama_sekolah}</span>
                            <span className="text-[10px] text-gray-400 flex items-center gap-0.5 mt-0.5">
                              <MapPin className="h-3 w-3" /> {quota.kota_kabupaten}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Program Name */}
                      <td className="py-4 px-5 max-w-[200px]">
                        <span className="font-semibold text-gray-800 block truncate" title={quota.nama_program}>
                          {quota.nama_program}
                        </span>
                        <span className="text-[9px] text-gray-400 block font-mono">ID Program: #{quota.id_program}</span>
                      </td>

                      {/* Distributed Quota Limit */}
                      <td className="py-4 px-5">
                        <span className="font-black text-gray-900 text-sm block">
                          {quota.jumlah_kuota}
                        </span>
                        <span className="text-[10px] text-gray-400 block">Kuota Maksimal</span>
                      </td>

                      {/* Used Quota */}
                      <td className="py-4 px-5">
                        <span className={`font-bold text-sm block ${isCritical ? 'text-red-600' : 'text-green-600'}`}>
                          {quota.kuota_terpakai}
                        </span>
                        <span className="text-[10px] text-gray-400 block">Siswa Lolos</span>
                      </td>

                      {/* Status indicator / warning */}
                      <td className="py-4 px-5 min-w-[160px]">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className={`${isCritical ? 'text-red-600' : 'text-gray-500'}`}>
                              {percentUsed}% Terpakai
                            </span>
                            {isFull ? (
                              <span className="text-red-600 bg-red-50 px-1.5 py-0.2 rounded font-extrabold uppercase text-[9px] tracking-wide border border-red-200">PENUH</span>
                            ) : isCritical ? (
                              <span className="text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded font-extrabold uppercase text-[9px] tracking-wide border border-amber-200 animate-pulse">KRITIS</span>
                            ) : (
                              <span className="text-green-600 font-semibold">Aman</span>
                            )}
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-gray-100">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                isFull 
                                  ? 'bg-red-600' 
                                  : isCritical 
                                  ? 'bg-amber-500' 
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(percentUsed, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Last Modified Date */}
                      <td className="py-4 px-5">
                        <span className="text-[11px] text-gray-700 block font-semibold">
                          {new Date(quota.tanggal_diperbarui).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                        </span>
                        <span className="text-[10px] text-gray-400 block font-mono">
                          {new Date(quota.tanggal_diperbarui).toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})}
                        </span>
                      </td>

                      {/* CRUD Actions */}
                      <td className="py-4 px-5 text-right">
                        {deleteConfirmId === quota.id_kuota ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-[10px] text-red-600 font-bold">Yakin hapus?</span>
                            <button
                              onClick={() => handleDeleteQuota(quota.id_kuota)}
                              className="px-2 py-1 bg-red-600 text-white rounded text-[10px] font-bold cursor-pointer hover:bg-red-700"
                            >
                              Ya
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-[10px] font-bold cursor-pointer hover:bg-gray-300"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenModal(quota)}
                              className="p-1.5 text-gray-500 hover:bg-[#10377E]/10 hover:text-[#10377E] rounded-lg transition-all cursor-pointer border border-transparent hover:border-[#10377E]/20"
                              title="Edit Alokasi Kuota"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(quota.id_kuota)}
                              className="p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all cursor-pointer"
                              title="Hapus Alokasi Kuota"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* History Audit Logs Section */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5" id="quota-history-audit-panel">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
          <h4 className="text-xs font-extrabold uppercase text-gray-400 tracking-wider flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-[#10377E]" />
            Riwayat Perubahan Distribusi Kuota (Audit Log)
          </h4>
          <button 
            onClick={fetchHistory} 
            disabled={historyLoading}
            className="p-1 rounded hover:bg-slate-100 text-gray-500 hover:text-gray-900 cursor-pointer disabled:opacity-50"
            title="Muat Ulang Riwayat"
          >
            <RefreshCw className={`h-4 w-4 ${historyLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {historyLoading ? (
          <div className="py-6 text-center text-gray-400">
            <Loader2 className="h-5 w-5 animate-spin mx-auto text-slate-400" />
          </div>
        ) : historyLogs.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-4">Belum ada riwayat aktivitas perubahan kuota tercatat di database.</p>
        ) : (
          <div className="relative border-l border-gray-200 pl-4 ml-2.5 py-2 space-y-4 max-h-[300px] overflow-y-auto pr-2">
            {historyLogs.map(log => {
              return (
                <div key={log.id_log} className="relative text-xs">
                  {/* Circle pin */}
                  <span className="absolute -left-[21.5px] top-1 h-3 w-3 rounded-full bg-[#10377E]/10 border border-[#10377E] flex items-center justify-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10377E]"></span>
                  </span>
                  <div>
                    <span className="text-[10px] font-mono text-gray-400">
                      {new Date(log.tanggal_waktu).toLocaleString('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'})}
                    </span>
                    <p className="font-semibold text-gray-800 mt-0.5 leading-relaxed">
                      {log.detail_perubahan}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-500 font-semibold">
                      <span>Oleh: {log.tipe_pelaku} (ID #{log.id_pelaku})</span>
                      <span>•</span>
                      <span className="bg-slate-100 px-1.5 py-0.2 rounded text-[9px] font-mono uppercase tracking-wider">{log.jenis_aktivitas}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DISTRIBUTE / EDIT QUOTA DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="quota-modal-overlay">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-150 overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-base">
                <Bookmark className="h-5 w-5 text-[#10377E]" />
                <span>{editingQuota ? 'Edit Alokasi Kuota Sekolah' : 'Distribusikan Kuota Baru'}</span>
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveQuota} className="p-6 space-y-4 text-xs sm:text-sm">
              
              {/* Program Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Pilih Program Beasiswa <span className="text-red-500">*</span></label>
                {editingQuota ? (
                  <div className="p-2.5 bg-slate-50 border border-gray-200 rounded-lg font-bold text-gray-700 text-xs">
                    {editingQuota.nama_program}
                  </div>
                ) : (
                  <select
                    value={formFields.id_program}
                    onChange={(e) => setFormFields({ ...formFields, id_program: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                    required
                  >
                    <option value="">-- Pilih Program Beasiswa --</option>
                    {programs.map(p => (
                      <option key={p.id_program} value={p.id_program}>
                        {p.nama_program} (Total Kuota: {p.kuota})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* School Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Pilih Sekolah Mitra <span className="text-red-500">*</span></label>
                {editingQuota ? (
                  <div className="p-2.5 bg-slate-50 border border-gray-200 rounded-lg font-bold text-gray-700 text-xs">
                    {editingQuota.nama_sekolah} ({editingQuota.kota_kabupaten})
                  </div>
                ) : (
                  <select
                    value={formFields.id_sekolah}
                    onChange={(e) => setFormFields({ ...formFields, id_sekolah: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                    required
                  >
                    <option value="">-- Pilih Sekolah Mitra --</option>
                    {schools.filter(s => s.status_kemitraan === 'Aktif').map(s => (
                      <option key={s.id_sekolah} value={s.id_sekolah}>
                        {s.nama_sekolah} ({s.kota_kabupaten})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Quota Number Input */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Alokasi Jumlah Kuota <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  min={1}
                  value={formFields.jumlah_kuota}
                  onChange={(e) => setFormFields({ ...formFields, jumlah_kuota: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                  placeholder="Contoh: 15"
                />
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                  Jumlah siswa maksimal dari sekolah mitra ini yang dapat disetujui sebagai penerima program beasiswa ini.
                </p>
              </div>

              {/* Info about remaining program-wide quota */}
              {!editingQuota && formFields.id_program && (
                (() => {
                  const selectedId = parseInt(formFields.id_program);
                  const selectedProg = programs.find(p => p.id_program === selectedId);
                  const summary = programSummaries.find(p => p.id_program === selectedId);
                  if (selectedProg && summary) {
                    return (
                      <div className="bg-slate-50 p-3 rounded-lg text-[11px] text-gray-600 flex justify-between">
                        <span>Total Kuota Program: <strong>{selectedProg.kuota}</strong></span>
                        <span>Sisa Belum Dialokasikan: <strong className={summary.remaining < 0 ? 'text-red-600' : 'text-green-600'}>{summary.remaining}</strong></span>
                      </div>
                    );
                  }
                  return null;
                })()
              )}

              {/* Action buttons */}
              <div className="flex justify-end gap-2 border-t border-gray-200/80 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs sm:text-sm font-bold hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-[#10377E]/90 active:scale-95 transition-all shadow-md shadow-[#10377E]/10 cursor-pointer"
                >
                  {editingQuota ? 'Simpan Perubahan' : 'Distribusikan Kuota'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
