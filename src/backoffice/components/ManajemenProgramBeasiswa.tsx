import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Sparkles, 
  Mail, 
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
  Eye,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface ProgramItem {
  id_program: number;
  nama_program: string;
  kategori: string; // 'Pelajar' | 'Mahasiswa' | 'Beasiswa Hafidz'
  total_kuota: number;
  gambar: string | null;
  deskripsi: string | null;
  jenjang: string | null;
  durasi: string | null;
  lokasi: string | null;
  status_program: string; // 'Draf' | 'Aktif' | 'Ditutup' | 'Kuota Penuh'
  tanggal_dibuat: string;
  
  // Extended fields loaded via parsed JSON from persyaratan column
  persyaratan: string;
  dokumen_wajib: string;
  tanggal_mulai_daftar: string;
  tanggal_tutup_daftar: string;
  dibuat_oleh: number | null;
  dibuat_oleh_nama: string;
}

interface ManajemenProgramBeasiswaProps {
  currentUser: any;
}

export default function ManajemenProgramBeasiswa({ currentUser }: ManajemenProgramBeasiswaProps) {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);

  // Form Fields
  const [formFields, setFormFields] = useState({
    nama_program: '',
    deskripsi: '',
    kategori: 'Pelajar',
    persyaratan: '',
    dokumen_wajib: '',
    tanggal_mulai_daftar: '',
    tanggal_tutup_daftar: '',
    total_kuota: '',
    status_program: 'Draf',
    gambar: '',
    jenjang: '',
    durasi: '',
    lokasi: '',
  });

  // Fetch all scholarship programs
  const fetchPrograms = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      
      // We will pass the status filter to the backend if not 'Semua'
      const url = statusFilter === 'Semua' 
        ? '/api/backoffice/programs' 
        : `/api/backoffice/programs?status=${statusFilter}`;
        
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await response.json();
      
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal mengambil data program beasiswa');
      }

      setPrograms(resData.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, [statusFilter]);

  const handleOpenModal = (program: ProgramItem | null = null) => {
    setError(null);
    if (program) {
      setEditingProgram(program);
      setFormFields({
        nama_program: program.nama_program,
        deskripsi: program.deskripsi || '',
        kategori: program.kategori,
        persyaratan: program.persyaratan || '',
        dokumen_wajib: program.dokumen_wajib || '',
        tanggal_mulai_daftar: program.tanggal_mulai_daftar || '',
        tanggal_tutup_daftar: program.tanggal_tutup_daftar || '',
        total_kuota: program.total_kuota.toString(),
        status_program: program.status_program,
        gambar: program.gambar || '',
        jenjang: program.jenjang || '',
        durasi: program.durasi || '',
        lokasi: program.lokasi || '',
      });
    } else {
      setEditingProgram(null);
      setFormFields({
        nama_program: '',
        deskripsi: '',
        kategori: 'Pelajar',
        persyaratan: '',
        dokumen_wajib: '1. Kartu Tanda Penduduk (KTP) / Kartu Pelajar\n2. Kartu Keluarga (KK)\n3. Rapor Semester Terakhir / Transkrip Nilai\n4. Surat Keterangan Tidak Mampu (jika ada)\n5. Sertifikat Prestasi (jika ada)',
        tanggal_mulai_daftar: new Date().toISOString().substring(0, 10),
        tanggal_tutup_daftar: '',
        total_kuota: '50',
        status_program: 'Draf',
        gambar: '',
        jenjang: 'SMA/SMK Sederajat',
        durasi: '1 Tahun',
        lokasi: 'Nasional',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Form validations
    if (!formFields.nama_program.trim()) {
      setError('Nama program wajib diisi');
      return;
    }
    if (parseInt(formFields.total_kuota) <= 0 || isNaN(parseInt(formFields.total_kuota))) {
      setError('Total kuota harus berupa angka positif');
      return;
    }

    try {
      const token = backOfficeAuth.getToken();
      
      const payload = {
        nama_program: formFields.nama_program,
        deskripsi: formFields.deskripsi,
        kategori: formFields.kategori,
        persyaratan: formFields.persyaratan,
        dokumen_wajib: formFields.dokumen_wajib,
        tanggal_mulai_daftar: formFields.tanggal_mulai_daftar,
        tanggal_tutup_daftar: formFields.tanggal_tutup_daftar,
        total_kuota: parseInt(formFields.total_kuota),
        status_program: formFields.status_program,
        gambar: formFields.gambar || null,
        jenjang: formFields.jenjang || null,
        durasi: formFields.durasi || null,
        lokasi: formFields.lokasi || null,
      };

      const url = editingProgram 
        ? `/api/backoffice/programs/${editingProgram.id_program}` 
        : '/api/backoffice/programs';
        
      const response = await fetch(url, {
        method: editingProgram ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menyimpan data program');
      }

      setSuccessMsg(editingProgram ? 'Data program beasiswa berhasil diperbarui' : 'Program beasiswa baru berhasil dibuat');
      setIsModalOpen(false);
      fetchPrograms();

      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Quick Explicit Status Switch Actions
  const handleQuickStatusChange = async (id: number, targetStatus: string) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch(`/api/backoffice/programs/${id}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status_program: targetStatus })
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Gagal merubah status program');
      }

      setSuccessMsg(`Status program berhasil diubah secara eksplisit menjadi "${targetStatus}"`);
      fetchPrograms();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Filter clientside search query
  const filteredProgramsList = programs.filter(prog => {
    const q = searchQuery.toLowerCase();
    return (
      prog.nama_program.toLowerCase().includes(q) ||
      (prog.deskripsi && prog.deskripsi.toLowerCase().includes(q)) ||
      prog.kategori.toLowerCase().includes(q) ||
      prog.status_program.toLowerCase().includes(q)
    );
  });

  // Stats calculation
  const totalProgs = programs.length;
  const activeProgs = programs.filter(p => p.status_program === 'Aktif').length;
  const draftProgs = programs.filter(p => p.status_program === 'Draf').length;
  const closedProgs = programs.filter(p => p.status_program === 'Ditutup' || p.status_program === 'Kuota Penuh').length;

  return (
    <div className="space-y-6" id="manajemen-program-beasiswa-view">
      
      {/* Alert Error */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="program-error-alert">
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
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="program-success-alert">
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

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="programs-stat-cards">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700 shrink-0">
            <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Total Program</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{totalProgs} Program</h3>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Aktif (Open)</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{activeProgs} Aktif</h3>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Draft Internal</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{draftProgs} Draf</h3>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">Ditutup / Penuh</p>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{closedProgs} Program</h3>
          </div>
        </div>
      </div>

      {/* Info Warning Note */}
      <div className="bg-blue-50/70 border border-blue-200/80 p-4 rounded-xl text-blue-800 text-xs flex items-start gap-2.5 shadow-xs">
        <Info className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Informasi Status Program Internal</p>
          <p className="mt-0.5 text-blue-700 leading-relaxed">
            Perubahan data dan status program beasiswa di menu ini bersifat internal (Staging). Perubahan ini diuji secara aman dalam dashboard dan belum dipublikasikan secara langsung ke halaman pendaftaran publik guna memenuhi kepatuhan pengujian audit.
          </p>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="programs-management-container">
        
        {/* Search and Main Add CTA */}
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="relative max-w-md w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari program beasiswa..."
              className="w-full text-xs sm:text-sm pl-9.5 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] focus:bg-white transition-all"
              id="search-programs-input"
            />
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center gap-2 px-4.5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#10377E]/10 hover:bg-[#10377E]/90 active:scale-95 transition-all cursor-pointer"
            id="btn-tambah-program"
          >
            <Plus className="h-5 w-5" />
            Tambah Program Baru
          </button>
        </div>

        {/* Status Tab Filters */}
        <div className="px-5 py-2 border-b border-gray-100 bg-slate-50/50 flex flex-wrap items-center gap-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-2 flex items-center gap-1">
            <ListFilter className="h-3 w-3" />
            Status DB:
          </span>
          {['Semua', 'Draf', 'Aktif', 'Ditutup', 'Kuota Penuh'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-[#10377E] shadow-xs border border-gray-200'
                  : 'text-gray-500 hover:bg-slate-100'
              }`}
            >
              {status}
              {statusFilter === status && (
                <span className="ml-1.5 px-1 py-0.2 text-[9px] font-extrabold bg-[#10377E]/10 text-[#10377E] rounded-full">
                  {filteredProgramsList.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Programs Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-16 text-center text-gray-500">
              <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#10377E] mb-3" />
              <p className="text-sm font-medium">Memuat data daftar program beasiswa...</p>
            </div>
          ) : filteredProgramsList.length === 0 ? (
            <div className="p-16 text-center text-gray-400">
              <Layers className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-base font-bold text-gray-500">Tidak Ada Program Beasiswa</p>
              <p className="text-xs text-gray-400 mt-1">Belum ada program dengan filter status ini atau sesuaikan pencarian Anda.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-5">Nama & Kategori Program</th>
                  <th className="py-4 px-5">Periode Pendaftaran</th>
                  <th className="py-4 px-5">Kuota Staging</th>
                  <th className="py-4 px-5">Status Program</th>
                  <th className="py-4 px-5">Pembuat Sesi (Admin)</th>
                  <th className="py-4 px-5 text-right">Aksi Eksplisit Status / Ubah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                {filteredProgramsList.map((program) => {
                  return (
                    <tr key={program.id_program} className="hover:bg-slate-50/40 transition-colors">
                      {/* Name & Cover image */}
                      <td className="py-4 px-5">
                        <div className="flex items-start gap-3">
                          <div className="h-12 w-12 rounded-xl border border-gray-150 bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {program.gambar ? (
                              <img src={program.gambar} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <GraduationCap className="h-6 w-6 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 text-sm block leading-snug hover:text-[#10377E] transition-colors">{program.nama_program}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#10377E]/10 text-[#10377E] uppercase tracking-wide">
                                {program.kategori}
                              </span>
                              {program.jenjang && (
                                <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                                  • {program.jenjang}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Dates */}
                      <td className="py-4 px-5">
                        {program.tanggal_mulai_daftar ? (
                          <div className="space-y-0.5">
                            <span className="text-gray-900 font-semibold block flex items-center gap-1 text-[11px]">
                              <span className="h-1.5 w-1.5 bg-green-500 rounded-full"></span>
                              Mulai: {new Date(program.tanggal_mulai_daftar).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                            </span>
                            {program.tanggal_tutup_daftar ? (
                              <span className="text-gray-500 block flex items-center gap-1 text-[11px]">
                                <span className="h-1.5 w-1.5 bg-red-400 rounded-full"></span>
                                Tutup: {new Date(program.tanggal_tutup_daftar).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic block text-[10px]">Tanpa batas akhir</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Belum ditentukan</span>
                        )}
                      </td>

                      {/* Quota */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="font-bold text-gray-900 text-sm">{program.total_kuota}</span>
                          <span className="text-gray-400 text-[10px]">Penerima</span>
                        </div>
                        {program.durasi && (
                          <span className="text-[10px] text-gray-400 block mt-0.5">{program.durasi}</span>
                        )}
                      </td>

                      {/* Status badge */}
                      <td className="py-4 px-5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${
                          program.status_program === 'Aktif'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : program.status_program === 'Draf'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : program.status_program === 'Ditutup'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200' // Kuota Penuh
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            program.status_program === 'Aktif'
                              ? 'bg-green-500'
                              : program.status_program === 'Draf'
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}></span>
                          <span>{program.status_program}</span>
                        </span>
                      </td>

                      {/* Created By Info */}
                      <td className="py-4 px-5">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-gray-800 block text-[11px] truncate max-w-[150px]" title={program.dibuat_oleh_nama || 'System Staging'}>
                            {program.dibuat_oleh_nama || 'Administrator'}
                          </span>
                          <span className="text-[10px] text-gray-400 block font-mono">
                            {new Date(program.tanggal_dibuat).toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit', year: 'numeric'})}
                          </span>
                        </div>
                      </td>

                      {/* Table actions - Explicit Status and Edit */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          
                          {/* Quick status switcher block */}
                          <div className="flex items-center border border-gray-200 rounded-lg p-0.5 bg-slate-50 gap-0.5" title="Ubah status program secara eksplisit">
                            {['Draf', 'Aktif', 'Ditutup', 'Kuota Penuh'].map((statusOption) => {
                              const isCurrent = program.status_program === statusOption;
                              return (
                                <button
                                  key={statusOption}
                                  onClick={() => handleQuickStatusChange(program.id_program, statusOption)}
                                  disabled={isCurrent}
                                  className={`px-1.5 py-1 text-[9px] font-bold rounded-md transition-all cursor-pointer ${
                                    isCurrent
                                      ? 'bg-white text-gray-900 border border-gray-150 shadow-xs font-black'
                                      : 'text-gray-400 hover:text-gray-700 hover:bg-white/50'
                                  }`}
                                  title={`Ubah ke ${statusOption}`}
                                >
                                  {statusOption.split(' ')[0]} {/* Show first word (Kuota Penuh -> Kuota) */}
                                </button>
                              );
                            })}
                          </div>

                          {/* Edit button */}
                          <button
                            onClick={() => handleOpenModal(program)}
                            className="p-2 text-gray-500 hover:bg-[#10377E]/10 hover:text-[#10377E] rounded-xl transition-all cursor-pointer border border-transparent hover:border-[#10377E]/20"
                            title="Edit Data Lengkap Program"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE / EDIT PROGRAM DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="program-modal-overlay">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-150 overflow-hidden flex flex-col max-h-[95vh]">
            
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-base">
                <Bookmark className="h-5 w-5 text-[#10377E]" />
                <span>{editingProgram ? 'Edit Data Program Beasiswa' : 'Buat Program Beasiswa Baru'}</span>
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProgram} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Program Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nama Program Beasiswa <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formFields.nama_program}
                    onChange={(e) => setFormFields({ ...formFields, nama_program: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Beasiswa Unggulan Prestasi Akademik 2026"
                  />
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Kategori Beasiswa <span className="text-red-500">*</span></label>
                  <select
                    value={formFields.kategori}
                    onChange={(e) => setFormFields({ ...formFields, kategori: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                  >
                    <option value="Pelajar">Pelajar (SD/SMP/SMA)</option>
                    <option value="Mahasiswa">Mahasiswa (D3/D4/S1)</option>
                    <option value="Beasiswa Hafidz">Beasiswa Hafidz Quran</option>
                  </select>
                </div>

                {/* Quota Limit */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Total Kuota Penerima <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formFields.total_kuota}
                    onChange={(e) => setFormFields({ ...formFields, total_kuota: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Masukkan jumlah penerima"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Tanggal Mulai Pendaftaran</label>
                  <input
                    type="date"
                    value={formFields.tanggal_mulai_daftar}
                    onChange={(e) => setFormFields({ ...formFields, tanggal_mulai_daftar: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Tanggal Tutup Pendaftaran</label>
                  <input
                    type="date"
                    value={formFields.tanggal_tutup_daftar}
                    onChange={(e) => setFormFields({ ...formFields, tanggal_tutup_daftar: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                  />
                </div>

                {/* Status DB Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Status Aktivitas Program <span className="text-red-500">*</span></label>
                  <select
                    value={formFields.status_program}
                    onChange={(e) => setFormFields({ ...formFields, status_program: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                  >
                    <option value="Draf">Draf (Persiapan internal)</option>
                    <option value="Aktif">Aktif (Terbuka untuk pendaftaran)</option>
                    <option value="Ditutup">Ditutup (Pendaftaran telah berakhir)</option>
                    <option value="Kuota Penuh">Kuota Penuh (Kuota telah terpenuhi)</option>
                  </select>
                </div>

                {/* Image Cover URL */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">URL Gambar Cover / Sampul</label>
                  <input
                    type="url"
                    value={formFields.gambar}
                    onChange={(e) => setFormFields({ ...formFields, gambar: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="https://contoh.com/gambar.jpg"
                  />
                </div>

                {/* Additional optional fields mapping to original schema column properties */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Target Jenjang Pendidikan (Optional)</label>
                  <input
                    type="text"
                    value={formFields.jenjang}
                    onChange={(e) => setFormFields({ ...formFields, jenjang: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: SMA / S1"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Durasi Pemberian Beasiswa (Optional)</label>
                  <input
                    type="text"
                    value={formFields.durasi}
                    onChange={(e) => setFormFields({ ...formFields, durasi: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: 1 Tahun / 8 Semester"
                  />
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Deskripsi Singkat Program</label>
                  <textarea
                    rows={2}
                    value={formFields.deskripsi}
                    onChange={(e) => setFormFields({ ...formFields, deskripsi: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Tuliskan latar belakang dan detail singkat dari program beasiswa..."
                  />
                </div>

                {/* Requirements (Persyaratan) */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Persyaratan Kualifikasi Pendaftar</label>
                  <textarea
                    rows={3}
                    value={formFields.persyaratan}
                    onChange={(e) => setFormFields({ ...formFields, persyaratan: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] font-sans"
                    placeholder="Tuliskan syarat-syarat khusus (contoh: Nilai rata-rata rapor minimal 80, berdomisili di pulau Jawa, dll)..."
                  />
                </div>

                {/* Required Documents (Dokumen Wajib) */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Dokumen Wajib Yang Harus Diunggah</label>
                  <textarea
                    rows={4}
                    value={formFields.dokumen_wajib}
                    onChange={(e) => setFormFields({ ...formFields, dokumen_wajib: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] font-mono leading-relaxed"
                    placeholder="Sebutkan berkas-berkas digital yang wajib diunggah siswa..."
                  />
                </div>

              </div>

              {/* Creator display footer if editing */}
              {editingProgram && (
                <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between text-[10px] text-gray-500">
                  <span>ID Program: <strong>#{editingProgram.id_program}</strong></span>
                  <span>Dibuat oleh: <strong>{editingProgram.dibuat_oleh_nama || 'System'}</strong></span>
                </div>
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
                  {editingProgram ? 'Simpan Perubahan' : 'Buat Program'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
