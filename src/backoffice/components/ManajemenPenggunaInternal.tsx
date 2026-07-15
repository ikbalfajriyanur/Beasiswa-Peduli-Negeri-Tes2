import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Mail, 
  Calendar, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  X,
  Lock,
  Shield,
  Building2,
  Users,
  UserCheck,
  UserX,
  Eye,
  EyeOff
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

interface UserItem {
  id: string; // e.g., 'pusat-1' or 'mitra-1'
  realId: number;
  type: 'Pusat' | 'Mitra';
  nama_lengkap: string;
  email: string;
  peran: string; // 'Super Admin' | 'Admin Operasional' | 'Admin Mitra Sekolah'
  status_akun: string; // 'Aktif' | 'Nonaktif'
  tanggal_dibuat: string;
  id_sekolah: number | null;
  nama_sekolah: string | null;
}

interface SekolahOption {
  id_sekolah: number;
  nama_sekolah: string;
  kota_kabupaten: string;
  status_kemitraan: string;
}

interface ManajemenPenggunaInternalProps {
  currentUser: any;
}

export default function ManajemenPenggunaInternal({ currentUser }: ManajemenPenggunaInternalProps) {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [schools, setSchools] = useState<SekolahOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [formType, setFormType] = useState<'Pusat' | 'Mitra'>('Pusat');
  const [formFields, setFormFields] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    status_akun: 'Aktif',
    peran: 'Admin Operasional', // for Pusat
    id_sekolah: '', // for Mitra
  });

  // Fetch all users and school options
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      
      // 1. Fetch users
      const usersResponse = await fetch('/api/backoffice/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersResponse.json();
      if (!usersResponse.ok) {
        throw new Error(usersData.error || 'Gagal mengambil data pengguna internal');
      }

      // 2. Fetch schools for dropdown
      const schoolsResponse = await fetch('/api/backoffice/sekolah', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const schoolsData = await schoolsResponse.json();
      if (schoolsResponse.ok) {
        setSchools(schoolsData.data || []);
      }

      setUsers(usersData.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (user: UserItem | null = null) => {
    setError(null);
    setShowPassword(false);
    if (user) {
      setEditingUser(user);
      setFormType(user.type);
      setFormFields({
        nama_lengkap: user.nama_lengkap,
        email: user.email,
        password: '', // Blank by default, only filled on reset
        status_akun: user.status_akun,
        peran: user.type === 'Pusat' ? user.peran : 'Admin Operasional',
        id_sekolah: user.id_sekolah ? user.id_sekolah.toString() : '',
      });
    } else {
      setEditingUser(null);
      setFormType('Pusat');
      setFormFields({
        nama_lengkap: '',
        email: '',
        password: '',
        status_akun: 'Aktif',
        peran: 'Admin Operasional',
        id_sekolah: schools[0] ? schools[0].id_sekolah.toString() : '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Validation checks
    if (formType === 'Mitra' && !formFields.id_sekolah) {
      setError('Sekolah mitra wajib dipilih untuk Admin Mitra Sekolah.');
      return;
    }

    try {
      const token = backOfficeAuth.getToken();
      
      const payload: any = {
        nama_lengkap: formFields.nama_lengkap,
        email: formFields.email,
        status_akun: formFields.status_akun,
        password: formFields.password,
      };

      if (formType === 'Pusat') {
        payload.peran = formFields.peran;
      } else {
        payload.id_sekolah = formFields.id_sekolah;
      }

      let response;
      if (editingUser) {
        response = await fetch(`/api/backoffice/users/${editingUser.type}/${editingUser.realId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      } else {
        payload.type = formType;
        response = await fetch('/api/backoffice/users', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      }

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Gagal menyimpan data pengguna');
      }

      setSuccessMsg(editingUser ? 'Data pengguna berhasil diperbarui' : 'Pengguna internal baru berhasil didaftarkan');
      setIsModalOpen(false);
      fetchData();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Filtered users search
  const filteredUsers = users.filter(user => {
    const q = searchQuery.toLowerCase();
    return (
      user.nama_lengkap.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      (user.nama_sekolah && user.nama_sekolah.toLowerCase().includes(q)) ||
      user.peran.toLowerCase().includes(q)
    );
  });

  // Calculate stats
  const totalUsers = users.length;
  const pusatCount = users.filter(u => u.type === 'Pusat').length;
  const mitraCount = users.filter(u => u.type === 'Mitra').length;

  return (
    <div className="space-y-6" id="manajemen-pengguna-internal-view">

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="user-error-alert">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-red-900">Gagal Memproses Tindakan</h4>
            <p className="text-xs text-red-700 mt-1">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in" id="user-success-alert">
          <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-green-900">Tindakan Berhasil</h4>
            <p className="text-xs text-green-700 mt-0.5">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-green-400 hover:text-green-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Metrics Summary Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="users-stats-cards">
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Pengguna</p>
            <h3 className="text-2xl font-black text-gray-900 mt-0.5">{totalUsers} Akun</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#10377E]">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admin Kantor Pusat</p>
            <h3 className="text-2xl font-black text-gray-900 mt-0.5">{pusatCount} Pengguna</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admin Mitra Sekolah</p>
            <h3 className="text-2xl font-black text-gray-900 mt-0.5">{mitraCount} Pengguna</h3>
          </div>
        </div>
      </div>

      {/* Search & Actions Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="internal-users-table-container">
        
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
          <div className="relative max-w-md w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, peran atau sekolah..."
              className="w-full text-xs sm:text-sm pl-9.5 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] focus:bg-white transition-all"
              id="search-internal-users"
            />
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4.5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#10377E]/10 hover:bg-[#10377E]/90 active:scale-95 transition-all cursor-pointer"
            id="btn-tambah-pengguna"
          >
            <UserPlus className="h-5 w-5" />
            Daftarkan Pengguna Internal
          </button>
        </div>

        {/* Combined Accounts Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-16 text-center text-gray-500">
              <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#10377E] mb-3" />
              <p className="text-sm font-medium">Memuat data seluruh pengguna internal...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-16 text-center text-gray-400">
              <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-base font-bold text-gray-500">Tidak Ada Pengguna Ditemukan</p>
              <p className="text-xs text-gray-400 mt-1">Coba sesuaikan pencarian Anda atau tambahkan pengguna baru.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-4 px-5">Nama Lengkap & Email</th>
                  <th className="py-4 px-5">Tipe Akun</th>
                  <th className="py-4 px-5">Peran Sistem</th>
                  <th className="py-4 px-5">Sekolah Mitra Terkait</th>
                  <th className="py-4 px-5">Status Akses</th>
                  <th className="py-4 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                {filteredUsers.map((user) => {
                  const isOwnAccount = currentUser && 
                    currentUser.peran_sesi === 'Admin Pusat' && 
                    currentUser.id === user.realId && 
                    user.type === 'Pusat';

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                            user.type === 'Pusat' 
                              ? 'bg-[#10377E]/10 text-[#10377E]' 
                              : 'bg-purple-100 text-purple-700'
                          }`}>
                            {user.nama_lengkap.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-gray-900 text-sm block leading-snug">{user.nama_lengkap}</span>
                              {isOwnAccount && (
                                <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                                  Anda
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-mono text-gray-400 block mt-0.5">{user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          user.type === 'Pusat'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}>
                          {user.type === 'Pusat' ? 'Admin Kantor Pusat' : 'Admin Mitra Sekolah'}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className="font-semibold text-gray-800 block">{user.peran}</span>
                      </td>
                      <td className="py-4 px-5">
                        {user.type === 'Mitra' ? (
                          <div className="flex items-center gap-1 text-gray-600 font-medium">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                            <span className="truncate max-w-[180px]" title={user.nama_sekolah || ''}>{user.nama_sekolah}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Tidak Terikat Sekolah</span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          user.status_akun === 'Aktif'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {user.status_akun === 'Aktif' ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                          <span>{user.status_akun}</span>
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => handleOpenModal(user)}
                          className="p-1.5 text-gray-500 hover:bg-[#10377E]/10 hover:text-[#10377E] rounded-lg transition-all"
                          title="Ubah Profil / Reset Sandi"
                        >
                          <Edit2 className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE / EDIT USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="user-modal-overlay">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-xl w-full shadow-2xl animate-in zoom-in-95 duration-150 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-base">
                <Users className="h-5 w-5 text-[#10377E]" />
                <span>{editingUser ? 'Ubah Profil Pengguna Internal' : 'Daftarkan Pengguna Internal Baru'}</span>
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-gray-400 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveUser} className="flex-1 overflow-y-auto p-6 space-y-4">
              
              {/* Type Selection (only available for new users) */}
              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tipe Akun Pengguna</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFormType('Pusat');
                        setFormFields({ ...formFields, peran: 'Admin Operasional' });
                      }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        formType === 'Pusat'
                          ? 'bg-[#10377E]/5 border-[#10377E] text-[#10377E] ring-2 ring-[#10377E]/10'
                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className="font-extrabold block text-xs sm:text-sm">Admin Pusat</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Memiliki akses penuh/operasional terhadap sistem beasiswa pusat.</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFormType('Mitra');
                        setFormFields({ ...formFields, id_sekolah: schools[0] ? schools[0].id_sekolah.toString() : '' });
                      }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        formType === 'Mitra'
                          ? 'bg-purple-50 border-purple-500 text-purple-700 ring-2 ring-purple-500/10'
                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className="font-extrabold block text-xs sm:text-sm">Admin Mitra Sekolah</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Memiliki akses untuk melakukan verifikasi data siswa pendaftar.</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nama Lengkap <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formFields.nama_lengkap}
                    onChange={(e) => setFormFields({ ...formFields, nama_lengkap: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="Contoh: Rian Hidayat, S.Kom"
                  />
                </div>

                {/* Email address */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Alamat Email <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={formFields.email}
                    onChange={(e) => setFormFields({ ...formFields, email: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                    placeholder="rian@beasiswapedulinegeri.org"
                  />
                </div>

                {/* Password / Reset password */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {editingUser ? (
                      <span className="flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span className="text-amber-800">Reset Kata Sandi (Kosongkan jika tidak diganti)</span>
                      </span>
                    ) : (
                      <span>Kata Sandi Baru <span className="text-red-500">*</span></span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required={!editingUser}
                      value={formFields.password}
                      onChange={(e) => setFormFields({ ...formFields, password: e.target.value })}
                      className="w-full text-xs sm:text-sm pl-3.5 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E]"
                      placeholder="Minimal 6 karakter"
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Conditional Field: Role selection for Admin Pusat */}
                {formType === 'Pusat' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Peran Otorisasi <span className="text-red-500">*</span></label>
                    <select
                      value={formFields.peran}
                      onChange={(e) => setFormFields({ ...formFields, peran: e.target.value })}
                      className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                    >
                      <option value="Super Admin">Super Admin</option>
                      <option value="Admin Operasional">Admin Operasional</option>
                    </select>
                  </div>
                )}

                {/* Conditional Field: School selection for Admin Mitra */}
                {formType === 'Mitra' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 mb-1">Sekolah Mitra Terkait <span className="text-red-500">*</span></label>
                    <select
                      value={formFields.id_sekolah}
                      onChange={(e) => setFormFields({ ...formFields, id_sekolah: e.target.value })}
                      className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                    >
                      <option value="" disabled>-- Pilih Sekolah Mitra --</option>
                      {schools.map((school) => (
                        <option key={school.id_sekolah} value={school.id_sekolah}>
                          {school.nama_sekolah} ({school.kota_kabupaten}) - Status: {school.status_kemitraan}
                        </option>
                      ))}
                    </select>
                    {schools.length === 0 && (
                      <p className="text-[10px] text-red-500 mt-1">Belum ada sekolah mitra terdaftar. Daftarkan sekolah terlebih dahulu di modul Sekolah Mitra.</p>
                    )}
                  </div>
                )}

                {/* Account status */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Status Aktivitas Akun <span className="text-red-500">*</span></label>
                  <select
                    value={formFields.status_akun}
                    onChange={(e) => setFormFields({ ...formFields, status_akun: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] bg-white text-gray-700"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                  
                  {/* Warning if self-deactivating */}
                  {editingUser && 
                   currentUser && 
                   currentUser.peran_sesi === 'Admin Pusat' && 
                   currentUser.id === editingUser.realId && 
                   editingUser.type === 'Pusat' && 
                   formFields.status_akun === 'Nonaktif' && (
                    <div className="mt-2 text-[10px] text-red-600 font-semibold bg-red-50 border border-red-200 p-2 rounded">
                      Peringatan: Anda sedang menonaktifkan akun yang Anda gunakan untuk masuk saat ini.
                    </div>
                  )}
                </div>

              </div>

              {/* Modal Footer actions */}
              <div className="flex justify-end gap-2 border-t border-gray-200/80 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs sm:text-sm font-bold hover:bg-gray-50 active:scale-95 transition-all"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  disabled={formType === 'Mitra' && schools.length === 0}
                  className="px-5 py-2.5 bg-[#10377E] text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-[#10377E]/90 active:scale-95 transition-all shadow-md shadow-[#10377E]/10 disabled:opacity-50"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Daftarkan Pengguna'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
