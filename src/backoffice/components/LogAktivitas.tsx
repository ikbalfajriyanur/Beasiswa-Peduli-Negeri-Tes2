import { useState, useEffect } from 'react';
import { 
  Search, 
  Calendar, 
  Loader2, 
  AlertCircle, 
  X,
  FileText,
  Clock,
  ListFilter,
  RefreshCw,
  ClipboardList,
  User,
  ShieldAlert,
  SlidersHorizontal,
  Download,
  Info
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface LogItem {
  id_log: number;
  tipe_pelaku: string;
  id_pelaku: number;
  nama_pelaku: string;
  sekolah_pelaku: string;
  jenis_aktivitas: string;
  entitas_terkait: string;
  id_entitas_terkait: number | null;
  detail_perubahan: string;
  tanggal_waktu: string;
}

interface LogAktivitasProps {
  currentUser: any;
}

export default function LogAktivitas({ currentUser }: LogAktivitasProps) {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filtering & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [actorFilter, setActorFilter] = useState('Semua');
  const [activityTypeFilter, setActivityTypeFilter] = useState('Semua');
  const [dateRangeFilter, setDateRangeFilter] = useState('Semua'); // 'Semua' | 'Hari Ini' | '7 Hari' | '30 Hari'
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Gagal memuat log aktivitas');
      }

      setLogs(resData.logs || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Collect unique activity types dynamically for the filter dropdown
  const uniqueActivityTypes = Array.from(new Set(logs.map(log => log.jenis_aktivitas))).sort();

  // Filter logs logic
  const filteredLogs = logs.filter(log => {
    // 1. Search Query Match
    const matchesSearch = 
      log.detail_perubahan?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.nama_pelaku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.jenis_aktivitas?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.id_entitas_terkait && log.id_entitas_terkait.toString().includes(searchQuery));

    // 2. Actor Filter Match
    const matchesActor = 
      actorFilter === 'Semua' || 
      log.tipe_pelaku === actorFilter;

    // 3. Activity Type Filter Match
    const matchesActivityType = 
      activityTypeFilter === 'Semua' || 
      log.jenis_aktivitas === activityTypeFilter;

    // 4. Date Range Filter Match
    let matchesDate = true;
    if (dateRangeFilter !== 'Semua') {
      const logDate = new Date(log.tanggal_waktu);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (dateRangeFilter === 'Hari Ini') {
        const compareDate = new Date(log.tanggal_waktu);
        compareDate.setHours(0, 0, 0, 0);
        matchesDate = compareDate.getTime() === today.getTime();
      } else if (dateRangeFilter === '7 Hari') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        matchesDate = logDate >= sevenDaysAgo;
      } else if (dateRangeFilter === '30 Hari') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        matchesDate = logDate >= thirtyDaysAgo;
      }
    }

    return matchesSearch && matchesActor && matchesActivityType && matchesDate;
  });

  // Pagination Logic
  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, actorFilter, activityTypeFilter, dateRangeFilter]);

  // Helper to style badges based on activity types
  const getActivityBadgeColor = (activity: string) => {
    const act = activity.toLowerCase();
    if (act.includes('tambah') || act.includes('seed')) {
      return 'bg-green-50 text-green-700 border border-green-200';
    }
    if (act.includes('ubah') || act.includes('update') || act.includes('verifikasi')) {
      return 'bg-blue-50 text-blue-700 border border-blue-200';
    }
    if (act.includes('hapus') || act.includes('delete')) {
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    }
    return 'bg-slate-50 text-slate-700 border border-slate-200';
  };

  const getActorBadgeColor = (role: string) => {
    if (role === 'Admin Pusat') {
      return 'bg-[#10377E]/10 text-[#10377E] border border-[#10377E]/20';
    }
    return 'bg-teal-50 text-teal-700 border border-teal-200';
  };

  const formatTimestamp = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = ['ID Log', 'Tanggal Waktu', 'Tipe Pelaku', 'Nama Pelaku', 'Sekolah Pelaku', 'Jenis Aktivitas', 'Entitas', 'ID Entitas', 'Detail Perubahan'];
    const rows = filteredLogs.map(log => [
      log.id_log,
      log.tanggal_waktu,
      log.tipe_pelaku,
      log.nama_pelaku || '-',
      log.sekolah_pelaku || '-',
      log.jenis_aktivitas,
      log.entitas_terkait,
      log.id_entitas_terkait || '-',
      log.detail_perubahan?.replace(/"/g, '""')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `log_aktivitas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-[#10377E] border border-slate-200/80 shadow-sm">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Log Aktivitas (Audit Trail)</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Riwayat lengkap pencatatan kepatuhan dan log sistem operasional
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl transition shadow-sm active:bg-gray-100 disabled:opacity-50"
            id="btn-refresh-logs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Segarkan
          </button>
          <button
            onClick={handleExportCSV}
            disabled={loading || filteredLogs.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#10377E] hover:bg-[#10377E]/95 border border-[#10377E] rounded-xl transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            id="btn-export-csv"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
          <div className="flex-1">
            <p className="font-semibold">Terjadi Kesalahan</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Panel */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-800 uppercase tracking-wider pb-1">
          <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
          Filter & Pencarian Log
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari pelaku, detail perubahan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-xl focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] outline-none transition"
              id="input-search-log"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Actor Filter (Hidden or simplified for school admin) */}
          {currentUser?.peran_sesi === 'Admin Pusat' ? (
            <div>
              <select
                value={actorFilter}
                onChange={(e) => setActorFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] outline-none transition bg-white"
                id="select-actor-filter"
              >
                <option value="Semua">Semua Tipe Pelaku</option>
                <option value="Admin Pusat">Admin Pusat</option>
                <option value="Admin Mitra Sekolah">Admin Mitra Sekolah</option>
              </select>
            </div>
          ) : (
            <div>
              <input
                type="text"
                disabled
                value={`Pelaku: ${currentUser?.nama_lengkap || 'Admin Sekolah'}`}
                className="w-full px-3 py-2 text-xs border border-gray-100 rounded-xl bg-gray-50 text-gray-500 outline-none"
              />
            </div>
          )}

          {/* Activity Type Filter */}
          <div>
            <select
              value={activityTypeFilter}
              onChange={(e) => setActivityTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] outline-none transition bg-white"
              id="select-activity-filter"
            >
              <option value="Semua">Semua Jenis Aktivitas</option>
              {uniqueActivityTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <select
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] outline-none transition bg-white"
              id="select-date-filter"
            >
              <option value="Semua">Semua Rentang Waktu</option>
              <option value="Hari Ini">Hari Ini</option>
              <option value="7 Hari">7 Hari Terakhir</option>
              <option value="30 Hari">30 Hari Terakhir</option>
            </select>
          </div>
        </div>

        {/* Info panel */}
        <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center gap-2.5 text-gray-600 text-[11px] leading-relaxed">
          <Info className="h-4 w-4 text-[#10377E] shrink-0" />
          <span>
            Menampilkan <strong>{totalItems}</strong> entri log aktivitas. Seluruh aktivitas audit disimpan secara otomatis dalam database kepatuhan dan tidak dapat dihapus oleh pengguna.
          </span>
        </div>
      </div>

      {/* Logs Table Area */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin text-[#10377E] mb-3" />
            <span className="text-xs font-semibold">Memuat log aktivitas...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 mb-1">Log Tidak Ditemukan</h4>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              Tidak ada riwayat aktivitas yang cocok dengan parameter filter pencarian Anda saat ini.
            </p>
            {(searchQuery || actorFilter !== 'Semua' || activityTypeFilter !== 'Semua' || dateRangeFilter !== 'Semua') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActorFilter('Semua');
                  setActivityTypeFilter('Semua');
                  setDateRangeFilter('Semua');
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#10377E] hover:underline"
              >
                Reset Semua Filter
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-gray-200 text-gray-700 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-mono w-[180px]">Tanggal & Waktu</th>
                  <th className="py-3.5 px-4 w-[160px]">Pelaku</th>
                  <th className="py-3.5 px-4 w-[220px]">Jenis Aktivitas</th>
                  <th className="py-3.5 px-4">Detail Perubahan</th>
                  <th className="py-3.5 px-4 w-[180px]">Entitas Terkait</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-600">
                {currentLogs.map((log) => (
                  <tr key={log.id_log} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4 font-medium text-gray-900 font-mono flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      {formatTimestamp(log.tanggal_waktu)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-gray-900">{log.nama_pelaku}</span>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getActorBadgeColor(log.tipe_pelaku)}`}>
                            {log.tipe_pelaku}
                          </span>
                          {log.sekolah_pelaku && (
                            <span className="text-[10px] text-gray-500 truncate max-w-[150px]" title={log.sekolah_pelaku}>
                              • {log.sekolah_pelaku}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-semibold leading-none ${getActivityBadgeColor(log.jenis_aktivitas)}`}>
                        {log.jenis_aktivitas}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-normal text-gray-700 leading-relaxed max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl break-words">
                      {log.detail_perubahan}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-[10px] font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 self-start uppercase tracking-wider">
                          {log.entitas_terkait}
                        </span>
                        {log.id_entitas_terkait && (
                          <span className="text-[10px] text-gray-400 font-mono mt-1">
                            ID Entitas: #{log.id_entitas_terkait}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && totalPages > 1 && (
          <div className="bg-white border-t border-gray-200 px-4 py-3.5 flex items-center justify-between sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-xs font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Sebelumnya
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-xs font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-gray-500">
                  Menampilkan <strong className="text-gray-900">{indexOfFirstItem + 1}</strong> hingga <strong className="text-gray-900">{Math.min(indexOfLastItem, totalItems)}</strong> dari <strong className="text-gray-900">{totalItems}</strong> hasil log
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-xl shadow-sm -space-x-px gap-1" aria-label="Pagination">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="relative inline-flex items-center px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition"
                  >
                    Sebelumnya
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`relative inline-flex items-center px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                        currentPage === i + 1
                          ? 'z-10 bg-[#10377E] border-[#10377E] text-white'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="relative inline-flex items-center px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition"
                  >
                    Berikutnya
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
