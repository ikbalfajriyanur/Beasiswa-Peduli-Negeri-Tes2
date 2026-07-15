import { useState, FormEvent, useEffect, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, AlertCircle, Upload, Send, ChevronRight, ChevronLeft, Download, ChevronDown, Search, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { PROGRAMS, programQuotas } from '../data';

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
  className?: string;
}

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  hasError?: boolean;
}

function CustomDropdown({
  value,
  onChange,
  options,
  placeholder = '-- Pilih --',
  disabled = false,
  className = '',
  required = false,
  hasError = false
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between rounded-xl border focus:outline-none bg-white text-left ${
          hasError
            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E]'
        } ${
          disabled ? 'bg-slate-100/60 text-slate-400 cursor-not-allowed' : 'text-gray-700 cursor-pointer font-semibold'
        } ${className}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 ml-2 flex-shrink-0 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-[240px] overflow-y-auto custom-scrollbar">
          <ul className="py-1">
            {options.map((opt, index) => {
              const isSelected = opt.value === value;
              return (
                <li key={index}>
                  <button
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 text-xs font-semibold border-b border-gray-50 last:border-0 ${
                      isSelected
                        ? 'bg-[#10377E] text-white'
                        : opt.disabled
                        ? 'text-gray-400 cursor-not-allowed bg-slate-50'
                        : 'text-gray-700 hover:bg-slate-100 cursor-pointer'
                    } ${opt.className || ''}`}
                  >
                    {opt.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

const STATIC_SCHOOLS = [
  { sekolah: "SMPN 29 BANDUNG", npsn: "20219141", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 1 BANDUNG", npsn: "20219139", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 2 BANDUNG", npsn: "20219143", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 3 BANDUNG", npsn: "20219144", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 4 BANDUNG", npsn: "20219145", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 5 BANDUNG", npsn: "20219146", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 6 BANDUNG", npsn: "20219147", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 7 BANDUNG", npsn: "20219148", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 8 BANDUNG", npsn: "20219149", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 9 BANDUNG", npsn: "20219124", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 10 BANDUNG", npsn: "20219125", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 1 BANDUNG", npsn: "20219616", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 2 BANDUNG", npsn: "20219617", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 3 BANDUNG", npsn: "20219618", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 4 BANDUNG", npsn: "20219619", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 5 BANDUNG", npsn: "20219620", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 8 BANDUNG", npsn: "20219623", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 19 BANDUNG", npsn: "20219612", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAN 20 BANDUNG", npsn: "20219613", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMK DAARUT TAUHIID BANDUNG", npsn: "20252583", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMP DAARUT TAUHIID BANDUNG", npsn: "20219150", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMAS DAARUT TAUHIID BANDUNG", npsn: "20219650", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMP ISLAM AL-AZHAR 36 BANDUNG", npsn: "60724838", kabupaten_kota: "Kota Bandung" },
  { sekolah: "SMPN 4 TANGERANG SELATAN", npsn: "20608518", kabupaten_kota: "Kota Tangerang Selatan" },
  { sekolah: "SMAN 1 TANGERANG SELATAN", npsn: "20608511", kabupaten_kota: "Kota Tangerang Selatan" },
  { sekolah: "SMP ADZKIA ISLAMIC SCHOOL", npsn: "20613768", kabupaten_kota: "Kota Tangerang Selatan" },
  { sekolah: "SMA ADZKIA ISLAMIC SCHOOL", npsn: "20613769", kabupaten_kota: "Kota Tangerang Selatan" },
  { sekolah: "SMPN 1 JAKARTA", npsn: "20100201", kabupaten_kota: "Kota Jakarta Pusat" },
  { sekolah: "SMAN 1 JAKARTA", npsn: "20102561", kabupaten_kota: "Kota Jakarta Pusat" },
  { sekolah: "SMPN 1 PALEMBANG", npsn: "10603770", kabupaten_kota: "Kota Palembang" },
  { sekolah: "SMAN 1 PALEMBANG", npsn: "10603771", kabupaten_kota: "Kota Palembang" }
];

interface RegistrationFormProps {
  program: typeof PROGRAMS[0];
  onClose: () => void;
}

export default function RegistrationForm({ program, onClose }: RegistrationFormProps) {
  const [activeFormStep, setActiveFormStep] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (topRef.current) {
      let parent = topRef.current.parentElement;
      while (parent) {
        if (parent.classList.contains('overflow-y-auto') || parent.scrollHeight > parent.clientHeight) {
          parent.scrollTop = 0;
          break;
        }
        parent = parent.parentElement;
      }
    }
  }, [activeFormStep]);

  const [successMsg, setSuccessMsg] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [showRestorePrompt, setShowRestorePrompt] = useState(false);
  const [savedDraft, setSavedDraft] = useState<any>(null);

  // Cascading Address States for Indonesia administrative data
  const [provinces, setProvinces] = useState<any[]>([]);
  const [regencies, setRegencies] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [villages, setVillages] = useState<any[]>([]);

  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingRegencies, setLoadingRegencies] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingVillages, setLoadingVillages] = useState(false);

  // Cascading Address States for School
  const [schoolRegencies, setSchoolRegencies] = useState<any[]>([]);
  const [schoolDistricts, setSchoolDistricts] = useState<any[]>([]);
  const [schoolVillages, setSchoolVillages] = useState<any[]>([]);

  const [loadingSchoolRegencies, setLoadingSchoolRegencies] = useState(false);
  const [loadingSchoolDistricts, setLoadingSchoolDistricts] = useState(false);
  const [loadingSchoolVillages, setLoadingSchoolVillages] = useState(false);

  const locations = programQuotas[program.id] || [];
  const initialLokasi = locations.length === 1 ? locations[0].location : '';

  const [formData, setFormData] = useState({
    // I. Data Pilihan Program
    jenjangDaftar: program.category === 'Mahasiswa' ? 'S1' : 'SMP',
    pilihanLokasi: '',
    
    // II. Data Diri
    fullName: '',
    nik: '',
    jenisKelamin: '',
    tempatLahir: '',
    tanggalLahir: '',
    kewarganegaraan: 'WNI',
    alamat: '',
    alamatProvinsiId: '',
    alamatProvinsiName: '',
    alamatKabupatenId: '',
    alamatKabupatenName: '',
    alamatKecamatanId: '',
    alamatKecamatanName: '',
    alamatKelurahanId: '',
    alamatKelurahanName: '',
    alamatDetail: '',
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
    
    // Beasiswa Pelajar custom school fields
    jenjangSekolah: '',
    kelasSekolah: '',
    npsn: '',
    schoolAlamatProvinsiId: '',
    schoolAlamatProvinsiName: '',
    schoolAlamatKabupatenId: '',
    schoolAlamatKabupatenName: '',
    schoolAlamatKecamatanId: '',
    schoolAlamatKecamatanName: '',
    schoolAlamatKelurahanId: '',
    schoolAlamatKelurahanName: '',
    schoolAlamatDetail: '',
    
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
    
    // VIII. Kondisi Ekonomi
    kepemilikanRumah: '',
    dayaListrik: '',
    sumberAir: '',
    penghasilanGabungan: '',
    tanggunganAnak: '',
    
    penghasilanTambahanNama: '',
    penghasilanTambahanJumlah: '',
    tanggunganKeluarga: '',
    dukunganDanaPendidikan: '',
    dukunganDanaPendidikanLainnya: '',
    statusRumah: '',
    statusRumahLainnya: '',
    kondisiRumah: '',
    luasBangunan: '',
    luasTanah: '',
    kelengkapanRumah: {
      kamarTidur: { checked: false, jumlah: 0 },
      ruangTamu: { checked: false, jumlah: 0 },
      ruangMakan: { checked: false, jumlah: 0 },
      wc: { checked: false, jumlah: 0 },
      mobil: { checked: false, jumlah: 0 },
      motor: { checked: false, jumlah: 0 },
      komputerLaptop: { checked: false, jumlah: 0 },
      tv: { checked: false, jumlah: 0 },
      kulkas: { checked: false, jumlah: 0 },
      mesinCuci: { checked: false, jumlah: 0 },
      radio: { checked: false, jumlah: 0 },
      teleponHp: { checked: false, jumlah: 0 },
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locationResetWarning, setLocationResetWarning] = useState(false);

  const handleJenisKelaminChange = (val: string) => {
    let updatedLocation = formData.pilihanLokasi;
    let warning = false;

    if (formData.pilihanLokasi) {
      const selectedLocation = locations.find((loc) => loc.location === formData.pilihanLokasi);
      if (selectedLocation) {
        const quotaForNewGender = val === 'Laki-Laki' ? selectedLocation.kuotaIkhwan : selectedLocation.kuotaAkhwat;
        if (quotaForNewGender <= 0) {
          updatedLocation = '';
          warning = true;
        }
      }
    }

    setLocationResetWarning(warning);
    setFormData((prev) => ({
      ...prev,
      jenisKelamin: val,
      pilihanLokasi: updatedLocation,
    }));

    setErrors((prev) => {
      const nextErrors = { ...prev };
      delete nextErrors.jenisKelamin;
      if (updatedLocation) {
        delete nextErrors.pilihanLokasi;
      }
      return nextErrors;
    });
  };

  const checkFieldIsValid = (key: string) => {
    const val = formData[key as keyof typeof formData];
    if (key === 'kelengkapanRumah') {
      const items = Object.values(val || {});
      const hasChecked = items.some((item: any) => item?.checked);
      if (!hasChecked) return false;
      const invalid = items.some((item: any) => item?.checked && (!item.jumlah || Number(item.jumlah) <= 0));
      return !invalid;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return false;
      if (key === 'nik' && trimmed.length !== 16) return false;
      if (key === 'nisn' && trimmed.length !== 10) return false;
      if (key === 'npsn' && trimmed.length !== 8) return false;
      if ((key === 'luasBangunan' || key === 'luasTanah') && Number(trimmed) <= 0) return false;
      if (key === 'tanggunganKeluarga' && (trimmed === '' || Number(trimmed) < 0)) return false;
      return true;
    }
    return !!val;
  };

  const getStepErrors = (step: number) => {
    const stepErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.jenisKelamin) stepErrors.jenisKelamin = 'Jenis Kelamin wajib dipilih';
      if (!formData.pilihanLokasi) stepErrors.pilihanLokasi = 'Lokasi Pendaftaran wajib diisi';
      if (!formData.fullName.trim()) stepErrors.fullName = 'Nama Lengkap wajib diisi';
      if (!formData.nik.trim()) {
        stepErrors.nik = 'NIK wajib diisi';
      } else if (formData.nik.length !== 16) {
        stepErrors.nik = 'NIK harus terdiri dari 16 digit';
      }
      if (!formData.tempatLahir.trim()) stepErrors.tempatLahir = 'Tempat Lahir wajib diisi';
      if (!formData.tanggalLahir.trim()) stepErrors.tanggalLahir = 'Tanggal Lahir wajib diisi';
      if (!formData.alamatProvinsiId) stepErrors.alamatProvinsiId = 'Provinsi wajib dipilih';
      if (!formData.alamatKabupatenId) stepErrors.alamatKabupatenId = 'Kabupaten/Kota wajib dipilih';
      if (!formData.alamatKecamatanId) stepErrors.alamatKecamatanId = 'Kecamatan wajib dipilih';
      if (!formData.alamatKelurahanId) stepErrors.alamatKelurahanId = 'Desa/Kelurahan wajib dipilih';
      if (!formData.alamatDetail.trim()) stepErrors.alamatDetail = 'Detail Alamat wajib diisi';
      if (!formData.anakKe.trim()) stepErrors.anakKe = 'Kolom Anak Ke wajib diisi';
    } else if (step === 2) {
      if (!formData.ayahNama.trim()) stepErrors.ayahNama = 'Nama Lengkap Ayah wajib diisi';
      if (!formData.ibuNama.trim()) stepErrors.ibuNama = 'Nama Lengkap Ibu wajib diisi';
    } else if (step === 3) {
      if (!formData.statusRumah) {
        stepErrors.statusRumah = 'Status Kepemilikan Rumah wajib dipilih';
      }
      if (formData.statusRumah === 'Lainnya' && !formData.statusRumahLainnya.trim()) {
        stepErrors.statusRumahLainnya = 'Status Rumah Lainnya wajib diisi';
      }
      if (!formData.kondisiRumah) {
        stepErrors.kondisiRumah = 'Kondisi Rumah wajib dipilih';
      }
      if (!formData.luasBangunan || Number(formData.luasBangunan) <= 0) {
        stepErrors.luasBangunan = 'Luas Bangunan wajib diisi dengan angka positif';
      }
      if (!formData.luasTanah || Number(formData.luasTanah) <= 0) {
        stepErrors.luasTanah = 'Luas Tanah wajib diisi dengan angka positif';
      }
      if (formData.tanggunganKeluarga === '' || Number(formData.tanggunganKeluarga) < 0) {
        stepErrors.tanggunganKeluarga = 'Jumlah Tanggungan Keluarga wajib diisi';
      }
      if (!formData.tanggunganAnak || Number(formData.tanggunganAnak) < 0) {
        stepErrors.tanggunganAnak = 'Jumlah Tanggungan Anak wajib diisi';
      }
      if (!formData.penghasilanGabungan) {
        stepErrors.penghasilanGabungan = 'Penghasilan Gabungan Orang Tua wajib dipilih';
      }
      if (!formData.dayaListrik) {
        stepErrors.dayaListrik = 'Daya Listrik Rumah wajib dipilih';
      }
      if (!formData.sumberAir) {
        stepErrors.sumberAir = 'Sumber Air Bersih wajib dipilih';
      }
      if (!formData.dukunganDanaPendidikan) {
        stepErrors.dukunganDanaPendidikan = 'Dukungan Dana Pendidikan wajib dipilih';
      } else if (formData.dukunganDanaPendidikan === 'Lainnya' && !formData.dukunganDanaPendidikanLainnya.trim()) {
        stepErrors.dukunganDanaPendidikanLainnya = 'Keterangan dukungan dana pendidikan lainnya wajib diisi';
      }
      
      const kelengkapanVals = Object.values(formData.kelengkapanRumah || {});
      const hasChecked = kelengkapanVals.some((item: any) => item?.checked);
      if (!hasChecked) {
        stepErrors.kelengkapanRumah = 'Minimal pilih salah satu kelengkapan rumah';
      } else {
        const hasInvalidQty = kelengkapanVals.some((item: any) => item?.checked && (!item.jumlah || Number(item.jumlah) <= 0));
        if (hasInvalidQty) {
          stepErrors.kelengkapanRumah = 'Jumlah untuk barang yang dipilih wajib diisi';
        }
      }
    } else if (step === 4) {
      if (program.category === 'Pelajar' || program.category === 'Beasiswa Hafidz') {
        if (!formData.schoolName.trim()) stepErrors.schoolName = 'Nama Sekolah wajib diisi';
        if (!formData.jenjangSekolah) stepErrors.jenjangSekolah = 'Jenjang wajib dipilih';
        if (!formData.statusSekolah) stepErrors.statusSekolah = 'Status Sekolah wajib dipilih';
        if (!formData.kelasSekolah) stepErrors.kelasSekolah = 'Kelas wajib dipilih';
        if (!formData.nisn.trim()) {
          stepErrors.nisn = 'NISN wajib diisi';
        } else if (formData.nisn.length !== 10) {
          stepErrors.nisn = 'NISN harus terdiri dari 10 digit';
        }
        if (!formData.npsn.trim()) {
          stepErrors.npsn = 'NPSN wajib diisi';
        } else if (formData.npsn.length !== 8) {
          stepErrors.npsn = 'NPSN harus terdiri dari 8 digit';
        }
        if (!formData.schoolAlamatProvinsiId) stepErrors.schoolAlamatProvinsiId = 'Provinsi Sekolah wajib dipilih';
        if (!formData.schoolAlamatKabupatenId) stepErrors.schoolAlamatKabupatenId = 'Kabupaten/Kota Sekolah wajib dipilih';
        if (!formData.schoolAlamatKecamatanId) stepErrors.schoolAlamatKecamatanId = 'Kecamatan Sekolah wajib dipilih';
        if (!formData.schoolAlamatKelurahanId) stepErrors.schoolAlamatKelurahanId = 'Desa/Kelurahan Sekolah wajib dipilih';
        if (!formData.schoolAlamatDetail.trim()) stepErrors.schoolAlamatDetail = 'Detail Alamat Sekolah wajib diisi';
      } else {
        if (!formData.nisn.trim()) {
          stepErrors.nisn = 'NISN wajib diisi';
        } else if (formData.nisn.length !== 10) {
          stepErrors.nisn = 'NISN harus terdiri dari 10 digit';
        }
        if (!formData.schoolName.trim()) stepErrors.schoolName = 'Nama Sekolah wajib diisi';
        if (!formData.alamatSekolah.trim()) stepErrors.alamatSekolah = 'Alamat Sekolah wajib diisi';
        if (!formData.lamaBelajar.trim()) stepErrors.lamaBelajar = 'Lama Belajar wajib diisi';
      }
    } else if (step === 6) {
      if (!formData.fotoName) stepErrors.fotoName = 'Foto wajib diunggah';
      if (!formData.raportName) stepErrors.raportName = 'Raport wajib diunggah';
      if (!formData.skkbName) stepErrors.skkbName = 'SKKB wajib diunggah';
      if (!formData.sktmName) stepErrors.sktmName = 'SKTM wajib diunggah';
      if (!formData.ktpOrtuName) stepErrors.ktpOrtuName = 'KTP Orang Tua wajib diunggah';
      if (!formData.suratSehatName) stepErrors.suratSehatName = 'Surat Keterangan Sehat wajib diunggah';
    }
    return stepErrors;
  };

  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    const newErrors = { ...errors };
    let changed = false;
    Object.keys(errors).forEach((key) => {
      if (checkFieldIsValid(key)) {
        delete newErrors[key];
        changed = true;
      }
    });
    if (changed) {
      setErrors(newErrors);
    }
  }, [formData]);

  const [schoolSearchQuery, setSchoolSearchQuery] = useState(formData.schoolName || '');
  const [schoolSearchResults, setSchoolSearchResults] = useState<any[]>([]);
  const [isSearchingSchool, setIsSearchingSchool] = useState(false);
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const justSelectedRef = useRef(false);
  const schoolDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (formData.schoolName !== schoolSearchQuery) {
      if (justSelectedRef.current) {
        justSelectedRef.current = false;
      } else {
        setSchoolSearchQuery(formData.schoolName || '');
      }
    }
  }, [formData.schoolName]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (schoolDropdownRef.current && !schoolDropdownRef.current.contains(event.target as Node)) {
        setShowSchoolDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (schoolSearchQuery.trim().length < 3) {
      setSchoolSearchResults([]);
      setIsSearchingSchool(false);
      return;
    }

    if (justSelectedRef.current) {
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearchingSchool(true);
      setShowSchoolDropdown(true);

      const queryLower = schoolSearchQuery.trim().toLowerCase();
      // Filter static schools (case-insensitive partial match on school name or NPSN)
      const localMatches = STATIC_SCHOOLS.filter(s => 
        s.sekolah.toLowerCase().includes(queryLower) || 
        s.npsn.includes(queryLower)
      );

      // Pre-populate with local matches so users see results instantly
      setSchoolSearchResults(localMatches);

      try {
        const res = await fetch(`https://api-sekolah-indonesia.vercel.app/sekolah/s?sekolah=${encodeURIComponent(schoolSearchQuery.trim())}&page=1&perPage=30`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.status === 'success' && json.data && Array.isArray(json.data.sekolahS)) {
            const apiResults = json.data.sekolahS;
            
            // Merge local and API results, avoiding duplicates by npsn or name
            const merged = [...localMatches];
            apiResults.forEach((apiSchool: any) => {
              const isDuplicate = merged.some(
                localSchool => 
                  (localSchool.npsn && apiSchool.npsn && localSchool.npsn === apiSchool.npsn) || 
                  localSchool.sekolah.toLowerCase() === apiSchool.sekolah.toLowerCase()
              );
              if (!isDuplicate) {
                merged.push({
                  sekolah: apiSchool.sekolah,
                  npsn: apiSchool.npsn,
                  kabupaten_kota: apiSchool.kabupaten_kota
                });
              }
            });
            setSchoolSearchResults(merged);
          }
        }
      } catch (error) {
        console.error('Error fetching schools from API:', error);
        // If API fails (offline, CORS, etc.), we still have the localMatches
        setSchoolSearchResults(localMatches);
      } finally {
        setIsSearchingSchool(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [schoolSearchQuery]);

  const handleClearSchool = () => {
    justSelectedRef.current = false;
    setSchoolSearchQuery('');
    setFormData(prev => ({
      ...prev,
      schoolName: '',
      npsn: ''
    }));
    setSchoolSearchResults([]);
    setShowSchoolDropdown(false);
  };

  const handleSelectSchool = (school: any) => {
    justSelectedRef.current = true;
    setSchoolSearchQuery(school.sekolah);
    setFormData(prev => ({
      ...prev,
      schoolName: school.sekolah,
      npsn: school.npsn
    }));
    setShowSchoolDropdown(false);
  };

  // Load saved draft on mount
  useEffect(() => {
    const key = `draft_pendaftaran_${program.id}`;
    const rawDraft = localStorage.getItem(key);
    if (rawDraft) {
      try {
        const parsed = JSON.parse(rawDraft);
        // Expiration check (7 days = 7 * 24 * 60 * 60 * 1000 ms)
        const isExpired = Date.now() - parsed.timestamp > 7 * 24 * 60 * 60 * 1000;
        if (isExpired) {
          localStorage.removeItem(key);
        } else {
          setSavedDraft(parsed);
          setShowRestorePrompt(true);
        }
      } catch (e) {
        console.error('Error parsing registration draft', e);
      }
    }
  }, [program.id]);

  // Save draft on formData or activeFormStep changes with 500ms debounce
  useEffect(() => {
    if (showRestorePrompt) return;
    if (successMsg) return;

    const timer = setTimeout(() => {
      // Create a clean copy of formData without document upload names
      const cleanData = {
        ...formData,
        fotoName: '',
        raportName: '',
        skkbName: '',
        sktmName: '',
        ktpOrtuName: '',
        suratSehatName: '',
      };

      const draft = {
        formData: cleanData,
        activeFormStep,
        timestamp: Date.now(),
      };

      localStorage.setItem(`draft_pendaftaran_${program.id}`, JSON.stringify(draft));
    }, 500);

    return () => clearTimeout(timer);
  }, [formData, activeFormStep, program.id, showRestorePrompt, successMsg]);

  // Fetch Provinces on mount
  useEffect(() => {
    const fetchProvinces = async () => {
      setLoadingProvinces(true);
      try {
        const res = await fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json');
        if (res.ok) {
          const data = await res.json();
          setProvinces(data);
        }
      } catch (e) {
        console.error('Error fetching provinces:', e);
      } finally {
        setLoadingProvinces(false);
      }
    };
    fetchProvinces();
  }, []);

  // Fetch Regencies when province selection changes
  useEffect(() => {
    if (!formData.alamatProvinsiId) {
      setRegencies([]);
      return;
    }
    const fetchRegencies = async () => {
      setLoadingRegencies(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${formData.alamatProvinsiId}.json`);
        if (res.ok) {
          const data = await res.json();
          setRegencies(data);
        }
      } catch (e) {
        console.error('Error fetching regencies:', e);
      } finally {
        setLoadingRegencies(false);
      }
    };
    fetchRegencies();
  }, [formData.alamatProvinsiId]);

  // Fetch Districts when regency selection changes
  useEffect(() => {
    if (!formData.alamatKabupatenId) {
      setDistricts([]);
      return;
    }
    const fetchDistricts = async () => {
      setLoadingDistricts(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${formData.alamatKabupatenId}.json`);
        if (res.ok) {
          const data = await res.json();
          setDistricts(data);
        }
      } catch (e) {
        console.error('Error fetching districts:', e);
      } finally {
        setLoadingDistricts(false);
      }
    };
    fetchDistricts();
  }, [formData.alamatKabupatenId]);

  // Fetch Villages when district selection changes
  useEffect(() => {
    if (!formData.alamatKecamatanId) {
      setVillages([]);
      return;
    }
    const fetchVillages = async () => {
      setLoadingVillages(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${formData.alamatKecamatanId}.json`);
        if (res.ok) {
          const data = await res.json();
          setVillages(data);
        }
      } catch (e) {
        console.error('Error fetching villages:', e);
      } finally {
        setLoadingVillages(false);
      }
    };
    fetchVillages();
  }, [formData.alamatKecamatanId]);

  // Automatically construct composite address string
  useEffect(() => {
    const parts = [
      formData.alamatDetail?.trim(),
      formData.alamatKelurahanName ? `Kel. ${formData.alamatKelurahanName}` : '',
      formData.alamatKecamatanName ? `Kec. ${formData.alamatKecamatanName}` : '',
      formData.alamatKabupatenName,
      formData.alamatProvinsiName
    ].filter(Boolean);
    const newAlamat = parts.join(', ');
    if (formData.alamat !== newAlamat) {
      setFormData(prev => ({
        ...prev,
        alamat: newAlamat
      }));
    }
  }, [
    formData.alamatProvinsiName,
    formData.alamatKabupatenName,
    formData.alamatKecamatanName,
    formData.alamatKelurahanName,
    formData.alamatDetail,
    formData.alamat
  ]);

  const handleProvinceChange = (selectedId: string) => {
    const selectedName = provinces.find(p => p.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      alamatProvinsiId: selectedId,
      alamatProvinsiName: selectedName,
      alamatKabupatenId: '',
      alamatKabupatenName: '',
      alamatKecamatanId: '',
      alamatKecamatanName: '',
      alamatKelurahanId: '',
      alamatKelurahanName: '',
    }));
  };

  const handleRegencyChange = (selectedId: string) => {
    const selectedName = regencies.find(r => r.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      alamatKabupatenId: selectedId,
      alamatKabupatenName: selectedName,
      alamatKecamatanId: '',
      alamatKecamatanName: '',
      alamatKelurahanId: '',
      alamatKelurahanName: '',
    }));
  };

  const handleDistrictChange = (selectedId: string) => {
    const selectedName = districts.find(d => d.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      alamatKecamatanId: selectedId,
      alamatKecamatanName: selectedName,
      alamatKelurahanId: '',
      alamatKelurahanName: '',
    }));
  };

  const handleVillageChange = (selectedId: string) => {
    const selectedName = villages.find(v => v.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      alamatKelurahanId: selectedId,
      alamatKelurahanName: selectedName,
    }));
  };

  // Fetch School Regencies when school province selection changes
  useEffect(() => {
    if (!formData.schoolAlamatProvinsiId) {
      setSchoolRegencies([]);
      return;
    }
    const fetchRegencies = async () => {
      setLoadingSchoolRegencies(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${formData.schoolAlamatProvinsiId}.json`);
        if (res.ok) {
          const data = await res.json();
          setSchoolRegencies(data);
        }
      } catch (e) {
        console.error('Error fetching school regencies:', e);
      } finally {
        setLoadingSchoolRegencies(false);
      }
    };
    fetchRegencies();
  }, [formData.schoolAlamatProvinsiId]);

  // Fetch School Districts when school regency selection changes
  useEffect(() => {
    if (!formData.schoolAlamatKabupatenId) {
      setSchoolDistricts([]);
      return;
    }
    const fetchDistricts = async () => {
      setLoadingSchoolDistricts(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${formData.schoolAlamatKabupatenId}.json`);
        if (res.ok) {
          const data = await res.json();
          setSchoolDistricts(data);
        }
      } catch (e) {
        console.error('Error fetching school districts:', e);
      } finally {
        setLoadingSchoolDistricts(false);
      }
    };
    fetchDistricts();
  }, [formData.schoolAlamatKabupatenId]);

  // Fetch School Villages when school district selection changes
  useEffect(() => {
    if (!formData.schoolAlamatKecamatanId) {
      setSchoolVillages([]);
      return;
    }
    const fetchVillages = async () => {
      setLoadingSchoolVillages(true);
      try {
        const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${formData.schoolAlamatKecamatanId}.json`);
        if (res.ok) {
          const data = await res.json();
          setSchoolVillages(data);
        }
      } catch (e) {
        console.error('Error fetching school villages:', e);
      } finally {
        setLoadingSchoolVillages(false);
      }
    };
    fetchVillages();
  }, [formData.schoolAlamatKecamatanId]);

  // Automatically construct school composite address string
  useEffect(() => {
    if (!(program.category === 'Pelajar' || program.category === 'Beasiswa Hafidz')) return;
    const parts = [
      formData.schoolAlamatDetail?.trim(),
      formData.schoolAlamatKelurahanName ? `Kel. ${formData.schoolAlamatKelurahanName}` : '',
      formData.schoolAlamatKecamatanName ? `Kec. ${formData.schoolAlamatKecamatanName}` : '',
      formData.schoolAlamatKabupatenName,
      formData.schoolAlamatProvinsiName
    ].filter(Boolean);
    const newAlamat = parts.join(', ');
    if (formData.alamatSekolah !== newAlamat) {
      setFormData(prev => ({
        ...prev,
        alamatSekolah: newAlamat
      }));
    }
  }, [
    formData.schoolAlamatDetail,
    formData.schoolAlamatKelurahanName,
    formData.schoolAlamatKecamatanName,
    formData.schoolAlamatKabupatenName,
    formData.schoolAlamatProvinsiName,
    program.id,
    formData.alamatSekolah
  ]);

  const handleSchoolProvinceChange = (selectedId: string) => {
    const selectedName = provinces.find(p => p.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      schoolAlamatProvinsiId: selectedId,
      schoolAlamatProvinsiName: selectedName,
      schoolAlamatKabupatenId: '',
      schoolAlamatKabupatenName: '',
      schoolAlamatKecamatanId: '',
      schoolAlamatKecamatanName: '',
      schoolAlamatKelurahanId: '',
      schoolAlamatKelurahanName: ''
    }));
  };

  const handleSchoolRegencyChange = (selectedId: string) => {
    const selectedName = schoolRegencies.find(r => r.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      schoolAlamatKabupatenId: selectedId,
      schoolAlamatKabupatenName: selectedName,
      schoolAlamatKecamatanId: '',
      schoolAlamatKecamatanName: '',
      schoolAlamatKelurahanId: '',
      schoolAlamatKelurahanName: ''
    }));
  };

  const handleSchoolDistrictChange = (selectedId: string) => {
    const selectedName = schoolDistricts.find(d => d.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      schoolAlamatKecamatanId: selectedId,
      schoolAlamatKecamatanName: selectedName,
      schoolAlamatKelurahanId: '',
      schoolAlamatKelurahanName: ''
    }));
  };

  const handleSchoolVillageChange = (selectedId: string) => {
    const selectedName = schoolVillages.find(v => v.id === selectedId)?.name || '';
    setFormData(prev => ({
      ...prev,
      schoolAlamatKelurahanId: selectedId,
      schoolAlamatKelurahanName: selectedName
    }));
  };

  const handleDownloadPDF = async () => {
    // Helper to generate contrast logo base64
    const getLogoBase64 = (): Promise<string> => {
      return new Promise((resolve) => {
        const svgString = `<svg viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- 1. TOGA CAP (Golden Orange: #FDB72B) -->
  <path d="M500 0 L725 108 L500 216 L275 108 Z" fill="#FDB72B" />
  <path d="M420 170 V236 H580 V170 Z" fill="#FDB72B" />
  <path d="M670 130 V225" stroke="#FDB72B" stroke-width="8" stroke-linecap="round" />
  <circle cx="670" cy="235" r="11" fill="#FDB72B" />

  <!-- 2. PEN NIB upper sleeve (Golden Orange) -->
  <path d="M420 256 H580 V336 H545 V368 H455 V336 H420 Z" fill="#FDB72B" />

  <!-- 3. OPEN BOOK (White for contrast on dark background) -->
  <path d="M206 340 H262 V580 C262 595 250 605 206 672 Z" fill="#FFFFFF" />
  <path d="M794 340 H738 V580 C738 595 750 605 794 672 Z" fill="#FFFFFF" />
  <path d="M278 275 C278 275 390 275 488 382 V682 C390 582 278 582 278 582 Z" fill="#FFFFFF" />
  <path d="M722 275 C722 275 610 275 512 382 V682 C610 582 722 582 722 582 Z" fill="#FFFFFF" />

  <!-- 4. PEN NIB OVERLAY (Dark Navy #10377E and Gold #FDB72B) -->
  <path d="M500 340 L588 510 L507 622 H493 L412 510 Z" fill="#10377E" />
  <path d="M500 360 L572 500 L505 595 H495 L428 500 Z" fill="#FDB72B" />
  <circle cx="500" cy="455" r="16" fill="#10377E" />
  <path d="M495 455 V605 H505 V455 Z" fill="#10377E" />
</svg>`;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 500;
          canvas.height = 500;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 500, 500);
            resolve(canvas.toDataURL('image/png'));
          } else {
            resolve('');
          }
        };
        img.onerror = () => resolve('');
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
      });
    };

    const logoBase64 = await getLogoBase64();

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const primaryColor = [16, 55, 126]; // #10377E (Dark Blue)
    const secondaryColor = [253, 183, 43]; // #FDB72B (Gold)
    const textColor = [51, 65, 85]; // slate-700
    const lightBg = [248, 250, 252]; // slate-50

    // Header strip (Dark Blue)
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 35, 'F');

    // Add Logo to Header
    if (logoBase64) {
      doc.addImage(logoBase64, 'PNG', 20, 8.5, 18, 18);
    }

    // Header text
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('BEASISWA PEDULI NEGERI', 43, 18);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Bukti Pendaftaran Resmi Calon Penerima Manfaat', 43, 25);

    // Accent line (Gold)
    doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.rect(0, 35, 210, 3, 'F');

    // Document Title
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('BUKTI PENDAFTARAN BEASISWA', 20, 52);

    // Line Divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(20, 58, 190, 58);

    // Details layout
    doc.setFontSize(10);
    let y = 68;
    const lineGap = 11;
    const col1X = 20;
    const col2X = 75;

    const formattedTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const formattedDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    const rowData = [
      { label: 'Nomor Registrasi', val: regNumber, isMono: true, isBold: true },
      { label: 'Nama Calon Penerima', val: formData.fullName, isBold: true },
      { label: 'Pilihan Program', val: program.title },
      { label: 'Lokasi Pendaftaran', val: formData.pilihanLokasi || 'Nasional' },
      { label: 'Jenjang', val: formData.jenjangDaftar },
      { label: 'Asal Sekolah', val: formData.schoolName },
      { label: 'Status Pendaftaran', val: 'Verifikasi Berkas', isStatus: true },
      { label: 'Waktu Pendaftaran', val: `${formattedDate}, ${formattedTime}` }
    ];

    rowData.forEach((row, idx) => {
      // Row alternating bg
      if (idx % 2 === 0) {
        doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
        doc.rect(18, y - 6, 174, 9, 'F');
      }

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(row.label, col1X, y);

      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      if (row.isBold) {
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setFont('helvetica', 'normal');
      }

      if (row.isMono) {
        doc.setFont('courier', 'bold');
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      } else if (row.isStatus) {
        doc.setTextColor(217, 119, 6); // Amber
        doc.setFont('helvetica', 'bold');
      }

      // Handle multi-line wrap
      const splitVal = doc.splitTextToSize(row.val, 110);
      doc.text(splitVal, col2X, y);
      
      y += lineGap + (splitVal.length > 1 ? (splitVal.length - 1) * 4 : 0);
    });

    // Notes Box
    y += 4;
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(20, y, 170, 26, 'F');
    
    // Left border stroke
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(1.2);
    doc.line(20, y, 20, y + 26);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(16, 55, 126);
    doc.text('Catatan Penting:', 25, y + 6);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Simpan bukti ini sebagai referensi untuk mengecek status pendaftaran Anda.', 25, y + 13);
    doc.text('Pantau status berkas Anda secara berkala pada menu "Cek Status" menggunakan nomor registrasi.', 25, y + 19);

    // Footer info text
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Dokumen ini diterbitkan secara otomatis oleh sistem Beasiswa Peduli Negeri dan sah tanpa tanda tangan basah.', 20, 275);

    // Save PDF
    doc.save(`Bukti_Pendaftaran_${regNumber}.pdf`);

    // Toast and automatic redirect to Cek Status
    setToastMessage('Bukti pendaftaran berhasil diunduh.');
    
    // Put prefill registration number into localStorage
    localStorage.setItem('prefilledRegNumber', regNumber);

    setTimeout(() => {
      setToastMessage('');
      onClose();
      window.dispatchEvent(new CustomEvent('navigate-view', { detail: { view: 'cek_status' } }));
    }, 1500);
  };

  const validateStep = (step: number) => {
    const stepErrors = getStepErrors(step);
    if (Object.keys(stepErrors).length > 0) {
      return Object.values(stepErrors)[0];
    }
    return '';
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const stepErrors = getStepErrors(activeFormStep);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      setValidationError(Object.values(stepErrors)[0]);
      
      // Auto-scroll to the first error field
      setTimeout(() => {
        const firstErrorKey = Object.keys(stepErrors)[0];
        const errorElement = document.getElementById(`field-${firstErrorKey}`);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);
      return;
    }
    setErrors({});
    setValidationError('');
    
    if (activeFormStep < 6) {
      setActiveFormStep(activeFormStep + 1);
    } else {
      const generatedReg = `REG-2027-${Math.floor(11827 + Math.random() * 88172)}`;
      setRegNumber(generatedReg);
      
      const newApplicant = {
        registrationNumber: generatedReg,
        name: formData.fullName,
        programName: program.title,
        registrationDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        scholarshipType: program.category === 'Mahasiswa' ? 'Bantuan Biaya Kuliah & Pembinaan' : 'Full Funding & Mentoring',
        nearestLocation: formData.pilihanLokasi || 'Nasional',
        statusMessage: 'Menunggu Verifikasi Dokumen',
        statusDetail: 'Dokumen Anda sedang diperiksa oleh tim seleksi. Silakan menunggu informasi lebih lanjut melalui email atau pantau terus halaman ini secara berkala untuk update tahap selanjutnya.',
        isVerified: true,
        statusDateLimit: new Date(Date.now() + 14*24*60*60*1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        jenjang: formData.jenjangDaftar,
        history: [
          { id: '1', name: 'Pendaftaran', status: 'done', dateText: 'Selesai' },
          { id: '2', name: 'Dokumen Diterima', status: 'done', dateText: 'Selesai' },
          { id: '3', name: 'Verifikasi Administrasi', status: 'active', dateText: 'Sedang Berlangsung' },
          { id: '4', name: 'Tes dan Wawancara', status: 'pending', dateText: 'Belum Dimulai' },
          { id: '5', name: 'Survei Lokasi', status: 'pending', dateText: 'Belum Dimulai' },
          { id: '6', name: 'Pengumuman', status: 'pending', dateText: 'Belum Dimulai' },
          { id: '7', name: 'Registrasi Ulang', status: 'pending', dateText: 'Belum Dimulai' }
        ]
      };
      
      const existingNewApplicants = JSON.parse(localStorage.getItem('new_applicants') || '{}');
      existingNewApplicants[generatedReg] = newApplicant;
      localStorage.setItem('new_applicants', JSON.stringify(existingNewApplicants));

      localStorage.removeItem(`draft_pendaftaran_${program.id}`);
      setSuccessMsg(true);
    }
  };

  let kelasOptions: { value: string; label: string }[] = [];
  if (formData.jenjangSekolah === 'SD/Sederajat') {
    kelasOptions = [
      { value: 'Kelas 1', label: 'Kelas 1' },
      { value: 'Kelas 2', label: 'Kelas 2' },
      { value: 'Kelas 3', label: 'Kelas 3' },
      { value: 'Kelas 4', label: 'Kelas 4' },
      { value: 'Kelas 5', label: 'Kelas 5' },
      { value: 'Kelas 6', label: 'Kelas 6' },
      { value: 'Lulus', label: 'Lulus' }
    ];
  } else if (formData.jenjangSekolah === 'SMP/Sederajat') {
    kelasOptions = [
      { value: 'Kelas 7', label: 'Kelas 7' },
      { value: 'Kelas 8', label: 'Kelas 8' },
      { value: 'Kelas 9', label: 'Kelas 9' },
      { value: 'Lulus', label: 'Lulus' }
    ];
  } else if (formData.jenjangSekolah === 'SMA/Sederajat') {
    kelasOptions = [
      { value: 'Kelas 10', label: 'Kelas 10' },
      { value: 'Kelas 11', label: 'Kelas 11' },
      { value: 'Kelas 12', label: 'Kelas 12' },
      { value: 'Lulus', label: 'Lulus' }
    ];
  }

  const steps = [
    { id: 1, label: 'Pilihan & Diri' },
    { id: 2, label: 'Orang Tua' },
    { id: 3, label: 'Kondisi Ekonomi' },
    { id: 4, label: 'Sekolah' },
    { id: 5, label: 'Tambahan' },
    { id: 6, label: 'Dokumen' }
  ];

  return (
    <div ref={topRef} className="relative flex-1 py-6 px-6 sm:px-8 font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg z-[9999] flex items-center space-x-2 text-sm whitespace-nowrap"
          >
            <Check className="h-5 w-5 stroke-3 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {!successMsg ? (
        <form onSubmit={handleRegisterSubmit} className="space-y-6">
          
          {/* Restore Draft Banner */}
          <AnimatePresence>
            {showRestorePrompt && savedDraft && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                  <div className="flex items-start space-x-3.5">
                    <div className="bg-[#10377E]/10 p-2 rounded-xl text-[#10377E] shrink-0">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#10377E]">Lanjutkan Draft Pendaftaran</h4>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        Kami menemukan formulir yang belum selesai Anda isi sebelumnya ({savedDraft.formData.fullName || 'Tanpa Nama'} - Langkah {savedDraft.activeFormStep}). Lanjutkan pengisian?
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        setFormData(savedDraft.formData);
                        setActiveFormStep(savedDraft.activeFormStep);
                        setShowRestorePrompt(false);
                        setToastMessage('Formulir berhasil dipulihkan.');
                        setTimeout(() => setToastMessage(''), 2000);
                      }}
                      className="px-4 py-2 bg-[#10377E] hover:bg-[#1a4ea8] text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                    >
                      Lanjutkan Pengisian
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem(`draft_pendaftaran_${program.id}`);
                        setShowRestorePrompt(false);
                      }}
                      className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-600 rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      Mulai dari Awal
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stepper Header Indicator (Sticky) */}
          <div className="sticky top-0 bg-white/95 backdrop-blur-md z-30 pt-5 pb-5 border-b border-slate-100 shadow-sm -mx-6 sm:-mx-8 px-6 sm:px-8 mb-6 transition-all">
            {/* Desktop Stepper */}
            <div className="hidden sm:flex items-center justify-between relative px-2 mb-1">
              <div className="absolute top-1/2 left-0 right-0 h-[3px] bg-slate-100 -translate-y-1/2 z-0 rounded-full" />
              <div 
                className="absolute top-1/2 left-0 h-[3px] bg-gradient-to-r from-[#10377E] to-[#FDB72B] -translate-y-1/2 z-0 transition-all duration-300 rounded-full"
                style={{ width: `${((activeFormStep - 1) / 5) * 100}%` }}
              />
              
              {steps.map((s) => (
                <div key={s.id} className="relative z-10 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (s.id < activeFormStep) {
                        setActiveFormStep(s.id);
                        setValidationError('');
                      }
                    }}
                    disabled={s.id > activeFormStep}
                    className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs transition-all border-2 cursor-pointer ${
                      s.id === activeFormStep
                        ? 'bg-[#10377E] text-white border-[#10377E] ring-4 ring-[#10377E]/15 scale-105'
                        : s.id < activeFormStep
                        ? 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600'
                        : 'bg-white text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    {s.id < activeFormStep ? <Check className="h-4 w-4 stroke-3" /> : s.id}
                  </button>
                  <span className={`text-[10px] font-bold mt-2 uppercase tracking-wider transition-colors ${
                    s.id === activeFormStep ? 'text-[#10377E]' : 'text-slate-400'
                  }`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Mobile Stepper */}
            <div className="sm:hidden bg-[#10377E]/5 rounded-xl px-4 py-3 flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-slate-500 font-semibold tracking-wide">LANGKAH {activeFormStep} DARI 6</span>
                <span className="font-bold text-[#10377E] mt-0.5">
                  {activeFormStep === 1 && 'Pilihan Program & Diri'}
                  {activeFormStep === 2 && 'Data Orang Tua'}
                  {activeFormStep === 3 && 'Kondisi Ekonomi'}
                  {activeFormStep === 4 && 'Data Sekolah'}
                  {activeFormStep === 5 && 'Data Tambahan & Kesehatan'}
                  {activeFormStep === 6 && 'Dokumen Pendukung'}
                </span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((stepId) => (
                  <div
                    key={stepId}
                    className={`h-1.5 rounded-full transition-all ${
                      stepId === activeFormStep
                        ? 'w-6 bg-[#10377E]'
                        : stepId < activeFormStep
                        ? 'w-2.5 bg-emerald-500'
                        : 'w-2 bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Validation Error Alert */}
          {validationError && (
            <div className="bg-rose-50 text-rose-700 text-xs font-bold p-3.5 rounded-xl border border-rose-150 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-rose-500 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Step Content */}
          {activeFormStep === 1 && (
            <div className="space-y-6 pb-32">
              {/* Section I. Data Pilihan Program */}
              <div className="space-y-4">
                <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">I. Data Pilihan Program</span>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">1. Jenjang yang akan didaftar</label>
                  <div className="flex gap-4">
                    {program.category === 'Mahasiswa' ? (
                      <>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 flex-1 transition-colors">
                          <input
                            type="radio"
                            name="jenjangDaftar"
                            value="D3"
                            checked={formData.jenjangDaftar === 'D3'}
                            onChange={(e) => setFormData({ ...formData, jenjangDaftar: e.target.value })}
                            className="h-4 w-4 text-[#10377E] focus:ring-[#10377E]"
                          />
                          <span className="text-sm font-semibold text-gray-700">D3</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 flex-1 transition-colors">
                          <input
                            type="radio"
                            name="jenjangDaftar"
                            value="S1"
                            checked={formData.jenjangDaftar === 'S1'}
                            onChange={(e) => setFormData({ ...formData, jenjangDaftar: e.target.value })}
                            className="h-4 w-4 text-[#10377E] focus:ring-[#10377E]"
                          />
                          <span className="text-sm font-semibold text-gray-700">S1</span>
                        </label>
                      </>
                    ) : (
                      <>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 flex-1 transition-colors">
                          <input
                            type="radio"
                            name="jenjangDaftar"
                            value="SMP"
                            checked={formData.jenjangDaftar === 'SMP'}
                            onChange={(e) => setFormData({ ...formData, jenjangDaftar: e.target.value })}
                            className="h-4 w-4 text-[#10377E] focus:ring-[#10377E]"
                          />
                          <span className="text-sm font-semibold text-gray-700">SMP</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 flex-1 transition-colors">
                          <input
                            type="radio"
                            name="jenjangDaftar"
                            value="SMA"
                            checked={formData.jenjangDaftar === 'SMA'}
                            onChange={(e) => setFormData({ ...formData, jenjangDaftar: e.target.value })}
                            className="h-4 w-4 text-[#10377E] focus:ring-[#10377E]"
                          />
                          <span className="text-sm font-semibold text-gray-700">SMA</span>
                        </label>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Jenis Kelamin */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">2. Jenis Kelamin <span className="text-red-500">*</span></label>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => handleJenisKelaminChange('Laki-Laki')}
                      className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                        formData.jenisKelamin === 'Laki-Laki'
                          ? 'bg-blue-50 border-[#10377E] text-[#10377E] ring-1 ring-[#10377E]'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Ikhwan (Laki-laki)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJenisKelaminChange('Perempuan')}
                      className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                        formData.jenisKelamin === 'Perempuan'
                          ? 'bg-pink-50 border-pink-500 text-pink-700 ring-1 ring-pink-500'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Akhwat (Perempuan)
                    </button>
                  </div>
                  {errors.jenisKelamin && (
                    <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.jenisKelamin}
                    </p>
                  )}
                </div>

                {/* 3. Lokasi Pendaftaran */}
                <div id="field-pilihanLokasi">
                  <label className="block text-sm font-medium text-gray-700 mb-2">3. Lokasi Pendaftaran <span className="text-red-500">*</span></label>
                  <CustomDropdown
                    value={formData.pilihanLokasi}
                    disabled={!formData.jenisKelamin}
                    onChange={(val) => {
                      setFormData({ ...formData, pilihanLokasi: val });
                      setLocationResetWarning(false);
                      setErrors((prev) => {
                        const nextErrors = { ...prev };
                        delete nextErrors.pilihanLokasi;
                        return nextErrors;
                      });
                    }}
                    options={[
                      { 
                        value: '', 
                        label: formData.jenisKelamin ? '-- Pilih Lokasi Pendaftaran --' : 'Pilih Jenis Kelamin terlebih dahulu' 
                      },
                      ...locations.map((item) => {
                        if (!formData.jenisKelamin) {
                          return {
                            value: item.location,
                            label: item.location,
                            disabled: true,
                            className: 'text-gray-400'
                          };
                        }
                        const quotaForSelectedGender = formData.jenisKelamin === 'Laki-Laki' ? item.kuotaIkhwan : item.kuotaAkhwat;
                        const genderLabel = formData.jenisKelamin === 'Laki-Laki' ? 'Ikhwan' : 'Akhwat';
                        
                        const isFull = quotaForSelectedGender <= 0;
                        const label = isFull 
                          ? `${item.location} (Kuota ${genderLabel} Penuh)`
                          : `${item.location} (Sisa Kuota ${genderLabel}: ${quotaForSelectedGender})`;

                        return {
                          value: item.location,
                          label,
                          disabled: isFull,
                          className: isFull ? 'text-gray-400 font-semibold bg-slate-50' : 'text-gray-700'
                        };
                      })
                    ]}
                    placeholder={formData.jenisKelamin ? '-- Pilih Lokasi Pendaftaran --' : 'Pilih Jenis Kelamin terlebih dahulu'}
                    className="p-3 text-sm font-semibold text-gray-700"
                    hasError={!!errors.pilihanLokasi}
                  />
                  {errors.pilihanLokasi && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.pilihanLokasi}
                    </p>
                  )}
                  {locationResetWarning && (
                    <p className="text-xs text-amber-600 font-semibold mt-1.5 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500 inline-block" />
                      Lokasi sebelumnya sudah penuh untuk pilihan ini, silakan pilih lokasi lain.
                    </p>
                  )}
                  {formData.pilihanLokasi && formData.jenisKelamin && (() => {
                    const selectedLoc = locations.find(loc => loc.location === formData.pilihanLokasi);
                    if (selectedLoc) {
                      const sisa = formData.jenisKelamin === 'Laki-Laki' ? selectedLoc.kuotaIkhwan : selectedLoc.kuotaAkhwat;
                      const genderLabel = formData.jenisKelamin === 'Laki-Laki' ? 'Ikhwan' : 'Akhwat';
                      return (
                        <p className="text-xs text-emerald-600 font-semibold mt-1.5 flex items-center gap-1 animate-fadeIn bg-emerald-50/50 border border-emerald-100 rounded-lg p-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                          {selectedLoc.location} — Sisa Kuota {genderLabel}: {sisa} dari {selectedLoc.quota}
                        </p>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>

              {/* Section II. Data Diri */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">II. Data Diri</span>
                
                <div id="field-fullName">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Nama Lengkap <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nama lengkap sesuai akta lahir/kartu keluarga"
                    className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                      errors.fullName
                        ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                        : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div id="field-nik">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. NIK (Nomor Induk Kependudukan) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value.replace(/\D/g, '') })}
                    placeholder="16 digit nomor NIK"
                    className={`w-full rounded-xl border p-3 focus:outline-none text-sm font-mono transition-all ${
                      errors.nik
                        ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                        : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                    }`}
                  />
                  {errors.nik && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.nik}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-tempatLahir">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Tempat Lahir <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.tempatLahir}
                      onChange={(e) => setFormData({ ...formData, tempatLahir: e.target.value })}
                      placeholder="Kota/Kabupaten lahir"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.tempatLahir
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.tempatLahir && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.tempatLahir}
                      </p>
                    )}
                  </div>
                  
                  <div id="field-tanggalLahir">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Tanggal Lahir <span className="text-red-500">*</span></label>
                    <input
                      type="date"
                      required
                      value={formData.tanggalLahir}
                      onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.tanggalLahir
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.tanggalLahir && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.tanggalLahir}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">5. Kewarganegaraan</label>
                    <input
                      type="text"
                      required
                      value={formData.kewarganegaraan}
                      onChange={(e) => setFormData({ ...formData, kewarganegaraan: e.target.value })}
                      placeholder="Contoh: WNI"
                      className="w-full rounded-xl border border-gray-200 p-3 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white text-sm"
                    />
                  </div>
                  <div id="field-anakKe">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">6. Anak ke <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formData.anakKe}
                      onChange={(e) => setFormData({ ...formData, anakKe: e.target.value })}
                      placeholder="Contoh: 1"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.anakKe
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.anakKe && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.anakKe}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">7. Alamat Domisili Sesuai KK <span className="text-red-500">*</span></label>
                  
                  {/* Cascading Dropdowns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Provinsi */}
                    <div id="field-alamatProvinsiId">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Provinsi <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        value={formData.alamatProvinsiId}
                        onChange={handleProvinceChange}
                        options={[
                          { value: '', label: loadingProvinces ? 'Memuat...' : '-- Pilih Provinsi --' },
                          ...provinces.map((prov) => ({ value: prov.id, label: prov.name }))
                        ]}
                        placeholder={loadingProvinces ? 'Memuat...' : '-- Pilih Provinsi --'}
                        className="p-3 text-sm"
                        hasError={!!errors.alamatProvinsiId}
                      />
                      {errors.alamatProvinsiId && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.alamatProvinsiId}
                        </p>
                      )}
                    </div>

                    {/* Kabupaten / Kota */}
                    <div id="field-alamatKabupatenId">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kabupaten / Kota <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        disabled={!formData.alamatProvinsiId || loadingRegencies}
                        value={formData.alamatKabupatenId}
                        onChange={handleRegencyChange}
                        options={[
                          {
                            value: '',
                            label: loadingRegencies
                              ? 'Memuat...'
                              : !formData.alamatProvinsiId
                              ? 'Pilih Provinsi dahulu'
                              : '-- Pilih Kabupaten/Kota --'
                          },
                          ...regencies.map((reg) => ({ value: reg.id, label: reg.name }))
                        ]}
                        placeholder={
                          loadingRegencies
                            ? 'Memuat...'
                            : !formData.alamatProvinsiId
                            ? 'Pilih Provinsi dahulu'
                            : '-- Pilih Kabupaten/Kota --'
                        }
                        className="p-3 text-sm"
                        hasError={!!errors.alamatKabupatenId}
                      />
                      {errors.alamatKabupatenId && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.alamatKabupatenId}
                        </p>
                      )}
                    </div>

                    {/* Kecamatan */}
                    <div id="field-alamatKecamatanId">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kecamatan <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        disabled={!formData.alamatKabupatenId || loadingDistricts}
                        value={formData.alamatKecamatanId}
                        onChange={handleDistrictChange}
                        options={[
                          {
                            value: '',
                            label: loadingDistricts
                              ? 'Memuat...'
                              : !formData.alamatKabupatenId
                              ? 'Pilih Kabupaten/Kota dahulu'
                              : '-- Pilih Kecamatan --'
                          },
                          ...districts.map((dist) => ({ value: dist.id, label: dist.name }))
                        ]}
                        placeholder={
                          loadingDistricts
                            ? 'Memuat...'
                            : !formData.alamatKabupatenId
                            ? 'Pilih Kabupaten/Kota dahulu'
                            : '-- Pilih Kecamatan --'
                        }
                        className="p-3 text-sm"
                        hasError={!!errors.alamatKecamatanId}
                      />
                      {errors.alamatKecamatanId && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.alamatKecamatanId}
                        </p>
                      )}
                    </div>

                    {/* Kelurahan / Desa */}
                    <div id="field-alamatKelurahanId">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Desa / Kelurahan <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        disabled={!formData.alamatKecamatanId || loadingVillages}
                        value={formData.alamatKelurahanId}
                        onChange={handleVillageChange}
                        options={[
                          {
                            value: '',
                            label: loadingVillages
                              ? 'Memuat...'
                              : !formData.alamatKecamatanId
                              ? 'Pilih Kecamatan dahulu'
                              : '-- Pilih Desa/Kelurahan --'
                          },
                          ...villages.map((vil) => ({ value: vil.id, label: vil.name }))
                        ]}
                        placeholder={
                          loadingVillages
                            ? 'Memuat...'
                            : !formData.alamatKecamatanId
                            ? 'Pilih Kecamatan dahulu'
                            : '-- Pilih Desa/Kelurahan --'
                        }
                        className="p-3 text-sm"
                        hasError={!!errors.alamatKelurahanId}
                      />
                      {errors.alamatKelurahanId && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.alamatKelurahanId}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Detail Alamat Textarea */}
                  <div id="field-alamatDetail">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Detail Alamat (Nama Jalan, RT/RW, No. Rumah) <span className="text-red-500">*</span></label>
                    <textarea
                      required
                      value={formData.alamatDetail}
                      onChange={(e) => setFormData({ ...formData, alamatDetail: e.target.value })}
                      placeholder="Nama jalan, RT/RW, nomor rumah, blok, atau penunjuk arah lainnya"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm h-20 transition-all ${
                        errors.alamatDetail
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.alamatDetail && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.alamatDetail}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">8. Tinggal Bersama</label>
                  <CustomDropdown
                    value={formData.tinggalBersama}
                    onChange={(val) => setFormData({ ...formData, tinggalBersama: val })}
                    options={[
                      { value: 'Orang Tua', label: 'Orang Tua' },
                      { value: 'Wali', label: 'Wali' },
                      { value: 'Asrama', label: 'Asrama' }
                    ]}
                    placeholder="-- Pilih Tinggal Bersama --"
                    className="p-3 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeFormStep === 2 && (
            <div className="space-y-6 pb-32">
              <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">III. Data Orang Tua</span>

              {/* Ayah Card */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-2">
                  <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">A</span>
                  <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Data Ayah</h4>
                </div>

                <div id="field-ayahNama">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Nama Lengkap Ayah <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.ayahNama}
                    onChange={(e) => setFormData({ ...formData, ayahNama: e.target.value })}
                    placeholder="Nama lengkap Ayah kandung"
                    className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                      errors.ayahNama
                        ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                        : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                    }`}
                  />
                  {errors.ayahNama && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.ayahNama}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Kondisi Ayah</label>
                    <div className="flex gap-3">
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ayahStatus"
                          value="Hidup"
                          checked={formData.ayahStatus === 'Hidup'}
                          onChange={(e) => setFormData({ ...formData, ayahStatus: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>Hidup</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ayahStatus"
                          value="Meninggal"
                          checked={formData.ayahStatus === 'Meninggal'}
                          onChange={(e) => setFormData({ ...formData, ayahStatus: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>Meninggal</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Kewarganegaraan Ayah</label>
                    <div className="flex gap-3">
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ayahKewarganegaraan"
                          value="WNI"
                          checked={formData.ayahKewarganegaraan === 'WNI'}
                          onChange={(e) => setFormData({ ...formData, ayahKewarganegaraan: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>WNI</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ayahKewarganegaraan"
                          value="WNA"
                          checked={formData.ayahKewarganegaraan === 'WNA'}
                          onChange={(e) => setFormData({ ...formData, ayahKewarganegaraan: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>WNA</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Tempat Lahir Ayah</label>
                    <input
                      type="text"
                      value={formData.ayahTempatLahir}
                      onChange={(e) => setFormData({ ...formData, ayahTempatLahir: e.target.value })}
                      placeholder="Kota/Kabupaten lahir"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">5. Tanggal Lahir Ayah</label>
                    <input
                      type="date"
                      value={formData.ayahTanggalLahir}
                      onChange={(e) => setFormData({ ...formData, ayahTanggalLahir: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">6. Agama Ayah</label>
                    <CustomDropdown
                      value={formData.ayahAgama}
                      onChange={(val) => setFormData({ ...formData, ayahAgama: val })}
                      options={[
                        { value: 'Islam', label: 'Islam' },
                        { value: 'Kristen', label: 'Kristen' },
                        { value: 'Katolik', label: 'Katolik' },
                        { value: 'Hindu', label: 'Hindu' },
                        { value: 'Buddha', label: 'Buddha' },
                        { value: 'Konghucu', label: 'Konghucu' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Agama --"
                      className="p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">7. No Handphone Ayah</label>
                    <input
                      type="tel"
                      value={formData.ayahPhone}
                      onChange={(e) => setFormData({ ...formData, ayahPhone: e.target.value })}
                      placeholder="Contoh: 08123456789"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">8. Email Ayah</label>
                  <input
                    type="email"
                    value={formData.ayahEmail}
                    onChange={(e) => setFormData({ ...formData, ayahEmail: e.target.value })}
                    placeholder="ayah@email.com"
                    className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                  />
                </div>
              </div>

              {/* Ibu Card */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-2">
                  <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">I</span>
                  <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Data Ibu</h4>
                </div>

                <div id="field-ibuNama">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Nama Lengkap Ibu <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.ibuNama}
                    onChange={(e) => setFormData({ ...formData, ibuNama: e.target.value })}
                    placeholder="Nama lengkap Ibu kandung"
                    className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                      errors.ibuNama
                        ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                        : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                    }`}
                  />
                  {errors.ibuNama && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.ibuNama}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Kondisi Ibu</label>
                    <div className="flex gap-3">
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ibuStatus"
                          value="Hidup"
                          checked={formData.ibuStatus === 'Hidup'}
                          onChange={(e) => setFormData({ ...formData, ibuStatus: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>Hidup</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ibuStatus"
                          value="Meninggal"
                          checked={formData.ibuStatus === 'Meninggal'}
                          onChange={(e) => setFormData({ ...formData, ibuStatus: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>Meninggal</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Kewarganegaraan Ibu</label>
                    <div className="flex gap-3">
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ibuKewarganegaraan"
                          value="WNI"
                          checked={formData.ibuKewarganegaraan === 'WNI'}
                          onChange={(e) => setFormData({ ...formData, ibuKewarganegaraan: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>WNI</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer bg-white border border-gray-200 rounded-xl px-4 py-2 flex-1 text-xs">
                        <input
                          type="radio"
                          name="ibuKewarganegaraan"
                          value="WNA"
                          checked={formData.ibuKewarganegaraan === 'WNA'}
                          onChange={(e) => setFormData({ ...formData, ibuKewarganegaraan: e.target.value })}
                          className="h-3 w-3 text-[#10377E]"
                        />
                        <span>WNA</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Tempat Lahir Ibu</label>
                    <input
                      type="text"
                      value={formData.ibuTempatLahir}
                      onChange={(e) => setFormData({ ...formData, ibuTempatLahir: e.target.value })}
                      placeholder="Kota/Kabupaten lahir"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">5. Tanggal Lahir Ibu</label>
                    <input
                      type="date"
                      value={formData.ibuTanggalLahir}
                      onChange={(e) => setFormData({ ...formData, ibuTanggalLahir: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">6. Agama Ibu</label>
                    <CustomDropdown
                      value={formData.ibuAgama}
                      onChange={(val) => setFormData({ ...formData, ibuAgama: val })}
                      options={[
                        { value: 'Islam', label: 'Islam' },
                        { value: 'Kristen', label: 'Kristen' },
                        { value: 'Katolik', label: 'Katolik' },
                        { value: 'Hindu', label: 'Hindu' },
                        { value: 'Buddha', label: 'Buddha' },
                        { value: 'Konghucu', label: 'Konghucu' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Agama --"
                      className="p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">7. No Handphone Ibu</label>
                    <input
                      type="tel"
                      value={formData.ibuPhone}
                      onChange={(e) => setFormData({ ...formData, ibuPhone: e.target.value })}
                      placeholder="Contoh: 08123456789"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">8. Email Ibu</label>
                  <input
                    type="email"
                    value={formData.ibuEmail}
                    onChange={(e) => setFormData({ ...formData, ibuEmail: e.target.value })}
                    placeholder="ibu@email.com"
                    className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeFormStep === 3 && (
            <div className="space-y-6 pb-32">
              <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">III. Kondisi Ekonomi</span>

              {/* Card 1: Pekerjaan & Penghasilan */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-2">
                  <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">1</span>
                  <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Pekerjaan & Penghasilan Orang Tua</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Pekerjaan Ayah</label>
                    <CustomDropdown
                      value={formData.ayahPekerjaan}
                      onChange={(val) => setFormData({ ...formData, ayahPekerjaan: val })}
                      options={[
                        { value: 'Tidak Bekerja', label: 'Tidak Bekerja' },
                        { value: 'Petani', label: 'Petani' },
                        { value: 'Pekebun', label: 'Pekebun' },
                        { value: 'Peternak', label: 'Peternak' },
                        { value: 'Nelayan', label: 'Nelayan' },
                        { value: 'Buruh Harian Lepas', label: 'Buruh Harian Lepas' },
                        { value: 'Buruh Pabrik', label: 'Buruh Pabrik' },
                        { value: 'Karyawan Swasta', label: 'Karyawan Swasta' },
                        { value: 'Pegawai Negeri Sipil (PNS)', label: 'Pegawai Negeri Sipil (PNS)' },
                        { value: 'PPPK', label: 'PPPK' },
                        { value: 'TNI', label: 'TNI' },
                        { value: 'POLRI', label: 'POLRI' },
                        { value: 'Guru', label: 'Guru' },
                        { value: 'Dosen', label: 'Dosen' },
                        { value: 'Tenaga Kesehatan', label: 'Tenaga Kesehatan' },
                        { value: 'Pedagang', label: 'Pedagang' },
                        { value: 'Wirausaha', label: 'Wirausaha' },
                        { value: 'Sopir', label: 'Sopir' },
                        { value: 'Ojek Online', label: 'Ojek Online' },
                        { value: 'Tukang/Buruh Bangunan', label: 'Tukang/Buruh Bangunan' },
                        { value: 'Teknisi/Mekanik', label: 'Teknisi/Mekanik' },
                        { value: 'Wiraswasta', label: 'Wiraswasta' },
                        { value: 'Perangkat Desa', label: 'Perangkat Desa' },
                        { value: 'Pensiunan', label: 'Pensiunan' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Pekerjaan Ayah --"
                      className="p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Pekerjaan Ibu</label>
                    <CustomDropdown
                      value={formData.ibuPekerjaan}
                      onChange={(val) => setFormData({ ...formData, ibuPekerjaan: val })}
                      options={[
                        { value: 'Tidak Bekerja', label: 'Tidak Bekerja' },
                        { value: 'Ibu Rumah Tangga', label: 'Ibu Rumah Tangga' },
                        { value: 'Petani', label: 'Petani' },
                        { value: 'Pekebun', label: 'Pekebun' },
                        { value: 'Peternak', label: 'Peternak' },
                        { value: 'Nelayan', label: 'Nelayan' },
                        { value: 'Buruh Harian Lepas', label: 'Buruh Harian Lepas' },
                        { value: 'Buruh Pabrik', label: 'Buruh Pabrik' },
                        { value: 'Karyawan Swasta', label: 'Karyawan Swasta' },
                        { value: 'Pegawai Negeri Sipil (PNS)', label: 'Pegawai Negeri Sipil (PNS)' },
                        { value: 'PPPK', label: 'PPPK' },
                        { value: 'TNI', label: 'TNI' },
                        { value: 'POLRI', label: 'POLRI' },
                        { value: 'Guru', label: 'Guru' },
                        { value: 'Dosen', label: 'Dosen' },
                        { value: 'Tenaga Kesehatan', label: 'Tenaga Kesehatan' },
                        { value: 'Pedagang', label: 'Pedagang' },
                        { value: 'Wirausaha', label: 'Wirausaha' },
                        { value: 'Sopir', label: 'Sopir' },
                        { value: 'Ojek Online', label: 'Ojek Online' },
                        { value: 'Tukang/Buruh Bangunan', label: 'Tukang/Buruh Bangunan' },
                        { value: 'Teknisi/Mekanik', label: 'Teknisi/Mekanik' },
                        { value: 'Wiraswasta', label: 'Wiraswasta' },
                        { value: 'Perangkat Desa', label: 'Perangkat Desa' },
                        { value: 'Pensiunan', label: 'Pensiunan' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Pekerjaan Ibu --"
                      className="p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Pendidikan Terakhir Ayah</label>
                    <CustomDropdown
                      value={formData.ayahPendidikan}
                      onChange={(val) => setFormData({ ...formData, ayahPendidikan: val })}
                      options={[
                        { value: 'Tidak Sekolah', label: 'Tidak Sekolah' },
                        { value: 'SD/Sederajat', label: 'SD/Sederajat' },
                        { value: 'SMP/MTs/Sederajat', label: 'SMP/MTs/Sederajat' },
                        { value: 'SMA/SMK/MA/Sederajat', label: 'SMA/SMK/MA/Sederajat' },
                        { value: 'D1', label: 'D1' },
                        { value: 'D2', label: 'D2' },
                        { value: 'D3', label: 'D3' },
                        { value: 'D4/Sarjana Terapan', label: 'D4/Sarjana Terapan' },
                        { value: 'S1', label: 'S1' },
                        { value: 'S2', label: 'S2' },
                        { value: 'S3', label: 'S3' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Pendidikan Ayah --"
                      className="p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Pendidikan Terakhir Ibu</label>
                    <CustomDropdown
                      value={formData.ibuPendidikan}
                      onChange={(val) => setFormData({ ...formData, ibuPendidikan: val })}
                      options={[
                        { value: 'Tidak Sekolah', label: 'Tidak Sekolah' },
                        { value: 'SD/Sederajat', label: 'SD/Sederajat' },
                        { value: 'SMP/MTs/Sederajat', label: 'SMP/MTs/Sederajat' },
                        { value: 'SMA/SMK/MA/Sederajat', label: 'SMA/SMK/MA/Sederajat' },
                        { value: 'D1', label: 'D1' },
                        { value: 'D2', label: 'D2' },
                        { value: 'D3', label: 'D3' },
                        { value: 'D4/Sarjana Terapan', label: 'D4/Sarjana Terapan' },
                        { value: 'S1', label: 'S1' },
                        { value: 'S2', label: 'S2' },
                        { value: 'S3', label: 'S3' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Pendidikan Ibu --"
                      className="p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Penghasilan Ayah</label>
                    <CustomDropdown
                      value={formData.ayahPenghasilan}
                      onChange={(val) => setFormData({ ...formData, ayahPenghasilan: val })}
                      options={[
                        { value: 'Tidak Bekerja', label: 'Tidak Bekerja' },
                        { value: '< 1 Juta', label: '< 1 Juta' },
                        { value: '1-3 Juta', label: '1-3 Juta' },
                        { value: '3-5 Juta', label: '3-5 Juta' },
                        { value: '5-10 Juta', label: '5-10 Juta' },
                        { value: '> 10 Juta', label: '> 10 Juta' }
                      ]}
                      placeholder="-- Pilih Penghasilan Ayah --"
                      className="p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Penghasilan Ibu</label>
                    <CustomDropdown
                      value={formData.ibuPenghasilan}
                      onChange={(val) => setFormData({ ...formData, ibuPenghasilan: val })}
                      options={[
                        { value: 'Tidak Bekerja', label: 'Tidak Bekerja' },
                        { value: '< 1 Juta', label: '< 1 Juta' },
                        { value: '1-3 Juta', label: '1-3 Juta' },
                        { value: '3-5 Juta', label: '3-5 Juta' },
                        { value: '5-10 Juta', label: '5-10 Juta' },
                        { value: '> 10 Juta', label: '> 10 Juta' }
                      ]}
                      placeholder="-- Pilih Penghasilan Ibu --"
                      className="p-3 text-sm"
                    />
                  </div>
                </div>

                <div id="field-penghasilanGabungan">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Penghasilan Gabungan Orang Tua <span className="text-red-500">*</span></label>
                  <CustomDropdown
                    value={formData.penghasilanGabungan}
                    onChange={(val) => setFormData({ ...formData, penghasilanGabungan: val })}
                    options={[
                      { value: '', label: '-- Pilih Penghasilan Gabungan --' },
                      { value: 'Tidak Berpenghasilan', label: 'Tidak Berpenghasilan' },
                      { value: '< 1 Juta', label: '< 1 Juta' },
                      { value: '1-3 Juta', label: '1 - 3 Juta' },
                      { value: '3-5 Juta', label: '3 - 5 Juta' },
                      { value: '5-10 Juta', label: '5 - 10 Juta' },
                      { value: '> 10 Juta', label: '> 10 Juta' }
                    ]}
                    placeholder="-- Pilih Penghasilan Gabungan --"
                    className="p-3 text-sm"
                    hasError={!!errors.penghasilanGabungan}
                  />
                  {errors.penghasilanGabungan && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.penghasilanGabungan}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Sumber Pendapatan Tambahan (Opsional)</label>
                    <input
                      type="text"
                      value={formData.penghasilanTambahanNama}
                      onChange={(e) => setFormData({ ...formData, penghasilanTambahanNama: e.target.value })}
                      placeholder="Misal: Jualan kue, ojek serabutan"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm focus:ring-1 focus:ring-[#10377E] focus:outline-none focus:border-[#10377E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Jumlah Pendapatan Tambahan (Opsional)</label>
                    <input
                      type="text"
                      value={formData.penghasilanTambahanJumlah}
                      onChange={(e) => setFormData({ ...formData, penghasilanTambahanJumlah: e.target.value })}
                      placeholder="Misal: Rp 500.000"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm focus:ring-1 focus:ring-[#10377E] focus:outline-none focus:border-[#10377E]"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Tanggungan & Rencana Dana */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-2">
                  <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">2</span>
                  <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Tanggungan Dan Dukungan Dana Pendidikan</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-tanggunganAnak">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Jumlah Tanggungan Anak <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.tanggunganAnak}
                      onChange={(e) => setFormData({ ...formData, tanggunganAnak: e.target.value })}
                      placeholder="Jumlah anak yang sekolah/tanggungan"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.tanggunganAnak
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.tanggunganAnak && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.tanggunganAnak}
                      </p>
                    )}
                  </div>

                  <div id="field-tanggunganKeluarga">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Jumlah Tanggungan Keluarga <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.tanggunganKeluarga}
                      onChange={(e) => setFormData({ ...formData, tanggunganKeluarga: e.target.value })}
                      placeholder="Total anggota keluarga serumah"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.tanggunganKeluarga
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.tanggunganKeluarga && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.tanggunganKeluarga}
                      </p>
                    )}
                  </div>
                </div>

                <div id="field-dukunganDanaPendidikan">
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Dukungan Dana Pendidikan <span className="text-red-500">*</span></label>
                  <CustomDropdown
                    value={formData.dukunganDanaPendidikan}
                    onChange={(val) => {
                      setFormData({ 
                        ...formData, 
                        dukunganDanaPendidikan: val,
                        ...(val !== 'Lainnya' ? { dukunganDanaPendidikanLainnya: '' } : {})
                      });
                    }}
                    options={[
                      { value: 'Orang Tua', label: 'Orang Tua' },
                      { value: 'Wali', label: 'Wali' },
                      { value: 'Beasiswa Sekolah', label: 'Beasiswa Sekolah' },
                      { value: 'KIP/KIP Kuliah', label: 'KIP/KIP Kuliah' },
                      { value: 'Pemerintah Daerah', label: 'Pemerintah Daerah' },
                      { value: 'Yayasan/Lembaga Sosial', label: 'Yayasan/Lembaga Sosial' },
                      { value: 'Donatur', label: 'Donatur' },
                      { value: 'Mandiri (Belum Ada Bantuan)', label: 'Mandiri (Belum Ada Bantuan)' },
                      { value: 'Lainnya', label: 'Lainnya' }
                    ]}
                    placeholder="-- Pilih Dukungan Dana Pendidikan --"
                    className="p-3 text-sm"
                    hasError={!!errors.dukunganDanaPendidikan}
                  />
                  {errors.dukunganDanaPendidikan && (
                    <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                      {errors.dukunganDanaPendidikan}
                    </p>
                  )}

                  {formData.dukunganDanaPendidikan === 'Lainnya' && (
                    <div id="field-dukunganDanaPendidikanLainnya" className="mt-3 animate-fadeIn">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Sebutkan Dukungan Dana Pendidikan Lainnya <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={formData.dukunganDanaPendidikanLainnya}
                        onChange={(e) => setFormData({ ...formData, dukunganDanaPendidikanLainnya: e.target.value })}
                        placeholder="Sebutkan dukungan dana pendidikan lainnya"
                        className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                          errors.dukunganDanaPendidikanLainnya
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                        }`}
                      />
                      {errors.dukunganDanaPendidikanLainnya && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.dukunganDanaPendidikanLainnya}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Card 3: Kondisi Rumah */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-2">
                  <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">3</span>
                  <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Kondisi Fisik Tempat Tinggal</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-statusRumah">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Status Kepemilikan Rumah <span className="text-red-500">*</span></label>
                    <CustomDropdown
                      value={formData.statusRumah}
                      onChange={(val) => setFormData({ ...formData, statusRumah: val })}
                      options={[
                        { value: 'Milik Sendiri', label: 'Milik Sendiri' },
                        { value: 'Sewa/Kontrak', label: 'Sewa / Kontrak' },
                        { value: 'Menumpang', label: 'Menumpang (Ortu/Saudara)' },
                        { value: 'Rumah Dinas', label: 'Rumah Dinas' },
                        { value: 'Lainnya', label: 'Lainnya' }
                      ]}
                      placeholder="-- Pilih Status Kepemilikan Rumah --"
                      className="p-3 text-sm"
                      hasError={!!errors.statusRumah}
                    />
                    {errors.statusRumah && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.statusRumah}
                      </p>
                    )}
                  </div>

                  <div id="field-kondisiRumah">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Kondisi Rumah <span className="text-red-500">*</span></label>
                    <CustomDropdown
                      value={formData.kondisiRumah}
                      onChange={(val) => setFormData({ ...formData, kondisiRumah: val })}
                      options={[
                        { value: 'Sangat Layak', label: 'Sangat Layak' },
                        { value: 'Layak', label: 'Layak' },
                        { value: 'Cukup Layak', label: 'Cukup Layak' },
                        { value: 'Kurang Layak', label: 'Kurang Layak' },
                        { value: 'Tidak Layak', label: 'Tidak Layak' }
                      ]}
                      placeholder="-- Pilih Kondisi Rumah --"
                      className="p-3 text-sm"
                      hasError={!!errors.kondisiRumah}
                    />
                    {errors.kondisiRumah && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.kondisiRumah}
                      </p>
                    )}
                  </div>
                </div>

                {formData.statusRumah === 'Lainnya' && (
                  <div id="field-statusRumahLainnya" className="animate-fadeIn">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Sebutkan Status Rumah Lainnya <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.statusRumahLainnya}
                      onChange={(e) => setFormData({ ...formData, statusRumahLainnya: e.target.value })}
                      placeholder="Ketik status kepemilikan rumah..."
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.statusRumahLainnya
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.statusRumahLainnya && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.statusRumahLainnya}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-luasBangunan">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Luas Bangunan (m2) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formData.luasBangunan}
                      onChange={(e) => setFormData({ ...formData, luasBangunan: e.target.value })}
                      placeholder="Contoh: 36"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.luasBangunan
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.luasBangunan && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.luasBangunan}
                      </p>
                    )}
                  </div>

                  <div id="field-luasTanah">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Luas Tanah (m2) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formData.luasTanah}
                      onChange={(e) => setFormData({ ...formData, luasTanah: e.target.value })}
                      placeholder="Contoh: 60"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.luasTanah
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.luasTanah && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.luasTanah}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-dayaListrik">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Daya Listrik Rumah <span className="text-red-500">*</span></label>
                    <CustomDropdown
                      value={formData.dayaListrik}
                      onChange={(val) => setFormData({ ...formData, dayaListrik: val })}
                      options={[
                        { value: 'Tidak Ada', label: 'Tidak Ada Listrik' },
                        { value: '450 VA', label: '450 VA' },
                        { value: '900 VA', label: '900 VA' },
                        { value: '1300 VA', label: '1300 VA' },
                        { value: 'Diatas 1300 VA', label: 'Diatas 1300 VA' }
                      ]}
                      placeholder="-- Pilih Daya Listrik --"
                      className="p-3 text-sm"
                      hasError={!!errors.dayaListrik}
                    />
                    {errors.dayaListrik && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.dayaListrik}
                      </p>
                    )}
                  </div>

                  <div id="field-sumberAir">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Sumber Air Bersih <span className="text-red-500">*</span></label>
                    <CustomDropdown
                      value={formData.sumberAir}
                      onChange={(val) => setFormData({ ...formData, sumberAir: val })}
                      options={[
                        { value: 'Sumur/Mata Air', label: 'Sumur / Mata Air' },
                        { value: 'PDAM', label: 'PDAM / Air Perpipaan' },
                        { value: 'Sungai/Hujan', label: 'Sungai / Air Hujan' },
                        { value: 'Air Isi Ulang', label: 'Air Isi Ulang / Kemasan' }
                      ]}
                      placeholder="-- Pilih Sumber Air --"
                      className="p-3 text-sm"
                      hasError={!!errors.sumberAir}
                    />
                    {errors.sumberAir && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.sumberAir}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 4: Kelengkapan Rumah */}
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col border-b border-gray-200 pb-3 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="h-5 w-5 rounded-full bg-[#10377E] text-white flex items-center justify-center text-xs font-bold">4</span>
                    <h4 className="text-sm font-bold text-[#10377E] uppercase tracking-wide">Kelengkapan Rumah & Aset Keluarga <span className="text-red-500">*</span></h4>
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold italic mt-1 ml-7">Centang barang yang dimiliki lalu masukkan jumlah unitnya</span>
                </div>

                <div id="field-kelengkapanRumah" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'kamarTidur', label: 'Kamar Tidur' },
                    { key: 'ruangTamu', label: 'Ruang Tamu' },
                    { key: 'ruangMakan', label: 'Ruang Makan' },
                    { key: 'wc', label: 'Kamar Mandi / WC' },
                    { key: 'mobil', label: 'Mobil' },
                    { key: 'motor', label: 'Sepeda Motor' },
                    { key: 'komputerLaptop', label: 'Komputer / Laptop' },
                    { key: 'tv', label: 'Televisi (TV)' },
                    { key: 'kulkas', label: 'Kulkas / Lemari Es' },
                    { key: 'mesinCuci', label: 'Mesin Cuci' },
                    { key: 'radio', label: 'Radio' },
                    { key: 'teleponHp', label: 'Telepon / Handphone' },
                  ].map(({ key, label }) => {
                    const itemValue = (formData.kelengkapanRumah as any)?.[key] || { checked: false, jumlah: 0 };
                    return (
                      <div key={key} className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                        itemValue.checked ? 'bg-indigo-50/50 border-[#10377E]/25' : 'bg-white border-gray-150'
                      }`}>
                        <label className="flex items-center space-x-3 cursor-pointer select-none flex-1">
                          <input
                            type="checkbox"
                            checked={itemValue.checked}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setFormData({
                                ...formData,
                                kelengkapanRumah: {
                                  ...formData.kelengkapanRumah,
                                  [key]: { checked, jumlah: checked ? 1 : 0 }
                                }
                              });
                            }}
                            className="h-4 w-4 rounded text-[#10377E] border-gray-350 focus:ring-[#10377E]"
                          />
                          <span className="text-xs font-bold text-gray-700">{label}</span>
                        </label>
                        
                        {itemValue.checked && (
                          <div className="flex items-center space-x-1.5 ml-4 animate-scaleUp">
                            <span className="text-[10px] font-bold text-[#10377E] uppercase">Jumlah:</span>
                            <input
                              type="number"
                              min={1}
                              value={itemValue.jumlah || ''}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                setFormData({
                                  ...formData,
                                  kelengkapanRumah: {
                                    ...formData.kelengkapanRumah,
                                    [key]: { checked: true, jumlah: val }
                                  }
                                });
                              }}
                              className="w-16 rounded-lg border border-gray-200 p-1 text-center text-xs font-bold focus:ring-1 focus:ring-[#10377E] focus:outline-none focus:border-[#10377E]"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {errors.kelengkapanRumah && (
                  <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                    {errors.kelengkapanRumah}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeFormStep === 4 && (
            <div className="space-y-4 pb-32">
              <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">IV. Data Sekolah</span>

              {(program.category === 'Pelajar' || program.category === 'Beasiswa Hafidz') ? (
                <>
                  {/* 1. CARI SEKOLAH (Autocomplete) */}
                  <div className="relative" ref={schoolDropdownRef} id="field-schoolName">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Cari Sekolah <span className="text-red-500">*</span></label>
                    <span className="block text-[11px] text-slate-400 font-semibold mb-2 italic">
                      (Ketik nama sekolah atau NPSN)
                    </span>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 text-slate-400">
                        <Search className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={schoolSearchQuery}
                        onChange={(e) => {
                          justSelectedRef.current = false;
                          setSchoolSearchQuery(e.target.value);
                          setShowSchoolDropdown(true);
                        }}
                        onFocus={() => {
                          if (schoolSearchQuery.length >= 3) {
                            setShowSchoolDropdown(true);
                          }
                        }}
                        placeholder="Ketik nama sekolah atau NPSN..."
                        className={`w-full rounded-xl border pl-10 pr-10 p-3 bg-white text-sm font-semibold focus:outline-none transition-all ${
                          errors.schoolName
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E]'
                        }`}
                      />
                      {schoolSearchQuery && (
                        <button
                          type="button"
                          onClick={handleClearSchool}
                          className="absolute right-3 p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {errors.schoolName && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.schoolName}
                      </p>
                    )}

                    {showSchoolDropdown && schoolSearchQuery.trim().length >= 3 && (
                      <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-[280px] overflow-y-auto custom-scrollbar">
                        {schoolSearchResults.length > 0 && (
                          <ul className="divide-y divide-gray-100">
                            {schoolSearchResults.map((item, idx) => (
                              <li key={idx}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectSchool(item)}
                                  className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex flex-col gap-0.5 cursor-pointer"
                                >
                                  <span className="font-bold text-xs text-slate-800 uppercase">{item.sekolah}</span>
                                  <span className="text-[11px] text-slate-500 font-mono mt-0.5">NPSN : {item.npsn}</span>
                                  <span className="text-[11px] text-slate-400 mt-0.5">{item.kabupaten_kota}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        {isSearchingSchool && (
                          <div className="p-4 text-xs font-semibold text-slate-500 flex items-center justify-center gap-2 bg-slate-50/50">
                            <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-[#10377E]" />
                            <span>Mencari tambahan dari database nasional...</span>
                          </div>
                        )}
                        {!isSearchingSchool && schoolSearchResults.length === 0 && (
                          <div className="p-4 text-xs font-semibold text-rose-500 text-center">
                            Sekolah tidak ditemukan, pastikan nama/NPSN benar.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 2. JENJANG */}
                    <div id="field-jenjangSekolah">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Jenjang <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        value={formData.jenjangSekolah}
                        onChange={(val) => {
                          setFormData(prev => ({
                            ...prev,
                            jenjangSekolah: val,
                            kelasSekolah: '' // Reset KELAS
                          }));
                        }}
                        options={[
                          { value: '', label: '-- Pilih Jenjang --' },
                          { value: 'SD/Sederajat', label: 'SD/Sederajat' },
                          { value: 'SMP/Sederajat', label: 'SMP/Sederajat' },
                          { value: 'SMA/Sederajat', label: 'SMA/Sederajat' }
                        ]}
                        placeholder="-- Pilih Jenjang --"
                        className="p-3 text-sm font-semibold text-gray-700"
                        hasError={!!errors.jenjangSekolah}
                      />
                      {errors.jenjangSekolah && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.jenjangSekolah}
                        </p>
                      )}
                    </div>

                    {/* 3. STATUS SEKOLAH */}
                    <div id="field-statusSekolah">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Status Sekolah <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        value={formData.statusSekolah}
                        onChange={(val) => setFormData({ ...formData, statusSekolah: val })}
                        options={[
                          { value: '', label: '-- Pilih Status Sekolah --' },
                          { value: 'Negeri', label: 'Negeri' },
                          { value: 'Swasta', label: 'Swasta' }
                        ]}
                        placeholder="-- Pilih Status Sekolah --"
                        className="p-3 text-sm font-semibold text-gray-700"
                        hasError={!!errors.statusSekolah}
                      />
                      {errors.statusSekolah && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.statusSekolah}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 4. KELAS */}
                    <div id="field-kelasSekolah">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Kelas <span className="text-red-500">*</span></label>
                      <CustomDropdown
                        disabled={!formData.jenjangSekolah}
                        value={formData.kelasSekolah}
                        onChange={(val) => setFormData({ ...formData, kelasSekolah: val })}
                        options={[
                          { value: '', label: !formData.jenjangSekolah ? 'Pilih Jenjang dahulu' : '-- Pilih Kelas --' },
                          ...kelasOptions
                        ]}
                        placeholder={!formData.jenjangSekolah ? 'Pilih Jenjang dahulu' : '-- Pilih Kelas --'}
                        className="p-3 text-sm font-semibold text-gray-700"
                        hasError={!!errors.kelasSekolah}
                      />
                      {errors.kelasSekolah && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.kelasSekolah}
                        </p>
                      )}
                    </div>

                    {/* 5. NISN */}
                    <div id="field-nisn">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">5. NISN <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        value={formData.nisn}
                        onChange={(e) => setFormData({ ...formData, nisn: e.target.value.replace(/\D/g, '') })}
                        placeholder="10 digit nomor NISN"
                        className={`w-full rounded-xl border p-3 focus:outline-none text-sm font-mono transition-all ${
                          errors.nisn
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                        }`}
                      />
                      {errors.nisn && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.nisn}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 6. ALAMAT SEKOLAH */}
                  <div className="space-y-3.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">6. Alamat Sekolah <span className="text-red-500">*</span></label>
                    
                    {/* Cascading Dropdowns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {/* Provinsi */}
                      <div id="field-schoolAlamatProvinsiId">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Provinsi <span className="text-red-500">*</span></label>
                        <CustomDropdown
                          value={formData.schoolAlamatProvinsiId}
                          onChange={handleSchoolProvinceChange}
                          options={[
                            { value: '', label: loadingProvinces ? 'Memuat...' : '-- Pilih Provinsi --' },
                            ...provinces.map((prov) => ({ value: prov.id, label: prov.name }))
                          ]}
                          placeholder={loadingProvinces ? 'Memuat...' : '-- Pilih Provinsi --'}
                          className="p-3 text-sm font-semibold"
                          hasError={!!errors.schoolAlamatProvinsiId}
                        />
                        {errors.schoolAlamatProvinsiId && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                            {errors.schoolAlamatProvinsiId}
                          </p>
                        )}
                      </div>

                      {/* Kabupaten / Kota */}
                      <div id="field-schoolAlamatKabupatenId">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kabupaten / Kota <span className="text-red-500">*</span></label>
                        <CustomDropdown
                          disabled={!formData.schoolAlamatProvinsiId || loadingSchoolRegencies}
                          value={formData.schoolAlamatKabupatenId}
                          onChange={handleSchoolRegencyChange}
                          options={[
                            {
                              value: '',
                              label: loadingSchoolRegencies
                                ? 'Memuat...'
                                : !formData.schoolAlamatProvinsiId
                                ? 'Pilih Provinsi dahulu'
                                : '-- Pilih Kabupaten/Kota --'
                            },
                            ...schoolRegencies.map((reg) => ({ value: reg.id, label: reg.name }))
                          ]}
                          placeholder={
                            loadingSchoolRegencies
                              ? 'Memuat...'
                              : !formData.schoolAlamatProvinsiId
                              ? 'Pilih Provinsi dahulu'
                              : '-- Pilih Kabupaten/Kota --'
                          }
                          className="p-3 text-sm font-semibold"
                          hasError={!!errors.schoolAlamatKabupatenId}
                        />
                        {errors.schoolAlamatKabupatenId && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                            {errors.schoolAlamatKabupatenId}
                          </p>
                        )}
                      </div>

                      {/* Kecamatan */}
                      <div id="field-schoolAlamatKecamatanId">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kecamatan <span className="text-red-500">*</span></label>
                        <CustomDropdown
                          disabled={!formData.schoolAlamatKabupatenId || loadingSchoolDistricts}
                          value={formData.schoolAlamatKecamatanId}
                          onChange={handleSchoolDistrictChange}
                          options={[
                            {
                              value: '',
                              label: loadingSchoolDistricts
                                ? 'Memuat...'
                                : !formData.schoolAlamatKabupatenId
                                ? 'Pilih Kabupaten/Kota dahulu'
                                : '-- Pilih Kecamatan --'
                            },
                            ...schoolDistricts.map((dist) => ({ value: dist.id, label: dist.name }))
                          ]}
                          placeholder={
                            loadingSchoolDistricts
                              ? 'Memuat...'
                              : !formData.schoolAlamatKabupatenId
                              ? 'Pilih Kabupaten/Kota dahulu'
                              : '-- Pilih Kecamatan --'
                          }
                          className="p-3 text-sm font-semibold"
                          hasError={!!errors.schoolAlamatKecamatanId}
                        />
                        {errors.schoolAlamatKecamatanId && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                            {errors.schoolAlamatKecamatanId}
                          </p>
                        )}
                      </div>

                      {/* Kelurahan / Desa */}
                      <div id="field-schoolAlamatKelurahanId">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Desa / Kelurahan <span className="text-red-500">*</span></label>
                        <CustomDropdown
                          disabled={!formData.schoolAlamatKecamatanId || loadingSchoolVillages}
                          value={formData.schoolAlamatKelurahanId}
                          onChange={handleSchoolVillageChange}
                          options={[
                            {
                              value: '',
                              label: loadingSchoolVillages
                                ? 'Memuat...'
                                : !formData.schoolAlamatKecamatanId
                                ? 'Pilih Kecamatan dahulu'
                                : '-- Pilih Desa/Kelurahan --'
                            },
                            ...schoolVillages.map((vil) => ({ value: vil.id, label: vil.name }))
                          ]}
                          placeholder={
                            loadingSchoolVillages
                              ? 'Memuat...'
                              : !formData.schoolAlamatKecamatanId
                              ? 'Pilih Kecamatan dahulu'
                              : '-- Pilih Desa/Kelurahan --'
                          }
                          className="p-3 text-sm font-semibold"
                          hasError={!!errors.schoolAlamatKelurahanId}
                        />
                        {errors.schoolAlamatKelurahanId && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                            {errors.schoolAlamatKelurahanId}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Detail Alamat Sekolah */}
                    <div id="field-schoolAlamatDetail">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Detail Alamat Sekolah (Nama Jalan, RT/RW, No) <span className="text-red-500">*</span></label>
                      <textarea
                        required
                        value={formData.schoolAlamatDetail}
                        onChange={(e) => setFormData({ ...formData, schoolAlamatDetail: e.target.value })}
                        placeholder="Nama jalan, nomor, RT/RW, atau penunjuk arah lainnya untuk lokasi sekolah"
                        className={`w-full rounded-xl border p-3 focus:outline-none text-sm h-20 transition-all ${
                          errors.schoolAlamatDetail
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                        }`}
                      />
                      {errors.schoolAlamatDetail && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.schoolAlamatDetail}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div id="field-nisn">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. NISN <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        value={formData.nisn}
                        onChange={(e) => setFormData({ ...formData, nisn: e.target.value.replace(/\D/g, '') })}
                        placeholder="10 digit nomor NISN"
                        className={`w-full rounded-xl border p-3 focus:outline-none text-sm font-mono transition-all ${
                          errors.nisn
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                        }`}
                      />
                      {errors.nisn && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.nisn}
                        </p>
                      )}
                    </div>
                    <div id="field-schoolName">
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Nama Sekolah <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={formData.schoolName}
                        onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                        placeholder="Nama sekolah asal"
                        className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                          errors.schoolName
                            ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                            : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                        }`}
                      />
                      {errors.schoolName && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors.schoolName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div id="field-alamatSekolah">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Alamat Sekolah <span className="text-red-500">*</span></label>
                    <textarea
                      required
                      value={formData.alamatSekolah}
                      onChange={(e) => setFormData({ ...formData, alamatSekolah: e.target.value })}
                      placeholder="Alamat lengkap sekolah asal"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm h-20 transition-all ${
                        errors.alamatSekolah
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.alamatSekolah && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.alamatSekolah}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Status Sekolah</label>
                      <div className="flex gap-3">
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 flex-1 text-xs">
                          <input
                            type="radio"
                            name="statusSekolah"
                            value="Negeri"
                            checked={formData.statusSekolah === 'Negeri'}
                            onChange={(e) => setFormData({ ...formData, statusSekolah: e.target.value })}
                            className="h-3.5 w-3.5 text-[#10377E]"
                          />
                          <span>Negeri</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 flex-1 text-xs">
                          <input
                            type="radio"
                            name="statusSekolah"
                            value="Swasta"
                            checked={formData.statusSekolah === 'Swasta'}
                            onChange={(e) => setFormData({ ...formData, statusSekolah: e.target.value })}
                            className="h-3.5 w-3.5 text-[#10377E]"
                          />
                          <span>Swasta</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">5. Sistem Pendidikan</label>
                      <div className="flex gap-3">
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 flex-1 text-xs">
                          <input
                            type="radio"
                            name="sistemPendidikan"
                            value="Reguler"
                            checked={formData.sistemPendidikan === 'Reguler'}
                            onChange={(e) => setFormData({ ...formData, sistemPendidikan: e.target.value })}
                            className="h-3.5 w-3.5 text-[#10377E]"
                          />
                          <span>Reguler</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 flex-1 text-xs">
                          <input
                            type="radio"
                            name="sistemPendidikan"
                            value="Paket A/B/C"
                            checked={formData.sistemPendidikan === 'Paket A/B/C'}
                            onChange={(e) => setFormData({ ...formData, sistemPendidikan: e.target.value })}
                            className="h-3.5 w-3.5 text-[#10377E]"
                          />
                          <span>Paket A/B/C</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div id="field-lamaBelajar">
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">6. Lama Belajar <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.lamaBelajar}
                      onChange={(e) => setFormData({ ...formData, lamaBelajar: e.target.value })}
                      placeholder="Contoh: 3 Tahun"
                      className={`w-full rounded-xl border p-3 focus:outline-none text-sm transition-all ${
                        errors.lamaBelajar
                          ? 'border-red-600 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-red-50/10'
                          : 'border-gray-200 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E] bg-white'
                      }`}
                    />
                    {errors.lamaBelajar && (
                      <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1 animate-fadeIn">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                        {errors.lamaBelajar}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeFormStep === 5 && (
            <div className="space-y-6 pb-32">
              {/* Section V. Data Tambahan */}
              <div className="space-y-4">
                <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">V. Data Tambahan</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Hobi</label>
                    <input
                      type="text"
                      value={formData.hobi}
                      onChange={(e) => setFormData({ ...formData, hobi: e.target.value })}
                      placeholder="Hobi Anda"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Cita-Cita</label>
                    <input
                      type="text"
                      value={formData.citaCita}
                      onChange={(e) => setFormData({ ...formData, citaCita: e.target.value })}
                      placeholder="Cita-cita Anda"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">3. Prestasi</label>
                  <textarea
                    value={formData.achievements}
                    onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                    placeholder="Tuliskan daftar prestasi yang pernah diraih"
                    className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm h-20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">4. Hafalan Al-Qur'an</label>
                    <input
                      type="text"
                      value={formData.hafalanAlquran}
                      onChange={(e) => setFormData({ ...formData, hafalanAlquran: e.target.value })}
                      placeholder="Contoh: Juz 30, 2 Juz"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Upload Dokumen/Sertifikat Prestasi (Opsional)</label>
                    <div className="relative border border-dashed border-gray-300 rounded-xl p-3 bg-white flex items-center justify-between text-xs hover:border-[#10377E] transition-colors">
                      {formData.sertifikatName ? (
                        <div className="flex items-center justify-between w-full">
                          <span className="text-emerald-600 font-bold truncate max-w-[180px]">{formData.sertifikatName}</span>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, sertifikatName: '' })}
                            className="text-rose-600 hover:text-rose-800 font-semibold ml-2 focus:outline-none"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer flex items-center space-x-2 text-gray-500 hover:text-[#10377E] w-full">
                          <Upload className="h-4 w-4 text-[#10377E]" />
                          <span className="font-medium">Unggah File Sertifikat</span>
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const name = e.target.files?.[0]?.name || 'sertifikat.pdf';
                              setFormData({ ...formData, sertifikatName: name });
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section VI. Kesehatan */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">VI. Kesehatan</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">1. Riwayat Penyakit</label>
                    <input
                      type="text"
                      value={formData.riwayatPenyakit}
                      onChange={(e) => setFormData({ ...formData, riwayatPenyakit: e.target.value })}
                      placeholder="Isi jika ada, atau tulis 'Tidak Ada'"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">2. Lama Sakit</label>
                    <input
                      type="text"
                      value={formData.lamaSakit}
                      onChange={(e) => setFormData({ ...formData, lamaSakit: e.target.value })}
                      placeholder="Contoh: 1 bulan, atau tulis 'Tidak Ada'"
                      className="w-full rounded-xl border border-gray-200 p-3 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeFormStep === 6 && (
            <div className="space-y-4 pb-32">
              <span className="block text-xs font-bold text-[#10377E] uppercase tracking-wider">VII. Dokumen Pendukung</span>
              <p className="text-xs text-gray-500 leading-relaxed">
                Silakan unggah dokumen wajib yang diperlukan di bawah ini. Format file dapat berupa JPG, PNG, atau PDF dengan ukuran maksimal 5 MB per file.
              </p>
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-[11px] p-3.5 rounded-xl flex items-start space-x-2.5">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Pemberitahuan Draft:</strong> Berkas dokumen tidak disimpan di dalam draft otomatis demi keamanan data Anda. Jika memulihkan dari draft sebelumnya, silakan unggah ulang dokumen-dokumen berikut.
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {[
                  { key: 'fotoName', label: '1. Foto', desc: 'Foto terbaru ukuran 3x4 berwarna (Latar belakang merah/biru)' },
                  { key: 'raportName', label: '2. Raport', desc: 'Salinan nilai rapor 3 semester terakhir' },
                  { key: 'skkbName', label: '3. SKKB', desc: 'Surat Keterangan Kelakuan Baik' },
                  { key: 'sktmName', label: '4. SKTM', desc: 'Surat Keterangan Tidak Mampu atau bukti penerima bansos' },
                  { key: 'ktpOrtuName', label: '5. KTP Orang Tua', desc: 'Salinan Kartu Tanda Penduduk orang tua / wali' },
                  { key: 'suratSehatName', label: '6. Surat Keterangan Sehat', desc: 'Surat keterangan sehat dari instansi medis/dokter' }
                ].map((doc) => {
                  const fileName = formData[doc.key as keyof typeof formData];
                  return (
                    <div
                      key={doc.key}
                      id={`field-${doc.key}`}
                      className={`p-4 border rounded-2xl transition-all ${
                        errors[doc.key]
                          ? 'border-red-600 bg-red-50/10'
                          : 'border-gray-200 bg-gray-50 hover:bg-gray-100/50'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h5 className="text-sm font-bold text-[#10377E]">
                            {doc.label} <span className="text-red-500">*</span>
                          </h5>
                          <p className="text-xs text-gray-500 leading-normal">{doc.desc}</p>
                        </div>
                        
                        <div className="min-w-[160px] flex sm:justify-end">
                          {fileName ? (
                            <div className="flex items-center justify-between w-full sm:w-auto bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                              <span className="text-emerald-700 font-bold truncate max-w-[120px]">{fileName as string}</span>
                              <button
                                type="button"
                                onClick={() => setFormData({ ...formData, [doc.key]: '' })}
                                className="text-rose-500 hover:text-rose-700 font-bold ml-2 focus:outline-none"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <label className={`cursor-pointer flex items-center justify-center space-x-1 bg-white border ${errors[doc.key] ? 'border-red-400 text-red-700 hover:border-red-600' : 'border-gray-300 hover:border-[#10377E] hover:text-[#10377E]'} rounded-xl px-4 py-2 text-xs font-semibold text-gray-700 transition-all shadow-xs w-full sm:w-auto`}>
                              <Upload className="h-3.5 w-3.5 text-[#10377E]" />
                              <span>Unggah File</span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                  const name = e.target.files?.[0]?.name || `${doc.label.split('.')[1].trim().toLowerCase().replace(/\s+/g, '_')}.pdf`;
                                  setFormData({ ...formData, [doc.key]: name });
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                      {errors[doc.key] && (
                        <p className="text-xs text-red-600 font-semibold mt-2 flex items-center gap-1 animate-fadeIn">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 inline-block" />
                          {errors[doc.key]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation Controls inside modal */}
          <div className="pt-6 border-t border-gray-100 flex items-center justify-between gap-4">
            {activeFormStep > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setActiveFormStep(activeFormStep - 1);
                  setValidationError('');
                }}
                className="flex items-center justify-center rounded-xl border border-gray-200 px-5 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-50 cursor-pointer transition-all"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Kembali
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="flex items-center justify-center rounded-xl border border-gray-200 px-5 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-50 cursor-pointer transition-all"
              >
                Batalkan
              </button>
            )}

            {activeFormStep < 6 ? (
              <button
                type="submit"
                className="flex-1 flex items-center justify-center rounded-xl bg-[#10377E] py-3.5 text-sm font-bold text-white hover:bg-[#1e4e9f] transition-all cursor-pointer shadow-md"
              >
                Lanjut Langkah {activeFormStep + 1}
                <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            ) : (
              <button
                type="submit"
                id="submit-registration"
                className="flex-1 flex items-center justify-center rounded-xl bg-[#FDB72B] py-3.5 text-sm font-bold text-[#10377E] hover:bg-[#e09f1b] transition-all cursor-pointer shadow-md"
              >
                <Send className="h-4 w-4 mr-2" />
                Kirim Formulir Pendaftaran
              </button>
            )}
          </div>
        </form>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-10 space-y-6"
        >
          <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <Check className="h-10 w-10 stroke-3" />
          </div>
          <div className="space-y-2">
            <h4 className="font-display text-xl font-extrabold text-[#10377E]">
              Pendaftaran Berhasil Terkirim!
            </h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              Terima kasih <strong className="text-[#10377E]">{formData.fullName}</strong>. Formulir pendaftaran lengkap untuk <strong className="text-[#10377E]">{program.title}</strong> telah tersimpan di sistem kami.
            </p>
          </div>

          {/* Dynamic Registered Card Summary */}
          <div className="bg-gray-50 rounded-2xl p-6 text-left border border-gray-100 space-y-3.5 text-xs">
            <div className="flex justify-between items-center border-b border-gray-200/60 pb-2.5">
              <span className="text-gray-500 font-semibold">Nomor Registrasi Anda:</span>
              <span className="font-mono font-bold text-[#10377E] bg-[#10377E]/5 px-2.5 py-1 rounded-lg">{regNumber}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Nama Calon Penerima:</span>
              <strong className="text-[#10377E]">{formData.fullName}</strong>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Pilihan Program:</span>
              <strong className="text-[#10377E] text-right">{program.title}</strong>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Lokasi Pendaftaran:</span>
              <strong className="text-[#10377E]">{formData.pilihanLokasi}</strong>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Jenjang:</span>
              <strong className="text-[#10377E] font-mono">{formData.jenjangDaftar}</strong>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Asal Sekolah:</span>
              <strong className="text-[#10377E]">{formData.schoolName}</strong>
            </div>
            <div className="flex justify-between items-center border-t border-gray-200/60 pt-2.5">
              <span className="text-gray-500 font-semibold">Status Pendaftaran:</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-bold uppercase text-[10px] tracking-wider">Verifikasi Berkas</span>
            </div>
            <div className="pt-2 text-[10px] text-gray-400 leading-normal">
              *Catat nomor registrasi di atas. Anda dapat memantau status secara langsung di halaman <strong>"Cek Status"</strong> menggunakan nomor ini.
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="w-full flex items-center justify-center rounded-xl bg-[#10377E] hover:bg-[#1a4ea8] py-3.5 text-sm font-bold text-white transition-all cursor-pointer shadow-md space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download Bukti Pendaftaran</span>
            </button>
            <button
              onClick={onClose}
              className="w-full rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              Tutup Jendela
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
