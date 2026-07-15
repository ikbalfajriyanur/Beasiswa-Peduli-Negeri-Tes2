import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  Calendar, 
  School, 
  BookOpen, 
  FileText, 
  Download, 
  ChevronRight, 
  Plus, 
  Info,
  Clock,
  User,
  Check,
  X,
  History,
  CornerDownRight,
  DatabaseZap
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface ApplicantItem {
  id_pendaftaran: number;
  nomor_pendaftaran: string;
  status_saat_ini: string;
  tanggal_daftar: string;
  tanggal_diperbarui: string;
  adalah_data_simulasi: string;
  catatan_terbaru: string | null;
  id_pendaftar: number;
  nama_lengkap: string;
  nik: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  alamat: string;
  email: string;
  nomor_telepon: string;
  id_program: number;
  nama_program: string;
  kategori_program: string;
  id_sekolah: number | null;
  nama_sekolah: string | null;
}

interface DocumentItem {
  id_dokumen: number;
  id_pendaftaran: number;
  jenis_dokumen: string;
  nama_berkas: string;
  tautan_berkas: string;
  status_verifikasi: 'Belum Diperiksa' | 'Sesuai' | 'Tidak Sesuai';
  tanggal_unggah: string;
}

interface HistoryItem {
  id_riwayat: number;
  id_pendaftaran: number;
  status_sebelumnya: string | null;
  status_baru: string;
  diubah_oleh_tipe: 'Admin Pusat' | 'Admin Mitra Sekolah' | 'Sistem';
  diubah_oleh_id: number | null;
  catatan: string | null;
  tanggal_perubahan: string;
}

interface ProgramDropdownItem {
  id_program: number;
  nama_program: string;
}

interface SchoolDropdownItem {
  id_sekolah: number;
  nama_sekolah: string;
}

