import { useState, FormEvent, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Calendar, Users, MapPin, Clock, BookOpen, AlertCircle, ArrowLeft, Send, Upload, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { PROGRAMS, programQuotas } from '../data';
import RegistrationForm from '../components/RegistrationForm';
import ProgramMap from '../components/ProgramMap';

function LocationQuotaBadges({ kuotaIkhwan, kuotaAkhwat }: { kuotaIkhwan: number; kuotaAkhwat: number }) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {kuotaIkhwan > 0 ? (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
          Ikhwan: {kuotaIkhwan}
        </span>
      ) : (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
          Ikhwan: Penuh
        </span>
      )}
      {kuotaAkhwat > 0 ? (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-pink-50 text-pink-700 border border-pink-100">
          Akhwat: {kuotaAkhwat}
        </span>
      ) : (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
          Akhwat: Penuh
        </span>
      )}
    </div>
  );
}

interface ProgramDetailProps {
  selectedProgramId?: string;
  onNavigate?: (view: string, tabIndex?: number) => void;
}

export default function ProgramDetail({ selectedProgramId, onNavigate }: ProgramDetailProps = {}) {
  const program = PROGRAMS.find((p) => p.id === selectedProgramId) || PROGRAMS[0];
  const quotaByLocation = programQuotas[program.id] || [];
  const totalQuota = quotaByLocation.reduce((sum, item) => sum + item.quota, 0);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);
  const [activeLocationIndex, setActiveLocationIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      setShowScrollIndicator(scrollHeight - scrollTop - clientHeight > 2);
    }
  };

  useEffect(() => {
    if (showQuotaModal) {
      const timer = setTimeout(() => {
        handleScroll();
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setShowScrollIndicator(false);
    }
  }, [showQuotaModal, quotaByLocation]);
  const [activeFormStep, setActiveFormStep] = useState(1);
  const [formData, setFormData] = useState({
    // I. Data Pilihan Program
    jenjangDaftar: 'SMP',
    
    // II. Data Diri
    fullName: '',
    nik: '',
    jenisKelamin: 'Laki-Laki',
    tempatLahir: '',
    tanggalLahir: '',
    kewarganegaraan: 'WNI',
    alamat: '',
    tinggalBersama: 'Orang Tua',
    anakKe: '',
    
    // III. Data Orang Tua (Ayah)
    ayahNama: '',
    ayahStatus: 'Hidup',
    ayahTempatLahir: '',
    ayahTanggalLahir: '',
    ayahKewarganegaraan: 'WNI',
    ayahAgama: 'Islam',
    ayahPhone: '',
    ayahEmail: '',
    ayahPekerjaan: 'Tidak Bekerja',
    ayahPendidikan: 'SMA/SMK/MA/Sederajat',
    ayahPenghasilan: '< 1 Juta',
    
    // III. Data Orang Tua (Ibu)
    ibuNama: '',
    ibuStatus: 'Hidup',
    ibuTempatLahir: '',
    ibuTanggalLahir: '',
    ibuKewarganegaraan: 'WNI',
    ibuAgama: 'Islam',
    ibuPhone: '',
    ibuEmail: '',
    ibuPekerjaan: 'Tidak Bekerja',
    ibuPendidikan: 'SMA/SMK/MA/Sederajat',
    ibuPenghasilan: '< 1 Juta',
    
    // IV. Data Sekolah
    nisn: '',
    schoolName: '',
    alamatSekolah: '',
    statusSekolah: 'Negeri',
    sistemPendidikan: 'Reguler',
    lamaBelajar: '',
    
    // V. Data Tambahan
    hobi: '',
    citaCita: '',
    achievements: '',
    hafalanAlquran: '',
    sertifikatName: '',
    
    // VI. Kesehatan
    riwayatPenyakit: '',
    lamaSakit: '',
    
    // VII. Dokumen
    fotoName: '',
    raportName: '',
    skkbName: '',
    sktmName: '',
    ktpOrtuName: '',
    suratSehatName: '',

    // legacy fallback field names to avoid any ts warning
    classLevel: 'SMP - Kelas 7',
    email: '',
    phone: '',
    parentIncome: 'Kurang dari Rp 1.500.000',
    notes: '',
  });
  const [successMsg, setSuccessMsg] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validateStep = (step: number) => {
    if (step === 1) {
      if (!formData.fullName.trim()) return 'Nama Lengkap wajib diisi';
      if (!formData.nik.trim()) return 'NIK wajib diisi';
      if (formData.nik.length !== 16) return 'NIK harus terdiri dari 16 digit';
      if (!formData.tempatLahir.trim()) return 'Tempat Lahir wajib diisi';
      if (!formData.tanggalLahir.trim()) return 'Tanggal Lahir wajib diisi';
      if (!formData.alamat.trim()) return 'Alamat wajib diisi';
      if (!formData.anakKe.trim()) return 'Kolom Anak Ke wajib diisi';
    } else if (step === 2) {
      if (!formData.ayahNama.trim()) return 'Nama Lengkap Ayah wajib diisi';
      if (!formData.ibuNama.trim()) return 'Nama Lengkap Ibu wajib diisi';
    } else if (step === 3) {
      if (!formData.nisn.trim()) return 'NISN wajib diisi';
      if (formData.nisn.length !== 10) return 'NISN harus terdiri dari 10 digit';
      if (!formData.schoolName.trim()) return 'Nama Sekolah wajib diisi';
      if (!formData.alamatSekolah.trim()) return 'Alamat Sekolah wajib diisi';
      if (!formData.lamaBelajar.trim()) return 'Lama Belajar wajib diisi';
    } else if (step === 5) {
      if (!formData.fotoName) return 'Foto wajib diunggah';
      if (!formData.raportName) return 'Raport wajib diunggah';
      if (!formData.skkbName) return 'SKKB wajib diunggah';
      if (!formData.sktmName) return 'SKTM wajib diunggah';
      if (!formData.ktpOrtuName) return 'KTP Orang Tua wajib diunggah';
      if (!formData.suratSehatName) return 'Surat Keterangan Sehat wajib diunggah';
    }
    return '';
  };

  const resetForm = () => {
    setIsRegistering(false);
    setSuccessMsg(false);
    setActiveFormStep(1);
    setValidationError('');
    setFormData({
      jenjangDaftar: program.category === 'Mahasiswa' ? 'S1' : 'SMP',
      fullName: '',
      nik: '',
      jenisKelamin: 'Laki-Laki',
      tempatLahir: '',
      tanggalLahir: '',
      kewarganegaraan: 'WNI',
      alamat: '',
      tinggalBersama: 'Orang Tua',
      anakKe: '',
      ayahNama: '',
      ayahStatus: 'Hidup',
      ayahTempatLahir: '',
      ayahTanggalLahir: '',
      ayahKewarganegaraan: 'WNI',
      ayahAgama: 'Islam',
      ayahPhone: '',
      ayahEmail: '',
      ayahPekerjaan: 'Tidak Bekerja',
      ayahPendidikan: 'SMA/SMK/MA/Sederajat',
      ayahPenghasilan: '< 1 Juta',
      ibuNama: '',
      ibuStatus: 'Hidup',
      ibuTempatLahir: '',
      ibuTanggalLahir: '',
      ibuKewarganegaraan: 'WNI',
      ibuAgama: 'Islam',
      ibuPhone: '',
      ibuEmail: '',
      ibuPekerjaan: 'Tidak Bekerja',
      ibuPendidikan: 'SMA/SMK/MA/Sederajat',
      ibuPenghasilan: '< 1 Juta',
      nisn: '',
      schoolName: '',
      alamatSekolah: '',
      statusSekolah: 'Negeri',
      sistemPendidikan: 'Reguler',
      lamaBelajar: '',
      hobi: '',
      citaCita: '',
      achievements: '',
      hafalanAlquran: '',
      sertifikatName: '',
      riwayatPenyakit: '',
      lamaSakit: '',
      fotoName: '',
      raportName: '',
      skkbName: '',
      sktmName: '',
      ktpOrtuName: '',
      suratSehatName: '',
      classLevel: 'SMP - Kelas 7',
      email: '',
      phone: '',
      parentIncome: 'Kurang dari Rp 1.500.000',
      notes: '',
    });
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const error = validateStep(activeFormStep);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError('');
    if (activeFormStep < 5) {
      setActiveFormStep(activeFormStep + 1);
    } else {
      setSuccessMsg(true);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20" id="program-detail-view">
      
      {/* Back Button Bar */}
      <div className="sticky top-20 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 py-2.5 shadow-sm" id="program-detail-back-bar">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              if (onNavigate) {
                let tabIndex = 0;
                if (program.category === 'Mahasiswa') {
                  tabIndex = 1;
                } else if (program.category === 'Beasiswa Hafidz') {
                  tabIndex = 2;
                }
                onNavigate('program', tabIndex);
              }
            }}
            className="inline-flex items-center gap-2.5 rounded-full border border-gray-200 pl-1.5 pr-4 py-1.5 text-xs sm:text-sm font-bold text-[#10377E] bg-white hover:bg-slate-50 hover:border-gray-300 hover:shadow-xs transition-all cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center justify-center h-7 w-7 rounded-full bg-[#10377E] text-white transition-transform group-hover:-translate-x-0.5">
              <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
            </div>
            <span>Kembali ke {program.title}</span>
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative bg-[#10377E] text-white py-20 overflow-hidden" id="program-detail-hero">
        <div className="absolute inset-0 opacity-15">
          <img
            src={program.image}
            alt={program.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#10377E] to-transparent"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <span className="inline-block px-3 py-1 bg-[#FDB72B] text-[#10377E] text-xs font-extrabold uppercase rounded-full shadow-xs">
            {program.category === 'Beasiswa Hafidz' ? 'BEASISWA HAFIDZ' : `BEASISWA ${program.category.toUpperCase()}`}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-3xl">
            {program.title}
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            {program.description}
          </p>
          <div>
            <button
              onClick={() => setIsRegistering(true)}
              className="inline-flex items-center justify-center rounded-xl bg-[#FDB72B] px-6 py-3 text-sm font-bold text-[#10377E] shadow-md hover:bg-[#e09f1b] transition-all cursor-pointer"
            >
              Daftar Sekarang
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Tentang & Persyaratan */}
          <div className="lg:col-span-8 space-y-8 order-last lg:order-first">
            
            {/* Tentang Program */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6" id="tentang-program-card">
              <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
                <div className="h-2 w-6 bg-[#FDB72B] rounded-full"></div>
                <h2 className="font-display text-xl font-extrabold text-[#10377E]">
                  Tentang Program
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                <div className="space-y-4">
                  <h3 className="font-bold text-[#10377E] text-xs uppercase tracking-wider">
                    Tujuan Utama
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shrink-0 mt-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="text-gray-600 leading-relaxed">
                        Meningkatkan akses pendidikan berkualitas bagi keluarga prasejahtera agar siswa tetap dapat melanjutkan studi tanpa hambatan ekonomi.
                      </span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shrink-0 mt-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="text-gray-600 leading-relaxed">
                        Membina karakter kepemimpinan yang mandiri, disiplin, berintegritas, dan berlandaskan nilai-nilai luhur Islami.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-[#10377E] text-xs uppercase tracking-wider">
                    Target Penerima
                  </h3>
                  <ul className="space-y-3">
                    {program.id === 'beasiswa-mahasiswa' ? (
                      <li className="flex items-start space-x-3">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[#10377E] shrink-0 mt-0.5">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="text-gray-600 leading-relaxed">
                          Mahasiswa aktif semester 5–8 yang berprestasi dan memiliki keterbatasan ekonomi, dengan semangat menyelesaikan pendidikan serta mengabdi kepada masyarakat.
                        </span>
                      </li>
                    ) : program.id === 'beasiswa-mahasiswa-stai-dt' ? (
                      <li className="flex items-start space-x-3">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[#10377E] shrink-0 mt-0.5">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="text-gray-600 leading-relaxed">
                          Lulusan SMA/SMK/MA atau sederajat yang memiliki semangat untuk melanjutkan pendidikan ke jenjang perguruan tinggi.
                        </span>
                      </li>
                    ) : (
                      <>
                        <li className="flex items-start space-x-3">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[#10377E] shrink-0 mt-0.5">
                            <Check className="h-3 w-3" />
                          </span>
                          <span className="text-gray-600 leading-relaxed">
                            Siswa aktif tingkat SMP/MTs sederajat yang berprestasi namun mengalami kendala biaya pendidikan.
                          </span>
                        </li>
                        <li className="flex items-start space-x-3">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[#10377E] shrink-0 mt-0.5">
                            <Check className="h-3 w-3" />
                          </span>
                          <span className="text-gray-600 leading-relaxed">
                            Siswa aktif tingkat SMA/MA sederajat yang memiliki tekad kuat untuk terus belajar dan mengabdi di masyarakat.
                          </span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Persyaratan Beasiswa */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6" id="persyaratan-section">
              <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
                <div className="h-2 w-6 bg-[#FDB72B] rounded-full"></div>
                <h2 className="font-display text-xl font-extrabold text-[#10377E]">
                  Persyaratan Beasiswa
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {program.requirements.map((req, idx) => {
                  const [title, desc] = req.split(':');
                  return (
                    <div 
                      key={idx} 
                      className="p-4 rounded-lg bg-gray-50 border border-slate-200 flex items-start space-x-4 hover:border-[#10377E]/10 transition-colors"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#10377E] text-[#FDB72B] shrink-0">
                        <Check className="h-3.5 w-3.5 font-bold" />
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-[#10377E]">
                          {title}
                        </h4>
                        {desc && (
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                            {desc.trim()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lokasi Implementasi Program */}
            {quotaByLocation.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6" id="lokasi-implementasi-section">
                <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
                  <div className="h-2 w-6 bg-[#FDB72B] rounded-full"></div>
                  <h2 className="font-display text-xl font-extrabold text-[#10377E]">
                    Lokasi Implementasi Program
                  </h2>
                </div>                 <div className="bg-[#F5F7FF] rounded-xl p-5 sm:p-6" id="lokasi-implementasi-container">
                  {program.id === 'beasiswa-pelajar' || program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school' ? (
                    <div className="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start space-y-6 lg:space-y-0">
                      {/* KOLOM KIRI (Daftar Kartu Lokasi - lebih lebar) */}
                      <div className="lg:col-span-7 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {quotaByLocation.map((item, idx) => {
                            const isActive = activeLocationIndex === idx;

                            return (
                              <div 
                                key={idx} 
                                onClick={() => setActiveLocationIndex(idx)}
                                className={`relative rounded-xl p-4 border transition-all duration-300 ease-out flex items-center justify-between shadow-xs ${
                                  isActive
                                    ? 'border-[#10377E] bg-blue-50/50 ring-2 ring-[#10377E]/15 shadow-sm translate-y-[-2px] cursor-pointer'
                                    : 'bg-white border-slate-100 hover:border-[#10377E]/30 hover:shadow-md hover:translate-y-[-4px] cursor-pointer'
                                }`}
                              >
                                {/* Prominent Gold Badge Sequence Number */}
                                <div className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FDB72B] text-[#10377E] text-[10px] font-black shadow-xs border border-white z-10">
                                  {idx + 1}
                                </div>

                                <div className="pl-2 flex-1">
                                  <span className="block font-bold text-sm text-[#10377E] leading-snug">
                                    {item.location}
                                  </span>
                                  <span className="text-[11px] text-gray-500 font-semibold block">
                                    Kuota: {(program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school') && item.quota === 0 ? 'Menunggu Data' : (item.quota > 0 ? `${item.quota} Peserta` : 'Penuh')}
                                  </span>
                                  <LocationQuotaBadges kuotaIkhwan={item.kuotaIkhwan} kuotaAkhwat={item.kuotaAkhwat} />
                                </div>

                                {/* Chevron Icon indicating interactivity */}
                                <ChevronRight 
                                  className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                                    isActive ? 'text-[#10377E] translate-x-1' : 'text-slate-300 group-hover:text-[#10377E]'
                                  }`} 
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* KOLOM KANAN (Peta - lebih sempit, STICKY) */}
                      <div className="lg:col-span-5 lg:sticky lg:top-36 lg:z-30 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                          <div>
                            <h3 className="font-display text-sm font-black text-[#10377E] leading-tight">
                              Lokasi di Peta
                            </h3>
                            <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                              Klik salah satu kartu di kiri atau pin di peta untuk focus ke lokasi tertentu
                            </p>
                          </div>
                          {activeLocationIndex !== null && program.id !== 'beasiswa-adzkia-islamic-school' && (
                            <button
                              onClick={() => setActiveLocationIndex(null)}
                              className="text-xs font-bold text-[#10377E] bg-white hover:bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 shadow-xs transition-colors cursor-pointer"
                            >
                              Lihat Semua
                            </button>
                          )}
                        </div>
                        <ProgramMap 
                          height="420px" 
                          activeLocationIndex={activeLocationIndex}
                          onActiveLocationChange={setActiveLocationIndex}
                          programId={program.id}
                        />
                      </div>
                    </div>
                  ) : (
                    /* Default layout for other programs */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {quotaByLocation.map((item, idx) => (
                        <div 
                          key={idx} 
                          className="relative bg-white rounded-xl p-4 border border-slate-100 shadow-xs flex items-center justify-between"
                        >
                          {/* Prominent Gold Badge Sequence Number */}
                          <div className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FDB72B] text-[#10377E] text-[10px] font-black shadow-xs border border-white z-10">
                            {idx + 1}
                          </div>

                          <div className="pl-2 flex-1">
                            <span className="block font-bold text-sm text-[#10377E] leading-snug">
                              {item.location}
                            </span>
                            <span className="text-[11px] text-gray-500 font-semibold block">
                              Kuota: {(program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school') && item.quota === 0 ? 'Menunggu Data' : (item.quota > 0 ? `${item.quota} Peserta` : 'Penuh')}
                            </span>
                            <LocationQuotaBadges kuotaIkhwan={item.kuotaIkhwan} kuotaAkhwat={item.kuotaAkhwat} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Ringkasan Program Card */}
          <div className="lg:col-span-4 order-first lg:order-last lg:sticky lg:top-36 lg:z-30" id="ringkasan-program-column">
            <div className="bg-[#10377E] text-white rounded-xl shadow-md border border-[#10377E] overflow-hidden">
              <div className="p-6 border-b border-white/10">
                <h3 className="font-display text-lg font-bold text-[#FDB72B] uppercase tracking-wider">
                  Ringkasan Program
                </h3>
              </div>
              <div className="p-6 space-y-6 text-sm">
                
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <BookOpen className="h-4 w-4 text-[#FDB72B]" />
                    <span>Jenjang</span>
                  </div>
                  <span className="font-bold">{program.jenjang}</span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <Calendar className="h-4 w-4 text-[#FDB72B]" />
                    <span>Kategori</span>
                  </div>
                  <span className="font-bold">Pendidikan</span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <Clock className="h-4 w-4 text-[#FDB72B]" />
                    <span>Durasi</span>
                  </div>
                  <span className="font-bold">{program.durasi}</span>
                </div>

                <div 
                  onClick={() => setShowQuotaModal(true)}
                  className="flex items-center justify-between border-b border-white/10 pb-4 cursor-pointer hover:bg-white/5 px-2 -mx-2 rounded-lg transition-all duration-200 group"
                  id="kuota-row-interactive"
                  title="Klik untuk melihat rincian kuota per lokasi"
                >
                  <div className="flex items-center space-x-3 text-gray-300">
                    <Users className="h-4 w-4 text-[#FDB72B]" />
                    <span>Kuota</span>
                  </div>
                  <span className="font-bold flex items-center gap-1 text-white">
                    {`${totalQuota} Peserta`}
                    <ChevronRight className="h-4 w-4 text-[#FDB72B] group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <MapPin className="h-4 w-4 text-[#FDB72B]" />
                    <span>Lokasi</span>
                  </div>
                  <span className="font-bold">{program.lokasi}</span>
                </div>

                <div className="flex items-center justify-between pb-2">
                  <div className="flex items-center space-x-3 text-gray-300">
                    <AlertCircle className="h-4 w-4 text-[#FDB72B]" />
                    <span>Status</span>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold shadow-xs">
                    {program.status}
                  </span>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => setIsRegistering(true)}
                    className="w-full flex items-center justify-center rounded-xl bg-[#FDB72B] py-3 px-4 text-sm font-bold text-[#10377E] hover:bg-[#e09f1b] transition-all cursor-pointer shadow-md"
                  >
                    Daftar Sekarang
                  </button>
                  <span className="block text-[11px] text-gray-400 text-center mt-3">
                    Batas pendaftaran: 15 Desember 2027
                  </span>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Centered Registration Modal Panel */}
      <AnimatePresence>
        {isRegistering && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10" id="pendaftaran-modal">
            {/* Overlay Backdrop with Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRegistering(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-100 z-10"
            >
              {/* Sticky Header */}
              <div className="bg-[#10377E] px-6 py-5 text-white flex items-center justify-between shrink-0 border-b border-white/10 shadow-sm">
                <div>
                  <h3 className="text-base sm:text-lg font-bold font-display text-[#FDB72B] tracking-wide uppercase">
                    Formulir Pendaftaran Beasiswa
                  </h3>
                  <p className="text-xs text-blue-100/90 mt-1">Lengkapi instrumen formulir target di bawah ini</p>
                </div>
                <button
                  onClick={() => setIsRegistering(false)}
                  className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white hover:text-[#FDB72B] focus:outline-none cursor-pointer transition-all active:scale-95"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              </div>

              {/* Registration Form (Scrollable body) */}
              <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50/50 pb-36">
                <RegistrationForm program={program} onClose={() => setIsRegistering(false)} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quota Detail Popover / Modal */}
      <AnimatePresence>
        {showQuotaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-x-hidden overflow-y-auto" id="quota-detail-modal">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQuotaModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col overflow-hidden z-10 border border-slate-100"
            >
              {/* Header */}
              <div className="bg-[#10377E] text-white px-6 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-[#FDB72B]" />
                  <h3 className="text-base sm:text-lg font-bold font-display text-[#FDB72B]">
                    Rincian Kuota per Lokasi
                  </h3>
                </div>
                <button
                  onClick={() => setShowQuotaModal(false)}
                  className="text-white hover:text-[#FDB72B] focus:outline-none cursor-pointer transition-colors p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Relative Scrollable Wrapper */}
              <div className="relative flex-1 flex flex-col min-h-0">
                {/* Body Content */}
                <div 
                  ref={scrollRef}
                  onScroll={handleScroll}
                  className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-4 pb-10"
                >
                  <div className="text-xs text-slate-500 font-medium leading-relaxed">
                    Berikut adalah rincian kapasitas/kuota penerima manfaat Program Beasiswa di masing-masing lokasi:
                  </div>

                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-slate-50">
                    {quotaByLocation.map((item) => (
                      <div 
                        key={item.location} 
                        className={`flex items-center justify-between px-4 py-3 transition-colors ${
                          (program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school') && item.quota === 0
                            ? 'bg-blue-50/20 hover:bg-blue-50/40 text-slate-700'
                            : item.quota === 0 
                              ? 'bg-rose-50/40 text-slate-400' 
                              : 'bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className={`h-2.5 w-2.5 rounded-full ${
                            (program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school') && item.quota === 0
                              ? 'bg-blue-500 animate-pulse'
                              : item.quota === 0 
                                ? 'bg-rose-400' 
                                : 'bg-emerald-500'
                          }`} />
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm">{item.location}</span>
                            <LocationQuotaBadges kuotaIkhwan={item.kuotaIkhwan} kuotaAkhwat={item.kuotaAkhwat} />
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {(program.id === 'beasiswa-mahasiswa' || program.id === 'beasiswa-adzkia-islamic-school') && item.quota === 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-blue-50 text-[#10377E] border border-blue-100">
                              Menunggu Data
                            </span>
                          ) : item.quota === 0 ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-rose-100 text-rose-700 uppercase tracking-wider">
                              Penuh
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {item.quota} Kursi
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom gradient indicator shadow */}
                {showScrollIndicator && (
                  <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-10 transition-all duration-300" />
                )}
              </div>

              {/* Footer summary */}
              <div className="bg-white px-6 py-4 border-t border-slate-100 shrink-0 flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Kapasitas Terbuka:</span>
                <span className="text-sm font-bold text-[#10377E]">
                  {`${totalQuota} Peserta`}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
