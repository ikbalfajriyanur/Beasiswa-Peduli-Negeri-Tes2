import { useState, useEffect } from 'react';
import { 
  Globe, 
  Newspaper, 
  HelpCircle, 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X, 
  AlertTriangle, 
  Loader2, 
  DatabaseZap, 
  ExternalLink,
  Save,
  Send,
  Archive,
  RefreshCw,
  Image,
  ArrowUp,
  ArrowDown,
  Info
} from 'lucide-react';
import { backOfficeAuth } from '../services/auth';

// --- Interface Definitions ---
interface BeritaItem {
  id_berita: number;
  judul: string;
  isi_konten: string;
  gambar_sampul: string | null;
  status_publikasi: 'Draf' | 'Dipublikasikan' | 'Diarsipkan';
  dibuat_oleh: number;
  nama_pembuat: string | null;
  tanggal_publikasi: string;
}

interface FaqItem {
  id_faq: number;
  kategori: string;
  pertanyaan: string;
  jawaban: string;
  urutan_tampil: number;
  status_publikasi: 'Draf' | 'Dipublikasikan';
}

interface PanduanItem {
  id_panduan: number;
  judul: string;
  isi_konten: string;
  lampiran: string | null;
  status_publikasi: 'Draf' | 'Dipublikasikan';
  tanggal_diperbarui: string;
}