export default function ManajemenPendaftar() {
  const [applicants, setApplicants] = useState<ApplicantItem[]>([]);
  const [programs, setPrograms] = useState<ProgramDropdownItem[]>([]);
  const [schools, setSchools] = useState<SchoolDropdownItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [filterProgram, setFilterProgram] = useState('Semua');
  const [filterSchool, setFilterSchool] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterPeriod, setFilterPeriod] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Selection & Bulk Action
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkCatatan, setBulkCatatan] = useState('');
  const [bulkUpdating, setBulkUpdating] = useState(false);

  // Detail Modal State
  const [selectedApplicantId, setSelectedApplicantId] = useState<number | null>(null);
  const [detailData, setDetailData] = useState<{
    applicant: ApplicantItem;
    documents: DocumentItem[];
    history: HistoryItem[];
  } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [decisionStatus, setDecisionStatus] = useState('');
  const [decisionCatatan, setDecisionCatatan] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);
  const [verifyingDocId, setVerifyingDocId] = useState<number | null>(null);

  // Seeder trigger state
  const [seeding, setSeeding] = useState(false);

  // Fetch programs & schools dropdown data
  const fetchDropdownData = async () => {
    try {
      const token = backOfficeAuth.getToken();
      
      // Fetch programs
      const pRes = await fetch('/api/backoffice/programs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (pRes.ok) {
        const pData = await pRes.json();
        setPrograms(pData.programs || []);
      }

      // Fetch schools
      const sRes = await fetch('/api/backoffice/sekolah', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (sRes.ok) {
        const sData = await sRes.json();
        setSchools(sData.sekolah || []);
      }
    } catch (err) {
      console.error('Error fetching dropdown helper lists:', err);
    }
  };

  // Fetch list of applicants with all active filters
  const fetchApplicants = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const params = new URLSearchParams();
      if (filterProgram !== 'Semua') params.append('program', filterProgram);
      if (filterSchool !== 'Semua') params.append('school', filterSchool);
      if (filterStatus !== 'Semua') params.append('status', filterStatus);
      if (filterPeriod !== 'Semua') params.append('period', filterPeriod);
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/backoffice/applicants?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Gagal mengambil data pendaftar');
      }

      setApplicants(resData.applicants || []);
      setSelectedIds([]); // Clear selection after refresh
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  useEffect(() => {
    fetchApplicants();
  }, [filterProgram, filterSchool, filterStatus, filterPeriod, searchQuery]);

  // Fetch single applicant detail
  const viewApplicantDetail = async (id: number) => {
    setLoadingDetail(true);
    setSelectedApplicantId(id);
    setDetailData(null);
    setDecisionStatus('');
    setDecisionCatatan('');
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch(`/api/backoffice/applicants/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memuat rincian');
      }
      setDetailData({
        applicant: data.applicant,
        documents: data.documents || [],
        history: data.history || []
      });
      setDecisionStatus(data.applicant.status_saat_ini);
    } catch (err: any) {
      alert(err.message);
      setSelectedApplicantId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Seed data trigger
  const runSeeder = async () => {
    if (!window.confirm('Ingin melakukan seed data pendaftar simulasi untuk mempermudah pengujian?')) return;
    setSeeding(true);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/applicants/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Gagal menjalankan seeder');
      alert(`Berhasil melakukan seed data! ${resData.seededCount} pendaftaran simulasi baru ditambahkan beserta dokumen digital.`);
      fetchApplicants();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSeeding(false);
    }
  };

  // Verify single document status
  const handleVerifyDocument = async (id_dokumen: number, status_verifikasi: 'Sesuai' | 'Tidak Sesuai') => {
    setVerifyingDocId(id_dokumen);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/applicants/verify-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id_dokumen, status_verifikasi })
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Gagal mengubah status berkas');

      // Update local state in modal
      if (detailData) {
        setDetailData({
          ...detailData,
          documents: detailData.documents.map(d => 
            d.id_dokumen === id_dokumen ? { ...d, status_verifikasi } : d
          )
        });
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setVerifyingDocId(null);
    }
  };

  // Save final decision/status for a single applicant (Verifikasi Tahap 2)
  const submitFinalDecision = async () => {
    if (!selectedApplicantId || !decisionStatus) return;
    setSubmittingDecision(true);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/applicants/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ids: [selectedApplicantId],
          status_baru: decisionStatus,
          catatan: decisionCatatan
        })
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Gagal menyimpan keputusan verifikasi');

      alert(`Keputusan berhasil disimpan! Status pendaftar diubah menjadi "${decisionStatus}" dan riwayat dicatat.`);
      
      // Refresh list & modal details
      await fetchApplicants();
      await viewApplicantDetail(selectedApplicantId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingDecision(false);
    }
  };

  // Bulk update action
  const handleBulkUpdate = async () => {
    if (selectedIds.length === 0) return;
    if (!bulkStatus) {
      alert('Pilih status tujuan untuk aksi massal!');
      return;
    }
    if (!window.confirm(`Ubah status ${selectedIds.length} pendaftar sekaligus menjadi "${bulkStatus}"?`)) return;

    setBulkUpdating(true);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/applicants/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ids: selectedIds,
          status_baru: bulkStatus,
          catatan: bulkCatatan || `Pembaruan status massal untuk ${selectedIds.length} pendaftar.`
        })
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Gagal melakukan pembaruan massal');

      alert(`Berhasil memperbarui ${resData.updatedCount} pendaftar secara massal!`);
      setBulkStatus('');
      setBulkCatatan('');
      setSelectedIds([]);
      fetchApplicants();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setBulkUpdating(false);
    }
  };

  // Checkbox handlers
  const toggleSelectAll = () => {
    if (selectedIds.length === applicants.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(applicants.map(a => a.id_pendaftaran));
    }
  };

  const toggleSelectOne = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Color map for status badges
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Terkirim':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">TERKIRIM</span>;
      case 'Diverifikasi Sekolah':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 animate-pulse">VERIFIKASI SEKOLAH</span>;
      case 'Ditolak Sekolah':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">DITOLAK SEKOLAH</span>;
      case 'Lolos Verifikasi':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">LOLOS VERIFIKASI</span>;
      case 'Ditolak Pusat':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200">DITOLAK PUSAT</span>;
      case 'Penerima Beasiswa':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">PENERIMA BEASISWA</span>;
      case 'Tidak Lolos':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-300">TIDAK LOLOS</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-700 border border-gray-200">{status}</span>;
    }
  };

  // Color map for document verification status
  const getDocStatusBadge = (status: string) => {
    switch (status) {
      case 'Sesuai':
        return <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded">Sesuai</span>;
      case 'Tidak Sesuai':
        return <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">Tidak Sesuai</span>;
      case 'Belum Diperiksa':
      default:
        return <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">Belum Diperiksa</span>;
    }
  };

  return (
    <div className="space-y-6" id="manajemen-pendaftar-section">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-[#10377E]" />
            Manajemen Pendaftar &amp; Verifikasi Akhir
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Pantau seluruh data usulan dari sekolah, validasi keabsahan dokumen digital, dan tetapkan status keputusan penerima beasiswa akhir.
          </p>
        </div>
        
        {/* Seeder shortcut */}
        <div>
          <button
            onClick={runSeeder}
            disabled={seeding}
            className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-sm transition-all disabled:opacity-50"
          >
            {seeding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Seeding...
              </>
            ) : (
              <>
                <DatabaseZap className="h-4 w-4" /> Seed Data Pengujian
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">
            {applicants.length}
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Total Pendaftar</p>
            <p className="text-sm font-bold text-gray-800">Tampil Terfilter</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center font-bold animate-pulse">
            {applicants.filter(a => a.status_saat_ini === 'Diverifikasi Sekolah').length}
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Usulan Sekolah</p>
            <p className="text-sm font-bold text-purple-700">Verifikasi Tahap 2</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
            {applicants.filter(a => a.status_saat_ini === 'Lolos Verifikasi').length}
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Lolos Seleksi</p>
            <p className="text-sm font-bold text-indigo-700">Tinggal SK Penetapan</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center font-bold">
            {applicants.filter(a => a.status_saat_ini === 'Penerima Beasiswa').length}
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Penerima Beasiswa</p>
            <p className="text-sm font-bold text-emerald-700">Kuota Terpotong</p>
          </div>
        </div>
      </div>

      {/* Filter and Table Panel */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="applicants-list-container">
        
        {/* Filters Header Section */}
        <div className="p-5 border-b border-gray-150 bg-slate-50/50 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            
            {/* Search input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pendaftar berdasarkan nama, NIK, nomor pendaftaran..."
                className="w-full text-xs pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
              />
            </div>

            {/* Filter controls triggers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              
              {/* Program filter */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400">Program</label>
                <select
                  value={filterProgram}
                  onChange={(e) => setFilterProgram(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 px-2 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/10"
                >
                  <option value="Semua">Semua Program</option>
                  {programs.map(p => (
                    <option key={p.id_program} value={p.id_program.toString()}>{p.nama_program}</option>
                  ))}
                </select>
              </div>

              {/* School filter */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400">Asal Mitra</label>
                <select
                  value={filterSchool}
                  onChange={(e) => setFilterSchool(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 px-2 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/10"
                >
                  <option value="Semua">Semua Mitra</option>
                  <option value="TanpaMitra">Non-Mitra (Pusat / Mandiri)</option>
                  {schools.map(s => (
                    <option key={s.id_sekolah} value={s.id_sekolah.toString()}>{s.nama_sekolah}</option>
                  ))}
                </select>
              </div>

              {/* Status filter */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 px-2 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/10"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Terkirim">Terkirim</option>
                  <option value="Diverifikasi Sekolah">Usulan Sekolah</option>
                  <option value="Ditolak Sekolah">Ditolak Sekolah</option>
                  <option value="Lolos Verifikasi">Lolos Verifikasi</option>
                  <option value="Ditolak Pusat">Ditolak Pusat</option>
                  <option value="Penerima Beasiswa">Penerima Beasiswa</option>
                  <option value="Tidak Lolos">Tidak Lolos</option>
                </select>
              </div>

              {/* Period filter */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400">Tahun Periode</label>
                <select
                  value={filterPeriod}
                  onChange={(e) => setFilterPeriod(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 px-2 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/10"
                >
                  <option value="Semua">Semua</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                </select>
              </div>

            </div>
          </div>

          {/* Bulk Update Controls (Visible only when items are checked) */}
          {selectedIds.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fadeIn">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-xs">
                  {selectedIds.length}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-900">Aksi Massal Terpilih</h4>
                  <p className="text-[10px] text-amber-700">Terapkan perubahan keputusan status pada seluruh pendaftar yang ditandai sekaligus.</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                {/* Status Selection */}
                <select
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value)}
                  className="text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="">-- Pilih Status Tujuan --</option>
                  <option value="Lolos Verifikasi">Lolos Verifikasi</option>
                  <option value="Ditolak Pusat">Ditolak Pusat</option>
                  <option value="Penerima Beasiswa">Penerima Beasiswa (SK Penerima)</option>
                  <option value="Tidak Lolos">Tidak Lolos</option>
                </select>

                {/* Catatan Massal */}
                <input
                  type="text"
                  placeholder="Catatan verifikasi massal..."
                  value={bulkCatatan}
                  onChange={(e) => setBulkCatatan(e.target.value)}
                  className="text-xs bg-white border border-amber-300 rounded-lg px-3 py-2 flex-1 md:w-60 focus:outline-none"
                />

                <button
                  onClick={handleBulkUpdate}
                  disabled={bulkUpdating}
                  className="bg-[#10377E] hover:bg-[#1a4a9c] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {bulkUpdating ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" /> Memproses...
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" /> Jalankan Aksi
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Table List View */}
        {loading ? (
          <div className="p-16 text-center text-gray-500">
            <Loader2 className="h-10 w-10 animate-spin text-[#10377E] mx-auto mb-3" />
            <p className="text-sm font-semibold">Memuat daftar pendaftar...</p>
          </div>
        ) : applicants.length === 0 ? (
          <div className="p-16 text-center text-gray-400">
            <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-base font-bold text-gray-500">Pendaftar Tidak Ditemukan</p>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Tidak ada data pendaftaran yang sesuai dengan filter saat ini. Jalankan seed data jika belum ada pendaftar di database.
            </p>
            <button
              onClick={runSeeder}
              disabled={seeding}
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-gray-700 border border-gray-300 rounded-lg"
            >
              <DatabaseZap className="h-3.5 w-3.5 text-amber-500" /> Jalankan Seed Data Instan
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/30 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-black tracking-wider">
                  <th className="py-4 px-5 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === applicants.length && applicants.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-[#10377E] focus:ring-[#10377E]/20"
                    />
                  </th>
                  <th className="py-4 px-5">No. Pendaftaran</th>
                  <th className="py-4 px-5">Nama Pendaftar</th>
                  <th className="py-4 px-5">Program Beasiswa</th>
                  <th className="py-4 px-5">Asal Sekolah</th>
                  <th className="py-4 px-5">Status Saat Ini</th>
                  <th className="py-4 px-5 text-right">Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                {applicants.map((app) => {
                  const isChecked = selectedIds.includes(app.id_pendaftaran);
                  return (
                    <tr 
                      key={app.id_pendaftaran} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        isChecked ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      {/* Checkbox column */}
                      <td className="py-4 px-5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(app.id_pendaftaran)}
                          className="rounded border-gray-300 text-[#10377E] focus:ring-[#10377E]/20"
                        />
                      </td>

                      {/* Reg No */}
                      <td className="py-4 px-5 font-mono text-[11px] font-bold text-gray-500">
                        {app.nomor_pendaftaran}
                        {app.adalah_data_simulasi === 'Ya' && (
                          <span className="block mt-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded px-1 w-max">SIMULASI</span>
                        )}
                      </td>

                      {/* Name & NIK */}
                      <td className="py-4 px-5">
                        <span className="font-bold text-gray-900 block text-sm leading-snug">
                          {app.nama_lengkap}
                        </span>
                        <span className="text-[10px] text-gray-400">NIK: {app.nik}</span>
                      </td>

                      {/* Program */}
                      <td className="py-4 px-5">
                        <span className="font-semibold block text-gray-800">
                          {app.nama_program}
                        </span>
                        <span className="text-[10px] text-gray-400 uppercase font-medium bg-[#10377E]/5 text-[#10377E] px-1 py-0.2 rounded">{app.kategori_program}</span>
                      </td>

                      {/* School Mitra */}
                      <td className="py-4 px-5">
                        {app.id_sekolah ? (
                          <div className="flex items-center gap-1.5 text-gray-800">
                            <School className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <span className="font-semibold leading-tight">{app.nama_sekolah}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 font-medium italic">Non-Mitra (Pendaftaran Umum)</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5">
                        {getStatusBadge(app.status_saat_ini)}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => viewApplicantDetail(app.id_pendaftaran)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#10377E]/10 hover:bg-[#10377E]/20 text-[#10377E] font-bold rounded-lg transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" /> Detail &amp; Verifikasi
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail & Verification Side Modal / Backdrop */}
      {selectedApplicantId && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end items-stretch backdrop-blur-xs animate-fadeIn">
          
          {/* Modal Backdrop click closer */}
          <div 
            className="flex-1" 
            onClick={() => {
              if (!submittingDecision) setSelectedApplicantId(null);
            }} 
          />

          {/* Modal Content Drawer (Large Right Panel) */}
          <div className="w-full max-w-4xl bg-white shadow-2xl flex flex-col h-full animate-slideLeft">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-200 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center text-amber-400">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-base leading-tight">Rincian &amp; Verifikasi Akhir</h3>
                  <p className="text-[11px] text-slate-300 mt-0.5">Berkas Pendaftaran: #{selectedApplicantId}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedApplicantId(null)}
                className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                <Loader2 className="h-10 w-10 animate-spin text-[#10377E] mb-2" />
                <p className="text-xs font-semibold">Mengambil seluruh dokumen &amp; riwayat status...</p>
              </div>
            ) : !detailData ? (
              <div className="p-8 text-center text-red-500">Gagal memuat rincian pendaftar.</div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. TOP HIGHLIGHT & WARNING FOR UN-VERIFIED SCHOOLS */}
                {detailData.applicant.id_sekolah && detailData.applicant.status_saat_ini !== 'Diverifikasi Sekolah' && (
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-amber-900 uppercase">Perhatian Alur Verifikasi</h4>
                      <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                        Pendaftar ini berasal dari sekolah mitra ({detailData.applicant.nama_sekolah}) tetapi belum berstatus <strong className="text-amber-950">"Diverifikasi Sekolah"</strong>. Admin Pusat direkomendasikan menunggu verifikasi internal sekolah demi objektivitas.
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. PERSONAL DATA & REGISTRATION INFO */}
                <div className="bg-slate-50 rounded-2xl border border-gray-200 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider">A. Data Pribadi Pendaftar</h4>
                    <span className="text-[11px] font-mono font-bold text-gray-500 bg-gray-200/60 px-2 py-0.5 rounded">
                      {detailData.applicant.nomor_pendaftaran}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                    <div>
                      <p className="text-gray-400 font-medium">Nama Lengkap</p>
                      <p className="font-bold text-gray-900 text-sm mt-0.5">{detailData.applicant.nama_lengkap}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Nomor Induk Kependudukan (NIK)</p>
                      <p className="font-bold text-gray-900 mt-0.5 font-mono">{detailData.applicant.nik}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Tempat, Tanggal Lahir</p>
                      <p className="font-bold text-gray-900 mt-0.5">
                        {new Date(detailData.applicant.tanggal_lahir).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Jenis Kelamin</p>
                      <p className="font-bold text-gray-900 mt-0.5">{detailData.applicant.jenis_kelamin}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-gray-400 font-medium">Alamat Lengkap</p>
                      <p className="font-bold text-gray-900 mt-0.5 leading-relaxed">{detailData.applicant.alamat}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Alamat Email</p>
                      <p className="font-bold text-gray-900 mt-0.5">{detailData.applicant.email}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">No. Telepon / WhatsApp</p>
                      <p className="font-bold text-gray-900 mt-0.5">{detailData.applicant.nomor_telepon}</p>
                    </div>
                  </div>
                </div>

                {/* 3. DOCUMENT VERIFICATION PANEL */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider">B. Verifikasi Berkas Persyaratan</h4>
                    <span className="text-[10px] text-gray-500">Periksa kecocokan data digital pendaftar</span>
                  </div>

                  <div className="space-y-3">
                    {detailData.documents.map((doc) => (
                      <div 
                        key={doc.id_dokumen}
                        className="p-3.5 rounded-xl border border-gray-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="h-9 w-9 rounded-lg bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-900">{doc.jenis_dokumen}</p>
                            <p className="text-[10px] text-gray-400 font-mono mt-0.5">{doc.nama_berkas}</p>
                            <a 
                              href={doc.tautan_berkas} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="inline-flex items-center gap-1 text-[10px] text-[#10377E] hover:underline font-black mt-1"
                            >
                              <Download className="h-3 w-3" /> Unduh / Buka Dokumen
                            </a>
                          </div>
                        </div>

                        {/* Document verification actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {getDocStatusBadge(doc.status_verifikasi)}
                          
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
                            <button
                              onClick={() => handleVerifyDocument(doc.id_dokumen, 'Sesuai')}
                              disabled={verifyingDocId === doc.id_dokumen}
                              className="p-1.5 hover:bg-green-50 text-green-600 hover:text-green-700 border-r border-gray-200 transition-colors"
                              title="Tandai Sesuai"
                            >
                              <Check className="h-4.5 w-4.5" />
                            </button>
                            <button
                              onClick={() => handleVerifyDocument(doc.id_dokumen, 'Tidak Sesuai')}
                              disabled={verifyingDocId === doc.id_dokumen}
                              className="p-1.5 hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors"
                              title="Tandai Tidak Sesuai"
                            >
                              <X className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. FINAL STATE SETTINGS / DECISION FORM */}
                <div className="bg-white rounded-2xl border-2 border-slate-900 p-5 space-y-4">
                  <div className="border-b border-gray-150 pb-3">
                    <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">C. Keputusan Verifikasi &amp; Status Akhir</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">Sebagai Admin Pusat, tetapkan keputusan seleksi akhir untuk usulan ini.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 block">Status Tujuan</label>
                      <select
                        value={decisionStatus}
                        onChange={(e) => setDecisionStatus(e.target.value)}
                        className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-[#10377E]/20"
                      >
                        <option value="Terkirim">Terkirim</option>
                        <option value="Diverifikasi Sekolah">Usulan Sekolah (Diverifikasi Sekolah)</option>
                        <option value="Lolos Verifikasi">Lolos Verifikasi (Verifikasi Pusat Lolos)</option>
                        <option value="Ditolak Pusat">Ditolak Pusat</option>
                        <option value="Penerima Beasiswa">Penerima Beasiswa (SK Penetapan Aktif - Kuota Terpotong)</option>
                        <option value="Tidak Lolos">Tidak Lolos (SK Pengumuman Gagal)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 block">Catatan Keputusan / Alasan</label>
                      <input
                        type="text"
                        placeholder="Masukkan catatan pendukung kelulusan atau penolakan..."
                        value={decisionCatatan}
                        onChange={(e) => setDecisionCatatan(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2"
                      />
                    </div>
                  </div>

                  {decisionStatus === 'Penerima Beasiswa' && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-start gap-2.5">
                      <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-emerald-800 leading-normal">
                        <strong>Info Alokasi Kuota:</strong> Mengubah status menjadi <strong>"Penerima Beasiswa"</strong> akan otomatis meningkatkan angka <strong>kuota_terpakai</strong> di tabel kuota sekolah mitra terkait secara instan.
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={submitFinalDecision}
                      disabled={submittingDecision}
                      className="bg-slate-900 hover:bg-slate-850 text-white text-xs font-black px-5 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                    >
                      {submittingDecision ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Menyimpan...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 text-emerald-400" /> Simpan Keputusan Akhir
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 5. AUDIT TRAIL LOGS TIMELINE */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
                  <div className="flex items-center gap-1.5 border-b border-gray-150 pb-3">
                    <History className="h-4 w-4 text-gray-400" />
                    <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider">D. Riwayat Status Pendaftaran (Audit Trail)</h4>
                  </div>

                  {detailData.history.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">Belum ada riwayat perubahan status.</p>
                  ) : (
                    <div className="relative pl-6 space-y-5 border-l-2 border-slate-100">
                      {detailData.history.map((hist) => (
                        <div key={hist.id_riwayat} className="relative text-xs">
                          
                          {/* Dot Indicator */}
                          <span className="absolute -left-[31px] top-0.5 h-4.5 w-4.5 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-[10px] text-white"></span>

                          <div className="bg-slate-50 p-3 rounded-xl border border-gray-200/60 space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                              <span>{new Date(hist.tanggal_perubahan).toLocaleString('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'})}</span>
                              <span className="bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-bold">{hist.diubah_oleh_tipe} (ID: {hist.diubah_oleh_id || '-'})</span>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap pt-1">
                              {hist.status_sebelumnya ? (
                                <>
                                  <span className="text-gray-400 line-through">{hist.status_sebelumnya}</span>
                                  <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                                </>
                              ) : (
                                <span className="text-gray-400 italic">Pendaftaran Baru</span>
                              )}
                              <span className="font-extrabold text-[#10377E] bg-[#10377E]/5 px-2 py-0.5 rounded border border-[#10377E]/10">{hist.status_baru}</span>
                            </div>

                            {hist.catatan && (
                              <div className="text-[11px] text-gray-500 bg-white p-2 rounded border border-gray-100 mt-1 flex items-start gap-1">
                                <CornerDownRight className="h-3.5 w-3.5 text-gray-400 shrink-0 mt-0.5" />
                                <span>{hist.catatan}</span>
                              </div>
                            )}
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => setSelectedApplicantId(null)}
                disabled={submittingDecision}
                className="text-xs text-gray-500 hover:text-gray-700 font-bold px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
              >
                Tutup Jendela
              </button>
              
              <div className="text-[10px] text-gray-400 font-semibold">
                Sistem Otomasi Beasiswa Peduli Negeri
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
