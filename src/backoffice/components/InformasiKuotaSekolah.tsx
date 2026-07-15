import { useState, useEffect } from 'react';
import { 
  School, 
  TrendingUp, 
  AlertTriangle, 
  Loader2, 
  Activity, 
  Search,
  CheckCircle,
  Calendar,
  Info
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface SchoolQuotaItem {
  id_kuota: number;
  id_program: number;
  id_sekolah: number;
  jumlah_kuota: number;
  kuota_terpakai: number;
  tanggal_diperbarui: string;
  nama_program: string;
  kategori_program: string;
  total_kuota_program: number;
}

export default function InformasiKuotaSekolah() {
  const [quotas, setQuotas] = useState<SchoolQuotaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchSchoolQuotas = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/school-quota', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Gagal memuat kuota sekolah');
      }

      setQuotas(resData.quotas || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchoolQuotas();
  }, []);

  const filteredQuotas = quotas.filter(q => 
    q.nama_program.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.kategori_program.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats calculation
  const totalAllocated = quotas.reduce((sum, q) => sum + q.jumlah_kuota, 0);
  const totalUsed = quotas.reduce((sum, q) => sum + q.kuota_terpakai, 0);
  const remaining = totalAllocated - totalUsed;
  const criticalCount = quotas.filter(q => {
    if (q.jumlah_kuota === 0) return false;
    return (q.kuota_terpakai / q.jumlah_kuota) >= 0.90;
  }).length;

  return (
    <div className="space-y-6" id="informasi-kuota-sekolah-mitra">
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-red-900">Kesalahan mengambil data</h4>
            <p className="text-xs text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="school-quota-widgets">
        
        {/* Total Kuota dialokasikan */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-[#10377E]/5 border border-[#10377E]/10 flex items-center justify-center text-[#10377E] shrink-0">
            <School className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Kuota Dialokasikan</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{totalAllocated} Slot</h3>
          </div>
        </div>

        {/* Kuota Terpakai */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Kuota Terpakai</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{totalUsed} Terpakai</h3>
          </div>
        </div>

        {/* Sisa Kuota */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Sisa Sediaan Kuota</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{remaining} Slot</h3>
          </div>
        </div>

        {/* Peringatan Kritis */}
        <div className={`p-5 rounded-2xl border shadow-sm flex items-center gap-4 ${
          criticalCount > 0 
            ? 'bg-amber-50 border-amber-200 text-amber-950' 
            : 'bg-white border-gray-200 text-gray-900'
        }`}>
          <div className={`h-12 w-12 rounded-xl border flex items-center justify-center shrink-0 ${
            criticalCount > 0 
              ? 'bg-amber-100 border-amber-200 text-amber-700 animate-pulse' 
              : 'bg-gray-50 border-gray-100 text-gray-500'
          }`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Kritis (&gt;=90%)</p>
            <h3 className="text-lg sm:text-2xl font-black mt-0.5">{criticalCount} Program</h3>
          </div>
        </div>

      </div>

      {/* Main Quota List Panel */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="school-quotas-panel">
        
        {/* Search header */}
        <div className="p-5 border-b border-gray-100 bg-white">
          <div className="relative max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari program beasiswa..."
              className="w-full text-xs sm:text-sm pl-9.5 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] focus:bg-white transition-all"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center text-gray-500">
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#10377E] mb-3" />
            <p className="text-sm font-semibold">Memuat kuota dialokasikan untuk sekolah Anda...</p>
          </div>
        ) : filteredQuotas.length === 0 ? (
          <div className="p-16 text-center text-gray-400">
            <School className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-base font-bold text-gray-500">Belum Ada Kuota Dialokasikan</p>
            <p className="text-xs text-gray-400 mt-1">Sekolah Anda belum mendapatkan alokasi kuota untuk program beasiswa apapun.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-5">Program Beasiswa</th>
                  <th className="py-4 px-5">Kategori</th>
                  <th className="py-4 px-5">Alokasi Kuota</th>
                  <th className="py-4 px-5">Kuota Terpakai</th>
                  <th className="py-4 px-5">Sisa Kuota</th>
                  <th className="py-4 px-5">Peringatan & Progress</th>
                  <th className="py-4 px-5">Terakhir Diperbarui</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                {filteredQuotas.map((quota) => {
                  const percentUsed = quota.jumlah_kuota > 0 
                    ? Math.round((quota.kuota_terpakai / quota.jumlah_kuota) * 100) 
                    : 0;
                  const isCritical = percentUsed >= 90;
                  const isFull = percentUsed >= 100;
                  const left = quota.jumlah_kuota - quota.kuota_terpakai;

                  return (
                    <tr key={quota.id_kuota} className="hover:bg-slate-50/40 transition-colors">
                      {/* Program Name */}
                      <td className="py-4 px-5">
                        <span className="font-bold text-gray-900 block leading-snug">
                          {quota.nama_program}
                        </span>
                        <span className="text-[10px] text-gray-400 mt-0.5">ID Program: #{quota.id_program}</span>
                      </td>

                      {/* Program Category */}
                      <td className="py-4 px-5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#10377E]/10 text-[#10377E] uppercase">
                          {quota.kategori_program}
                        </span>
                      </td>

                      {/* Allocated Quota */}
                      <td className="py-4 px-5 font-black text-gray-900 text-sm">
                        {quota.jumlah_kuota}
                      </td>

                      {/* Used Quota */}
                      <td className="py-4 px-5 font-bold text-green-600 text-sm">
                        {quota.kuota_terpakai}
                      </td>

                      {/* Remaining Quota */}
                      <td className="py-4 px-5 font-bold text-sm text-gray-800">
                        {left}
                      </td>

                      {/* Status indicator & warning */}
                      <td className="py-4 px-5 min-w-[180px]">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className={`${isCritical ? 'text-red-600' : 'text-gray-500'}`}>
                              {percentUsed}% Terpakai
                            </span>
                            {isFull ? (
                              <span className="text-red-600 bg-red-50 px-1.5 py-0.2 rounded font-extrabold uppercase text-[9px] tracking-wide border border-red-200">PENUH</span>
                            ) : isCritical ? (
                              <span className="text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded font-extrabold uppercase text-[9px] tracking-wide border border-amber-200 animate-pulse">HAMPIR HABIS</span>
                            ) : (
                              <span className="text-green-600 font-semibold">Tersedia</span>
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

                      {/* Last updated */}
                      <td className="py-4 px-5">
                        <span className="text-[11px] text-gray-700 font-semibold">
                          {new Date(quota.tanggal_diperbarui).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Helpful Info Alert */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-xl flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-blue-900 uppercase">Informasi Kuota Sekolah</h4>
          <p className="text-xs text-blue-700 mt-1 leading-relaxed">
            Distribusi kuota dialokasikan langsung oleh Admin Pusat Beasiswa Peduli Negeri. Jika sekolah Anda membutuhkan kuota tambahan untuk menyalurkan beasiswa lebih banyak, silakan hubungi tim sekretariat pusat melalui email kontak kemitraan.
          </p>
        </div>
      </div>

    </div>
  );
}