export default function ManajemenKontenPublik() {
  const [activeTab, setActiveTab] = useState<'berita' | 'faq' | 'panduan'>('berita');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lists Data
  const [beritaList, setBeritaList] = useState<BeritaItem[]>([]);
  const [faqList, setFaqList] = useState<FaqItem[]>([]);
  const [panduanList, setPanduanList] = useState<PanduanItem[]>([]);

  // Modals & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'berita' | 'faq' | 'panduan'>('berita');
  const [modalMode, setModalMode] = useState<'tambah' | 'ubah'>('tambah');
  const [submitting, setSubmitting] = useState(false);

  // Berita Form Fields
  const [beritaId, setBeritaId] = useState<number | null>(null);
  const [beritaJudul, setBeritaJudul] = useState('');
  const [beritaIsi, setBeritaIsi] = useState('');
  const [beritaGambar, setBeritaGambar] = useState('');
  const [beritaStatus, setBeritaStatus] = useState<'Draf' | 'Dipublikasikan' | 'Diarsipkan'>('Draf');

  // FAQ Form Fields
  const [faqId, setFaqId] = useState<number | null>(null);
  const [faqKategori, setFaqKategori] = useState('Pendaftaran');
  const [faqPertanyaan, setFaqPertanyaan] = useState('');
  const [faqJawaban, setFaqJawaban] = useState('');
  const [faqUrutan, setFaqUrutan] = useState('1');
  const [faqStatus, setFaqStatus] = useState<'Draf' | 'Dipublikasikan'>('Draf');

  // Panduan Form Fields
  const [panduanId, setPanduanId] = useState<number | null>(null);
  const [panduanJudul, setPanduanJudul] = useState('');
  const [panduanIsi, setPanduanIsi] = useState('');
  const [panduanLampiran, setPanduanLampiran] = useState('');
  const [panduanStatus, setPanduanStatus] = useState<'Draf' | 'Dipublikasikan'>('Draf');

  // Load user details for permission check
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function loadUser() {
      const u = await backOfficeAuth.getCurrentUser();
      setUser(u);
    }
    loadUser();
  }, []);

  // Fetch News List
  const fetchBerita = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/berita', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil berita');
      setBeritaList(data.berita || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch FAQ List
  const fetchFaq = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/faq', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil FAQ');
      setFaqList(data.faq || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Panduan List
  const fetchPanduan = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/panduan', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil Panduan');
      setPanduanList(data.panduan || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial and tab-dependent loads
  useEffect(() => {
    if (activeTab === 'berita') {
      fetchBerita();
    } else if (activeTab === 'faq') {
      fetchFaq();
    } else if (activeTab === 'panduan') {
      fetchPanduan();
    }
  }, [activeTab]);

  // Seeder to populate initial tables
  const handleSeedContent = async () => {
    if (!window.confirm('Ingin melakukan seed data konten berita, FAQ, dan panduan untuk mempermudah visualisasi pengujian?')) return;
    setSeeding(true);
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch('/api/backoffice/content/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menjalankan seeder');
      alert(`Seed data konten berhasil dilakukan!\n• Berita Baru: ${data.seededBeritaCount}\n• FAQ Baru: ${data.seededFaqCount}\n• Panduan Baru: ${data.seededPanduanCount}`);
      
      // Refresh active tab
      if (activeTab === 'berita') fetchBerita();
      if (activeTab === 'faq') fetchFaq();
      if (activeTab === 'panduan') fetchPanduan();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSeeding(false);
    }
  };

  // Quick Action: Publish or Archive Berita
  const handleUpdateBeritaStatus = async (id: number, newStatus: 'Draf' | 'Dipublikasikan' | 'Diarsipkan') => {
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch(`/api/backoffice/berita/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status_publikasi: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah status');
      
      alert(`Status berita berhasil diubah menjadi "${newStatus}"!`);
      fetchBerita();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Delete Handlers
  const handleDeleteBerita = async (id: number, title: string) => {
    if (!window.confirm(`Hapus berita: "${title}"?\nTindakan ini permanen.`)) return;
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch(`/api/backoffice/berita/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Gagal menghapus berita');
      }
      alert('Berita berhasil dihapus!');
      fetchBerita();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteFaq = async (id: number, question: string) => {
    if (!window.confirm(`Hapus FAQ: "${question}"?\nTindakan ini permanen.`)) return;
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch(`/api/backoffice/faq/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Gagal menghapus FAQ');
      }
      alert('FAQ berhasil dihapus!');
      fetchFaq();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeletePanduan = async (id: number, title: string) => {
    if (!window.confirm(`Hapus Panduan pendaftaran: "${title}"?\nTindakan ini permanen.`)) return;
    try {
      const token = backOfficeAuth.getToken();
      const res = await fetch(`/api/backoffice/panduan/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Gagal menghapus panduan');
      }
      alert('Panduan berhasil dihapus!');
      fetchPanduan();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Open Add Modal
  const openAddModal = (type: 'berita' | 'faq' | 'panduan') => {
    setModalType(type);
    setModalMode('tambah');
    setIsModalOpen(true);
    setError(null);

    // Reset Fields
    if (type === 'berita') {
      setBeritaId(null);
      setBeritaJudul('');
      setBeritaIsi('');
      setBeritaGambar('');
      setBeritaStatus('Draf');
    } else if (type === 'faq') {
      setFaqId(null);
      setFaqKategori('Pendaftaran');
      setFaqPertanyaan('');
      setFaqJawaban('');
      setFaqUrutan('1');
      setFaqStatus('Draf');
    } else if (type === 'panduan') {
      setPanduanId(null);
      setPanduanJudul('');
      setPanduanIsi('');
      setPanduanLampiran('');
      setPanduanStatus('Draf');
    }
  };

  // Open Edit Modal
  const openEditModal = (type: 'berita' | 'faq' | 'panduan', item: any) => {
    setModalType(type);
    setModalMode('ubah');
    setIsModalOpen(true);
    setError(null);

    if (type === 'berita') {
      setBeritaId(item.id_berita);
      setBeritaJudul(item.judul);
      setBeritaIsi(item.isi_konten);
      setBeritaGambar(item.gambar_sampul || '');
      setBeritaStatus(item.status_publikasi);
    } else if (type === 'faq') {
      setFaqId(item.id_faq);
      setFaqKategori(item.kategori);
      setFaqPertanyaan(item.pertanyaan);
      setFaqJawaban(item.jawaban);
      setFaqUrutan(item.urutan_tampil.toString());
      setFaqStatus(item.status_publikasi);
    } else if (type === 'panduan') {
      setPanduanId(item.id_panduan);
      setPanduanJudul(item.judul);
      setPanduanIsi(item.isi_konten);
      setPanduanLampiran(item.lampiran || '');
      setPanduanStatus(item.status_publikasi);
    }
  };

  // Save changes handler
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const token = backOfficeAuth.getToken();
    let url = '';
    let method = 'POST';
    let bodyData: any = {};

    if (modalType === 'berita') {
      url = modalMode === 'tambah' ? '/api/backoffice/berita' : `/api/backoffice/berita/${beritaId}`;
      method = modalMode === 'tambah' ? 'POST' : 'PUT';
      bodyData = {
        judul: beritaJudul,
        isi_konten: beritaIsi,
        gambar_sampul: beritaGambar || null,
        status_publikasi: beritaStatus
      };
    } else if (modalType === 'faq') {
      url = modalMode === 'tambah' ? '/api/backoffice/faq' : `/api/backoffice/faq/${faqId}`;
      method = modalMode === 'tambah' ? 'POST' : 'PUT';
      bodyData = {
        kategori: faqKategori,
        pertanyaan: faqPertanyaan,
        jawaban: faqJawaban,
        urutan_tampil: parseInt(faqUrutan) || 1,
        status_publikasi: faqStatus
      };
    } else if (modalType === 'panduan') {
      url = modalMode === 'tambah' ? '/api/backoffice/panduan' : `/api/backoffice/panduan/${panduanId}`;
      method = modalMode === 'tambah' ? 'POST' : 'PUT';
      bodyData = {
        judul: panduanJudul,
        isi_konten: panduanIsi,
        lampiran: panduanLampiran || null,
        status_publikasi: panduanStatus
      };
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bodyData)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Terjadi kesalahan saat menyimpan konten');

      alert(`Berhasil ${modalMode === 'tambah' ? 'menambahkan' : 'memperbarui'} data!`);
      setIsModalOpen(false);

      // Refresh current tab
      if (modalType === 'berita') fetchBerita();
      if (modalType === 'faq') fetchFaq();
      if (modalType === 'panduan') fetchPanduan();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Block non-Admin Pusat access
  if (user && user.peran_sesi !== 'Admin Pusat') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-red-200 text-center space-y-4 shadow-sm" id="forbidden-alert">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-black text-red-900">Akses Ditolak</h3>
        <p className="text-xs text-red-700 max-w-md mx-auto leading-normal">
          Maaf, Anda login sebagai <strong>{user.peran_sesi}</strong>. Modul manajemen konten portal publik hanya diperuntukkan bagi <strong>Admin Pusat</strong> untuk menjamin keselarasan informasi nasional.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn" id="manajemen-konten-publik-root">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Globe className="h-6 w-6 text-[#10377E]" />
            Manajemen Konten Publik
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Kelola rilis berita, bank FAQ, dan dokumen panduan operasional beasiswa yang ditampilkan di beranda publik.
          </p>
        </div>

        {/* Demo Seeder and Add buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSeedContent}
            disabled={seeding}
            className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-sm transition-all disabled:opacity-50"
            title="Populasi database dengan artikel, FAQ, dan panduan simulasi secara otomatis"
          >
            {seeding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Seeding...
              </>
            ) : (
              <>
                <DatabaseZap className="h-4 w-4" /> Seed Konten Percobaan
              </>
            )}
          </button>

          <button
            onClick={() => openAddModal(activeTab)}
            className="inline-flex items-center gap-2 text-xs font-black px-4 py-2 bg-[#10377E] hover:bg-[#1a4a9c] text-white rounded-xl shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" /> Tambah {activeTab === 'berita' ? 'Berita' : activeTab === 'faq' ? 'FAQ' : 'Panduan'}
          </button>
        </div>
      </div>

      {/* Tabs navigation Bar */}
      <div className="flex border-b border-gray-200 bg-white p-1.5 rounded-xl border" id="content-tab-navigation">
        <button
          onClick={() => setActiveTab('berita')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'berita' 
              ? 'bg-[#10377E] text-white shadow-xs' 
              : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
          }`}
        >
          <Newspaper className="h-4 w-4" />
          Rilis Berita &amp; Pengumuman
        </button>

        <button
          onClick={() => setActiveTab('faq')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'faq' 
              ? 'bg-[#10377E] text-white shadow-xs' 
              : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          Pertanyaan Sering Diajukan (FAQ)
        </button>

        <button
          onClick={() => setActiveTab('panduan')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'panduan' 
              ? 'bg-[#10377E] text-white shadow-xs' 
              : 'text-gray-500 hover:bg-slate-100 hover:text-gray-900'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Panduan &amp; Prosedur Digital
        </button>
      </div>

      {/* Warning Alert Banner for Stage 7 Limitation */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-black text-blue-900 uppercase">Informasi Integrasi Staging</h4>
          <p className="text-xs text-blue-700 mt-1 leading-relaxed">
            Perubahan yang Anda simpan di sini sudah tersimpan secara nyata di database. Namun, sinkronisasi rilis publik yang sesungguhnya ke portal beranda luar baru akan diaktifkan di <strong>Tahap 7</strong>. Saat ini, Anda dapat mengelolanya secara internal di dashboard ini.
          </p>
        </div>
      </div>

      {/* Main Lists Container */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" id="content-list-wrapper">
        
        {loading ? (
          <div className="p-16 text-center text-gray-500">
            <Loader2 className="h-10 w-10 animate-spin text-[#10377E] mx-auto mb-3" />
            <p className="text-sm font-semibold">Mengambil konten dari server...</p>
          </div>
        ) : (
          <>
            {/* SUB-MENU 1: BERITA LIST */}
            {activeTab === 'berita' && (
              beritaList.length === 0 ? (
                <div className="p-16 text-center text-gray-400">
                  <Newspaper className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm font-bold text-gray-500">Belum Ada Berita</p>
                  <p className="text-xs text-gray-400 mt-1">Silakan gunakan tombol "Seed Konten Percobaan" di atas atau buat berita perdana Anda.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-150">
                  {beritaList.map((item) => (
                    <div key={item.id_berita} className="p-5 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row gap-5 items-start">
                      
                      {/* Image Preview */}
                      {item.gambar_sampul ? (
                        <img 
                          src={item.gambar_sampul} 
                          alt={item.judul} 
                          referrerPolicy="no-referrer"
                          className="h-24 w-40 rounded-xl object-cover bg-gray-100 border border-gray-200 shrink-0" 
                        />
                      ) : (
                        <div className="h-24 w-40 rounded-xl bg-slate-100 border border-slate-200/60 flex flex-col items-center justify-center text-gray-400 shrink-0">
                          <Image className="h-5 w-5 mb-1" />
                          <span className="text-[9px] font-bold">Tanpa Sampul</span>
                        </div>
                      )}

                      {/* Content details */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Publication badge */}
                          {item.status_publikasi === 'Dipublikasikan' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-green-50 text-green-700 border border-green-200 uppercase">DIPUBLIKASIKAN</span>
                          )}
                          {item.status_publikasi === 'Draf' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200 uppercase">DRAF</span>
                          )}
                          {item.status_publikasi === 'Diarsipkan' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-100 text-slate-600 border border-slate-300 uppercase">DIARSIPKAN</span>
                          )}

                          <span className="text-[10px] text-gray-400 font-semibold">
                            ID: #{item.id_berita} • Oleh: {item.nama_pembuat || 'Admin'}
                          </span>
                          <span className="text-[10px] text-gray-400 font-semibold">
                            • {new Date(item.tanggal_publikasi).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}
                          </span>
                        </div>

                        <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">{item.judul}</h3>
                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{item.isi_konten}</p>

                        {/* Fast Status Change Actions */}
                        <div className="flex items-center gap-2.5 pt-1.5 border-t border-gray-100">
                          <span className="text-[10px] font-bold text-gray-400 uppercase">Ubah Status Publikasi:</span>
                          {item.status_publikasi !== 'Dipublikasikan' && (
                            <button
                              onClick={() => handleUpdateBeritaStatus(item.id_berita, 'Dipublikasikan')}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 text-green-700 bg-green-50 hover:bg-green-100 rounded border border-green-200 transition-colors"
                            >
                              <Send className="h-3 w-3" /> Publikasikan
                            </button>
                          )}
                          {item.status_publikasi !== 'Draf' && (
                            <button
                              onClick={() => handleUpdateBeritaStatus(item.id_berita, 'Draf')}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200 transition-colors"
                            >
                              <Archive className="h-3 w-3" /> Kembalikan ke Draf
                            </button>
                          )}
                          {item.status_publikasi !== 'Diarsipkan' && (
                            <button
                              onClick={() => handleUpdateBeritaStatus(item.id_berita, 'Diarsipkan')}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 text-slate-700 bg-slate-50 hover:bg-slate-100 rounded border border-slate-300 transition-colors"
                            >
                              <X className="h-3 w-3" /> Arsipkan
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Right Hand Controls */}
                      <div className="flex items-center gap-1.5 self-end md:self-center shrink-0">
                        <button
                          onClick={() => openEditModal('berita', item)}
                          className="p-2 text-[#10377E] hover:bg-[#10377E]/10 rounded-lg transition-colors border border-[#10377E]/10"
                          title="Sunting berita"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteBerita(item.id_berita, item.judul)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200"
                          title="Hapus berita"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )
            )}

            {/* SUB-MENU 2: FAQ LIST */}
            {activeTab === 'faq' && (
              faqList.length === 0 ? (
                <div className="p-16 text-center text-gray-400">
                  <HelpCircle className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm font-bold text-gray-500">Belum Ada FAQ</p>
                  <p className="text-xs text-gray-400 mt-1">Gunakan tombol "Seed Konten Percobaan" di atas atau tambahkan butir FAQ manual baru.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-150 text-gray-400 text-[10px] uppercase font-black tracking-wider">
                        <th className="py-3 px-5 w-16 text-center">Urutan</th>
                        <th className="py-3 px-5">Kategori</th>
                        <th className="py-3 px-5">Pertanyaan</th>
                        <th className="py-3 px-5">Jawaban Singkat</th>
                        <th className="py-3 px-5">Status</th>
                        <th className="py-3 px-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                      {faqList.map((item) => (
                        <tr key={item.id_faq} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-5 text-center font-mono font-bold text-gray-500">
                            {item.urutan_tampil}
                          </td>
                          <td className="py-3 px-5">
                            <span className="font-extrabold text-[#10377E] bg-[#10377E]/5 px-2.5 py-0.5 rounded border border-[#10377E]/10">
                              {item.kategori}
                            </span>
                          </td>
                          <td className="py-3 px-5 font-bold text-gray-900 max-w-xs truncate" title={item.pertanyaan}>
                            {item.pertanyaan}
                          </td>
                          <td className="py-3 px-5 text-gray-500 max-w-sm truncate" title={item.jawaban}>
                            {item.jawaban}
                          </td>
                          <td className="py-3 px-5">
                            {item.status_publikasi === 'Dipublikasikan' ? (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-green-50 text-green-700 border border-green-200">PUBLIK</span>
                            ) : (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">DRAF</span>
                            )}
                          </td>
                          <td className="py-3 px-5 text-right space-x-1">
                            <button
                              onClick={() => openEditModal('faq', item)}
                              className="inline-flex items-center p-1.5 text-blue-600 hover:bg-blue-50 border border-blue-100 rounded transition-colors"
                              title="Sunting FAQ"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteFaq(item.id_faq, item.pertanyaan)}
                              className="inline-flex items-center p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-100 rounded transition-colors"
                              title="Hapus FAQ"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {/* SUB-MENU 3: PANDUAN LIST */}
            {activeTab === 'panduan' && (
              panduanList.length === 0 ? (
                <div className="p-16 text-center text-gray-400">
                  <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm font-bold text-gray-500">Belum Ada Panduan</p>
                  <p className="text-xs text-gray-400 mt-1">Gunakan tombol "Seed Konten Percobaan" di atas atau tambahkan langkah panduan digital pendaftaran.</p>
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  {panduanList.map((item) => (
                    <div key={item.id_panduan} className="p-4 rounded-xl border border-gray-200 hover:border-[#10377E]/20 hover:bg-slate-50/20 transition-all space-y-3">
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="h-6 w-6 rounded bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center font-mono text-xs font-bold">
                            #{item.id_panduan}
                          </span>
                          <h3 className="text-sm font-extrabold text-gray-900">{item.judul}</h3>
                          
                          {item.status_publikasi === 'Dipublikasikan' ? (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-green-50 text-green-700 border border-green-200">PUBLIK</span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">DRAF</span>
                          )}
                        </div>

                        <span className="text-[10px] text-gray-400 font-medium">
                          Diperbarui: {new Date(item.tanggal_diperbarui).toLocaleString('id-ID', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'})}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{item.isi_konten}</p>

                      {/* Guide Attachment info */}
                      {item.lampiran && (
                        <div className="bg-slate-50 px-3 py-2 rounded border border-gray-200 flex items-center justify-between text-xs max-w-md">
                          <span className="text-[10px] text-gray-500 font-mono truncate mr-4">File: {item.lampiran}</span>
                          <a 
                            href={item.lampiran} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center gap-1 text-[10px] text-[#10377E] hover:underline font-extrabold shrink-0"
                          >
                            Buka Lampiran <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex justify-end gap-2 pt-1 border-t border-slate-50">
                        <button
                          onClick={() => openEditModal('panduan', item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#10377E] hover:bg-[#10377E]/10 border border-[#10377E]/10 px-3 py-1.5 rounded-lg"
                        >
                          <Edit2 className="h-3 w-3" /> Sunting
                        </button>
                        <button
                          onClick={() => handleDeletePanduan(item.id_panduan, item.judul)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-lg"
                        >
                          <Trash2 className="h-3 w-3" /> Hapus
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )
            )}
          </>
        )}

      </div>

      {/* Unified CRUD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
          
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-gray-200 overflow-hidden flex flex-col max-h-[90vh] animate-slideUp">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-200 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Globe className="h-4.5 w-4.5 text-amber-400" />
                {modalMode === 'tambah' ? 'Tambah' : 'Ubah'} Konten: {modalType.toUpperCase()}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="h-7 w-7 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveContent} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              
              {/* Form level errors */}
              {error && (
                <div className="p-3.5 bg-red-50 text-red-700 border border-red-200 rounded-xl font-medium flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* BERITA FIELDS */}
              {modalType === 'berita' && (
                <>
                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Judul Rilis Berita</label>
                    <input
                      type="text"
                      required
                      value={beritaJudul}
                      onChange={(e) => setBeritaJudul(e.target.value)}
                      placeholder="Masukkan judul rilis berita utama..."
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#10377E]/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Isi Konten Berita</label>
                    <textarea
                      required
                      rows={6}
                      value={beritaIsi}
                      onChange={(e) => setBeritaIsi(e.target.value)}
                      placeholder="Masukkan seluruh isi konten rilis berita secara detail di sini..."
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#10377E]/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Tautan Gambar Sampul (Opsional)</label>
                    <input
                      type="url"
                      value={beritaGambar}
                      onChange={(e) => setBeritaGambar(e.target.value)}
                      placeholder="https://images.unsplash.com/... atau URL gambar beresolusi tinggi"
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#10377E]/20"
                    />
                    <p className="text-[10px] text-gray-400">Rekomendasi aspek rasio lanskap (16:9) agar terlihat presisi di halaman luar.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Status Publikasi</label>
                    <select
                      value={beritaStatus}
                      onChange={(e) => setBeritaStatus(e.target.value as any)}
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    >
                      <option value="Draf">Draf (Disimpan Internal)</option>
                      <option value="Dipublikasikan">Dipublikasikan (Tersedia untuk Publik)</option>
                      <option value="Diarsipkan">Diarsipkan (Disembunyikan dari Publik)</option>
                    </select>
                  </div>
                </>
              )}

              {/* FAQ FIELDS */}
              {modalType === 'faq' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-black uppercase text-gray-400 tracking-wider">Kategori FAQ</label>
                      <select
                        value={faqKategori}
                        onChange={(e) => setFaqKategori(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                      >
                        <option value="Pendaftaran">Pendaftaran</option>
                        <option value="Syarat & Ketentuan">Syarat &amp; Ketentuan</option>
                        <option value="Kemitraan Sekolah">Kemitraan Sekolah</option>
                        <option value="Bantuan Biaya">Bantuan Biaya</option>
                        <option value="Lain-lain">Lain-lain</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-black uppercase text-gray-400 tracking-wider">Urutan Tampil (Prioritas)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={faqUrutan}
                        onChange={(e) => setFaqUrutan(e.target.value)}
                        placeholder="1"
                        className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Pertanyaan</label>
                    <input
                      type="text"
                      required
                      value={faqPertanyaan}
                      onChange={(e) => setFaqPertanyaan(e.target.value)}
                      placeholder="Contoh: Bagaimana syarat penukaran dokumen?"
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Jawaban Solutif</label>
                    <textarea
                      required
                      rows={5}
                      value={faqJawaban}
                      onChange={(e) => setFaqJawaban(e.target.value)}
                      placeholder="Masukkan penjelasan jawaban yang padat, ramah, dan mudah dipahami pendaftar..."
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Status Publikasi</label>
                    <select
                      value={faqStatus}
                      onChange={(e) => setFaqStatus(e.target.value as any)}
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    >
                      <option value="Draf">Draf (Disimpan Internal)</option>
                      <option value="Dipublikasikan">Dipublikasikan (Tersedia untuk Publik)</option>
                    </select>
                  </div>
                </>
              )}

              {/* PANDUAN FIELDS */}
              {modalType === 'panduan' && (
                <>
                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Judul Dokumen Panduan</label>
                    <input
                      type="text"
                      required
                      value={panduanJudul}
                      onChange={(e) => setPanduanJudul(e.target.value)}
                      placeholder="Masukkan tajuk panduan langkah operasional..."
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Isi Materi Panduan</label>
                    <textarea
                      required
                      rows={6}
                      value={panduanIsi}
                      onChange={(e) => setPanduanIsi(e.target.value)}
                      placeholder="Masukkan rincian langkah demi langkah atau persyaratan materi secara detail..."
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Tautan Lampiran Dokumen/PDF (Opsional)</label>
                    <input
                      type="text"
                      value={panduanLampiran}
                      onChange={(e) => setPanduanLampiran(e.target.value)}
                      placeholder="https://domain.com/panduan.pdf atau tautan unduhan berkas panduan"
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-black uppercase text-gray-400 tracking-wider">Status Publikasi</label>
                    <select
                      value={panduanStatus}
                      onChange={(e) => setPanduanStatus(e.target.value as any)}
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl"
                    >
                      <option value="Draf">Draf (Disimpan Internal)</option>
                      <option value="Dipublikasikan">Dipublikasikan (Tersedia untuk Publik)</option>
                    </select>
                  </div>
                </>
              )}

              {/* Modal buttons */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-gray-700 font-bold border border-gray-300 rounded-lg"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-black transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" /> Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 text-green-400" /> Simpan Perubahan
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}
