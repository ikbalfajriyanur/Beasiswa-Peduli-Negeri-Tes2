import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  ArrowLeft,
  Key,
  UserCheck,
  UserX,
  History,
  X,
  Lock
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface SekolahMitra {
  id_sekolah: number;
  nama_sekolah: string;
  jenjang: string;
  alamat: string;
  kota_kabupaten: string;
  nama_penanggung_jawab: string;
  email_kontak: string;
  telepon_kontak: string;
  status_kemitraan: string; // 'Aktif' | 'Nonaktif' | 'Ditangguhkan'
  tanggal_bergabung: string;
}

interface AdminMitraSekolah {
  id_admin_mitra: number;
  id_sekolah: number;
  nama_lengkap: string;
  email: string;
  status_akun: string; // 'Aktif' | 'Nonaktif'
  tanggal_dibuat: string;
}

export default function ManajemenSekolahMitra() {
  const [schools, setSchools] = useState<SekolahMitra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<SekolahMitra | null>(null);
  const [selectedSchoolForAdmin, setSelectedSchoolForAdmin] = useState<SekolahMitra | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState<SekolahMitra | null>(null);

  // School Form fields
  const [schoolForm, setSchoolForm] = useState({
    nama_sekolah: '',
    jenjang: 'SMA',
    alamat: '',
    kota_kabupaten: '',
    nama_penanggung_jawab: '',
    email_kontak: '',
    telepon_kontak: '',
    status_kemitraan: 'Aktif'
  });

  // Admin Mitra Sekolah list & form fields
  const [schoolAdmins, setSchoolAdmins] = useState<AdminMitraSekolah[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [isNewAdminFormOpen, setIsNewAdminFormOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    status_akun: 'Aktif'
  });
  const [editingAdmin, setEditingAdmin] = useState<AdminMitraSekolah | null>(null);

  // Fetch all schools
  const fetchSchools = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch('/api/backoffice/sekolah', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal mengambil data sekolah mitra');
      }
      setSchools(resData.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  // Fetch admin accounts for a school
  const fetchSchoolAdmins = async (schoolId: number) => {
    setLoadingAdmins(true);
    try {
      const token = backOfficeAuth.getToken();
      const response = await fetch(`/api/backoffice/sekolah/${schoolId}/admin`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal mengambil data admin sekolah');
      }
      setSchoolAdmins(resData.data || []);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setLoadingAdmins(false);
    }
  };

  const handleOpenSchoolModal = (school: SekolahMitra | null = null) => {
    if (school) {
      setEditingSchool(school);
      setSchoolForm({
        nama_sekolah: school.nama_sekolah,
        jenjang: school.jenjang,
        alamat: school.alamat,
        kota_kabupaten: school.kota_kabupaten,
        nama_penanggung_jawab: school.nama_penanggung_jawab,
        email_kontak: school.email_kontak,
        telepon_kontak: school.telepon_kontak,
        status_kemitraan: school.status_kemitraan
      });
    } else {
      setEditingSchool(null);
      setSchoolForm({
        nama_sekolah: '',
        jenjang: 'SMA',
        alamat: '',
        kota_kabupaten: '',
        nama_penanggung_jawab: '',
        email_kontak: '',
        telepon_kontak: '',
        status_kemitraan: 'Aktif'
      });
    }
    setIsSchoolModalOpen(true);
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      const token = backOfficeAuth.getToken();
      const url = editingSchool 
        ? `/api/backoffice/sekolah/${editingSchool.id_sekolah}`
        : '/api/backoffice/sekolah';
      const method = editingSchool ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(schoolForm)
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menyimpan data sekolah mitra');
      }

      setSuccessMsg(editingSchool ? 'Sekolah mitra berhasil diperbarui' : 'Sekolah mitra baru berhasil didaftarkan');
      setIsSchoolModalOpen(false);
      fetchSchools();

      // Clear notifications after 3 seconds
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Manage Admins for School
  const handleOpenAdminPanel = (school: SekolahMitra) => {
    setSelectedSchoolForAdmin(school);
    setIsNewAdminFormOpen(false);
    setEditingAdmin(null);
    setAdminForm({
      nama_lengkap: '',
      email: '',
      password: '',
      status_akun: 'Aktif'
    });
    fetchSchoolAdmins(school.id_sekolah);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchoolForAdmin) return;
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const url = editingAdmin 
        ? `/api/backoffice/sekolah/admin/${editingAdmin.id_admin_mitra}`
        : `/api/backoffice/sekolah/${selectedSchoolForAdmin.id_sekolah}/admin`;
      const method = editingAdmin ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(adminForm)
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menyimpan akun admin');
      }

      setSuccessMsg(editingAdmin ? 'Akun admin sekolah berhasil diperbarui' : 'Akun admin sekolah baru berhasil ditambahkan');
      setIsNewAdminFormOpen(false);
      setEditingAdmin(null);
      setAdminForm({
        nama_lengkap: '',
        email: '',
        password: '',
        status_akun: 'Aktif'
      });
      fetchSchoolAdmins(selectedSchoolForAdmin.id_sekolah);

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEditAdminClick = (admin: AdminMitraSekolah) => {
    setEditingAdmin(admin);
    setAdminForm({
      nama_lengkap: admin.nama_lengkap,
      email: admin.email,
      password: '', // blank by default (only filled if updating)
      status_akun: admin.status_akun
    });
    setIsNewAdminFormOpen(true);
  };

  // Filtered Schools
  const filteredSchools = schools.filter(school => {
    const q = searchQuery.toLowerCase();
    return (
      school.nama_sekolah.toLowerCase().includes(q) ||
      school.kota_kabupaten.toLowerCase().includes(q) ||
      school.nama_penanggung_jawab.toLowerCase().includes(q)
    );
  });

  // Calculate stats for header metrics
  const totalSchools = schools.length;
  const activeSchools = schools.filter(s => s.status_kemitraan === 'Aktif').length;
  const suspendedSchools = schools.filter(s => s.status_kemitraan === 'Ditangguhkan').length;

  return (
    <div className="space-y-6" id="manajemen-sekolah-mitra-view">
      
      {/* Alert Banner for Errors or Success */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="error-alert">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-red-900">Terjadi Kesalahan</h4>
            <p className="text-xs text-red-700 mt-1">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="success-alert">
          <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-green-900">Operasi Berhasil</h4>
            <p className="text-xs text-green-700 mt-0.5">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-green-400 hover:text-green-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Stats Summary Cards */}
      {!selectedSchoolForAdmin && !isHistoryOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="stats-summary-cards">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#10377E]">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Mitra</p>
              <h3 className="text-2xl font-black text-gray-900 mt-0.5">{totalSchools} Sekolah</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kemitraan Aktif</p>
              <h3 className="text-2xl font-black text-gray-900 mt-0.5">{activeSchools} Sekolah</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ditangguhkan</p>
              <h3 className="text-2xl font-black text-gray-900 mt-0.5">{suspendedSchools} Sekolah</h3>
            </div>
          </div>
        </div>
      )}

      {/* Conditional Views */}
      {selectedSchoolForAdmin ? (
        /* MANAGE SCHOOL ADMINS SCREEN */
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6 animate-in slide-in-from-right duration-200" id="manage-admins-view">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedSchoolForAdmin(null)}
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-gray-500 hover:text-gray-900"
                title="Kembali ke Daftar Sekolah"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                  <span>Kelola Akun Admin Mitra</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    {selectedSchoolForAdmin.nama_sekolah}
                  </span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">Tambah dan edit akun administrator yang memiliki hak akses untuk sekolah ini.</p>
              </div>
            </div>

            {!isNewAdminFormOpen && (
              <button
                onClick={() => {
                  setEditingAdmin(null);
                  setAdminForm({
                    nama_lengkap: '',
                    email: '',
                    password: '',
                    status_akun: 'Aktif'
                  });
                  setIsNewAdminFormOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:bg-[#10377E]/90 active:scale-95 transition-all cursor-pointer"
                id="btn-add-admin-mitra"
              >
                <UserPlus className="h-4.5 w-4.5" />
                Tambah Akun Admin
              </button>
            )}
          </div>

          {/* New/Edit Admin Account Form */}
          {isNewAdminFormOpen && (
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 animate-in fade-in" id="admin-form-block">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                  <Key className="h-4 w-4 text-[#10377E]" />
                  <span>{editingAdmin ? 'Edit Akun Administrator' : 'Buat Akun Administrator Baru'}</span>
                </h3>
                <button 
                  onClick={() => setIsNewAdminFormOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nama Lengkap Admin <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={adminForm.nama_lengkap}
                    onChange={(e) => setAdminForm({ ...adminForm, nama_lengkap: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Budi Santoso, S.Pd"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Alamat Email <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="budi@sekolah.sch.id"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Kata Sandi {editingAdmin ? '(Biarkan kosong jika tidak diganti)' : <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="password"
                    required={!editingAdmin}
                    value={adminForm.password}
                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Minimal 6 karakter"
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Status Aktivitas Akun <span className="text-red-500">*</span></label>
                  <select
                    value={adminForm.status_akun}
                    onChange={(e) => setAdminForm({ ...adminForm, status_akun: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white"
                  >
                    <option value="Aktif">Aktif (Dapat Login)</option>
                    <option value="Nonaktif">Nonaktif (Blokir Akses)</option>
                  </select>
                </div>

                <div className="md:col-span-2 flex justify-end gap-2 border-t border-slate-200/60 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsNewAdminFormOpen(false)}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#10377E] text-white rounded-xl text-xs font-bold hover:bg-[#10377E]/90 flex items-center gap-1.5"
                  >
                    <span>Simpan Akun</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Existing Admin Accounts List Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            {loadingAdmins ? (
              <div className="p-12 text-center text-gray-500">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-[#10377E] mb-2" />
                <p className="text-xs font-medium">Memuat daftar akun administrator...</p>
              </div>
            ) : schoolAdmins.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                <Lock className="h-10 w-10 mx-auto text-gray-300 mb-3" />
                <p className="text-sm font-bold text-gray-500">Belum Ada Akun Admin Terdaftar</p>
                <p className="text-xs text-gray-400 mt-1">Gunakan tombol di atas untuk mendaftarkan akun perwakilan sekolah mitra pertama.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3.5 px-4">Nama Administrator</th>
                    <th className="py-3.5 px-4">Kontak Email</th>
                    <th className="py-3.5 px-4">Tanggal Dibuat</th>
                    <th className="py-3.5 px-4">Status Akun</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                  {schoolAdmins.map((admin) => (
                    <tr key={admin.id_admin_mitra} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-[#10377E]/10 flex items-center justify-center text-[#10377E] font-bold text-xs uppercase">
                          {admin.nama_lengkap.charAt(0)}
                        </div>
                        <span>{admin.nama_lengkap}</span>
                      </td>
                      <td className="py-4 px-4 font-mono text-gray-500">{admin.email}</td>
                      <td className="py-4 px-4 text-gray-400">
                        {new Date(admin.tanggal_dibuat).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          admin.status_akun === 'Aktif'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {admin.status_akun === 'Aktif' ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                          <span>{admin.status_akun}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => handleEditAdminClick(admin)}
                          className="p-1.5 text-gray-500 hover:bg-[#10377E]/10 hover:text-[#10377E] rounded-lg transition-all"
                          title="Edit Akun Admin"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : isHistoryOpen ? (
        /* SIMPLE HISTORY OF COOPERATION VIEW */
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6 animate-in slide-in-from-right duration-200" id="school-history-view">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <button 
              onClick={() => setIsHistoryOpen(null)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-gray-500 hover:text-gray-900"
              title="Kembali ke Daftar Sekolah"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-lg font-black text-gray-900">Riwayat Kerja Sama & Kemitraan</h2>
              <p className="text-xs text-gray-500 mt-0.5">{isHistoryOpen.nama_sekolah}</p>
            </div>
          </div>

          <div className="relative border-l border-slate-200 ml-4 pl-6 space-y-8 py-2">
            
            {/* Event 1: Current status */}
            <div className="relative">
              <span className={`absolute -left-[31px] top-1 h-5 w-5 rounded-full flex items-center justify-center border-2 ${
                isHistoryOpen.status_kemitraan === 'Aktif'
                  ? 'bg-green-500 border-white text-white'
                  : isHistoryOpen.status_kemitraan === 'Ditangguhkan'
                    ? 'bg-amber-500 border-white text-white'
                    : 'bg-gray-400 border-white text-white'
              }`}>
                <CheckCircle className="h-3 w-3" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-gray-900">Status Kemitraan Saat Ini: {isHistoryOpen.status_kemitraan}</h4>
                <p className="text-xs text-gray-400 mt-0.5">Sistem memverifikasi status operasional terdaftar aktif.</p>
                <div className="mt-2 text-xs p-3 bg-slate-50 border border-slate-100 rounded-lg inline-block text-gray-600">
                  Penanggung Jawab: <span className="font-bold text-gray-800">{isHistoryOpen.nama_penanggung_jawab}</span> | Kontak: <span className="font-mono text-gray-700">{isHistoryOpen.email_kontak}</span>
                </div>
              </div>
            </div>

            {/* Event 2: Join dates */}
            <div className="relative">
              <span className="absolute -left-[31px] top-1 h-5 w-5 rounded-full bg-[#10377E] border-2 border-white flex items-center justify-center text-white">
                <Calendar className="h-3 w-3" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-gray-900">Tanggal Bergabung Resmi</h4>
                <p className="text-xs text-gray-500">
                  {new Date(isHistoryOpen.tanggal_bergabung).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
                <p className="text-xs text-gray-400 mt-1">Ditandatangani secara elektronik dalam pembukaan akun beasiswa peduli negeri oleh Administrator Pusat.</p>
              </div>
            </div>

            {/* Event 3: Origin Setup */}
            <div className="relative">
              <span className="absolute -left-[31px] top-1 h-5 w-5 rounded-full bg-slate-400 border-2 border-white flex items-center justify-center text-white">
                <Clock className="h-3 w-3" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-gray-700">Inisialisasi Entitas Sekolah</h4>
                <p className="text-xs text-gray-400">Data registrasi sekolah dibuat pertama kali di pangkalan data Beasiswa Peduli Negeri.</p>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* MAIN LIST & CRUD SCREEN */
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="main-school-list-block">
          
          {/* List Toolbar Actions */}
          <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
            <div className="relative max-w-md w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <Search className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sekolah mitra, kota, penanggung jawab..."
                className="w-full text-xs sm:text-sm pl-9.5 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] focus:bg-white transition-all"
                id="search-sekolah"
              />
            </div>

            <button
              onClick={() => handleOpenSchoolModal()}
              className="flex items-center gap-2 px-4.5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#10377E]/10 hover:bg-[#10377E]/90 active:scale-95 transition-all cursor-pointer"
              id="btn-tambah-sekolah"
            >
              <Plus className="h-5 w-5" />
              Tambah Sekolah Mitra
            </button>
          </div>

          {/* School Partners Table list */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-16 text-center text-gray-500">
                <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#10377E] mb-3" />
                <p className="text-sm font-medium">Memuat data sekolah mitra...</p>
              </div>
            ) : filteredSchools.length === 0 ? (
              <div className="p-16 text-center text-gray-400">
                <Building2 className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p className="text-base font-bold text-gray-500">Tidak Ada Sekolah Mitra Ditemukan</p>
                <p className="text-xs text-gray-400 mt-1">Coba sesuaikan kata pencarian Anda atau tambahkan sekolah mitra baru.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-4 px-5">Nama Sekolah</th>
                    <th className="py-4 px-5">Wilayah</th>
                    <th className="py-4 px-5">Penanggung Jawab & Kontak</th>
                    <th className="py-4 px-5">Status Mitra</th>
                    <th className="py-4 px-5">Bergabung</th>
                    <th className="py-4 px-5 text-right">Aksi Manajemen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                  {filteredSchools.map((school) => {
                    const statusColor = school.status_kemitraan === 'Aktif' 
                      ? 'bg-green-50 text-green-700 border-green-200' 
                      : school.status_kemitraan === 'Ditangguhkan'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-red-50 text-red-700 border-red-200';

                    return (
                      <tr key={school.id_sekolah} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-4.5 px-5">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-[#10377E] shrink-0 border border-slate-200/50 shadow-sm">
                              <Building2 className="h-4.5 w-4.5" />
                            </div>
                            <div>
                              <span className="font-bold text-gray-900 text-sm block leading-snug">{school.nama_sekolah}</span>
                              <span className="text-[10px] font-semibold text-gray-400 mt-0.5 block">Jenjang: {school.jenjang}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4.5 px-5">
                          <div className="space-y-1">
                            <span className="text-gray-800 font-medium block">{school.kota_kabupaten}</span>
                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0 text-gray-300" />
                              <span className="truncate max-w-[150px]" title={school.alamat}>{school.alamat}</span>
                            </span>
                          </div>
                        </td>
                        <td className="py-4.5 px-5">
                          <div className="space-y-1 text-gray-600">
                            <span className="font-bold text-gray-800 block">{school.nama_penanggung_jawab}</span>
                            <div className="flex flex-col gap-0.5 text-[10px] text-gray-400">
                              <span className="flex items-center gap-1 font-mono">
                                <Mail className="h-2.5 w-2.5 text-gray-300" />
                                {school.email_kontak}
                              </span>
                              <span className="flex items-center gap-1 font-mono">
                                <Phone className="h-2.5 w-2.5 text-gray-300" />
                                {school.telepon_kontak}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4.5 px-5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold border ${statusColor}`}>
                            {school.status_kemitraan === 'Aktif' ? (
                              <CheckCircle className="h-3 w-3" />
                            ) : (
                              <AlertCircle className="h-3 w-3" />
                            )}
                            {school.status_kemitraan}
                          </span>
                        </td>
                        <td className="py-4.5 px-5 text-gray-400 font-medium">
                          {new Date(school.tanggal_bergabung).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-4.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenSchoolModal(school)}
                              className="p-1.5 text-gray-500 hover:bg-slate-100 rounded-lg hover:text-gray-800"
                              title="Edit Detail Sekolah"
                            >
                              <Edit2 className="h-4.5 w-4.5" />
                            </button>
                            <button
                              onClick={() => handleOpenAdminPanel(school)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg hover:text-blue-800"
                              title="Kelola Akun Admin"
                            >
                              <UserPlus className="h-4.5 w-4.5" />
                            </button>
                            <button
                              onClick={() => setIsHistoryOpen(school)}
                              className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg hover:text-purple-800"
                              title="Riwayat Kerja Sama"
                            >
                              <History className="h-4.5 w-4.5" />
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
      )}

      {/* ADD / EDIT SCHOOL PARTNER MODAL */}
      {isSchoolModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="school-modal-overlay">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-xl w-full shadow-2xl animate-in zoom-in-95 duration-150 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-base">
                <Building2 className="h-5 w-5 text-[#10377E]" />
                <span>{editingSchool ? 'Perbarui Data Sekolah Mitra' : 'Daftarkan Sekolah Mitra Baru'}</span>
              </h3>
              <button 
                onClick={() => setIsSchoolModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-gray-400 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveSchool} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nama Sekolah Mitra <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={schoolForm.nama_sekolah}
                    onChange={(e) => setSchoolForm({ ...schoolForm, nama_sekolah: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: SMA Negeri 1 Bandung"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Jenjang <span className="text-red-500">*</span></label>
                  <select
                    value={schoolForm.jenjang}
                    onChange={(e) => setSchoolForm({ ...schoolForm, jenjang: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white"
                  >
                    <option value="SD">SD / Sederajat</option>
                    <option value="SMP">SMP / Sederajat</option>
                    <option value="SMA">SMA / Sederajat</option>
                    <option value="SMK">SMK / Sederajat</option>
                    <option value="MA">MA / Sederajat</option>
                    <option value="Universitas">Perguruan Tinggi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Kota / Kabupaten <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={schoolForm.kota_kabupaten}
                    onChange={(e) => setSchoolForm({ ...schoolForm, kota_kabupaten: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Bandung"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Alamat Lengkap <span className="text-red-500">*</span></label>
                  <textarea
                    required
                    rows={2}
                    value={schoolForm.alamat}
                    onChange={(e) => setSchoolForm({ ...schoolForm, alamat: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Jl. Merdeka No. 123, Kel. Citarum"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nama Penanggung Jawab <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={schoolForm.nama_penanggung_jawab}
                    onChange={(e) => setSchoolForm({ ...schoolForm, nama_penanggung_jawab: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Drs. H. Ahmad Fauzi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email Penanggung Jawab / Sekolah <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={schoolForm.email_kontak}
                    onChange={(e) => setSchoolForm({ ...schoolForm, email_kontak: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="kontak@sekolah.sch.id"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nomor Telepon Kontak <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={schoolForm.telepon_kontak}
                    onChange={(e) => setSchoolForm({ ...schoolForm, telepon_kontak: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: 081234567890"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Status Hubungan Kemitraan <span className="text-red-500">*</span></label>
                  <select
                    value={schoolForm.status_kemitraan}
                    onChange={(e) => setSchoolForm({ ...schoolForm, status_kemitraan: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                    <option value="Ditangguhkan">Ditangguhkan</option>
                  </select>
                </div>

              </div>

              {/* Modal Footer actions */}
              <div className="flex justify-end gap-2 border-t border-gray-200/80 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsSchoolModalOpen(false)}
                  className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs sm:text-sm font-bold hover:bg-gray-50 active:scale-95 transition-all"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-[#10377E]/90 active:scale-95 transition-all shadow-md shadow-[#10377E]/10"
                >
                  {editingSchool ? 'Simpan Perubahan' : 'Daftarkan Sekolah'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
