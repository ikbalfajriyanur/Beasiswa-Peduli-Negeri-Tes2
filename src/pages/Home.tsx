import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, BookOpen, MapPin, Award, GraduationCap, CheckCircle2, 
  ArrowRight, ShieldCheck, Heart, Sparkles, Building, Landmark, BookOpenCheck, Check, Rocket
} from 'lucide-react';
import { PARTNERS, PROGRAMS } from '../data';
import AlumniCarousel from '../components/AlumniCarousel';
import DonationCTA from '../components/DonationCTA';
import heroBg from '../assets/images/Hero_BPN.jpg';

interface HomeProps {
  onNavigate: (view: string, tabIndex?: number) => void;
  onSelectProgram?: (id: string) => void;
}

export default function Home({ onNavigate, onSelectProgram }: HomeProps) {
  const [activeTab, setActiveTab] = useState<'Pelajar' | 'Mahasiswa' | 'Beasiswa Hafidz'>('Pelajar');

  const stats = [
    { icon: <Users className="h-6 w-6 text-[#10377E]" />, val: '5,800+', label: 'Penerima Manfaat' },
    { icon: <BookOpen className="h-6 w-6 text-[#10377E]" />, val: '7', label: 'Program Pendidikan' },
    { icon: <MapPin className="h-6 w-6 text-[#10377E]" />, val: '28', label: 'Kota/Kabupaten' },
    { icon: <Landmark className="h-6 w-6 text-[#10377E]" />, val: '20', label: "Rumah Tahfidz Al-Qur'an" },
    { icon: <GraduationCap className="h-6 w-6 text-[#10377E]" />, val: '1,000+', label: 'Alumni' },
    { icon: <Award className="h-6 w-6 text-[#10377E]" />, val: '35', label: 'Mitra Pendidikan' },
  ];

  const benefits = [
    {
      title: 'Beasiswa Pendidikan',
      desc: 'Memberikan bantuan biaya pendidikan sesuai ketentuan program agar peserta dapat belajar dengan lebih fokus dan mengembangkan potensinya secara optimal.'
    },
    {
      title: 'Pembinaan Karakter',
      desc: 'Pembinaan rutin untuk membentuk pribadi yang berakhlak, disiplin, mandiri, dan memiliki jiwa kepemimpinan.'
    },
    {
      title: 'Asrama & Lingkungan Islami',
      desc: 'Beberapa program menyediakan fasilitas asrama dengan pendampingan musyrif dan musyrifah guna mendukung pembinaan yang berkelanjutan.'
    },
    {
      title: 'Program Khidmat',
      desc: 'Peserta berkesempatan menjalani masa pengabdian selama satu tahun di lingkungan Daarut Tauhiid untuk memperoleh pengalaman kerja, meningkatkan kompetensi, serta menumbuhkan jiwa pelayanan kepada masyarakat.'
    },
    {
      title: 'Cakupan Wilayah Nasional',
      desc: 'Program Beasiswa Peduli Negeri hadir di berbagai provinsi, kota, dan kabupaten di Indonesia melalui jaringan mitra pendidikan, sehingga membuka kesempatan belajar bagi lebih banyak pelajar dan mahasiswa.'
    },
    {
      title: 'Peluang Melanjutkan Pendidikan',
      desc: 'Peserta memperoleh kesempatan melanjutkan pendidikan melalui berbagai jalur program Beasiswa Peduli Negeri, mulai dari jenjang SMP, SMA, hingga perguruan tinggi sesuai ketentuan yang berlaku.'
    },
  ];

  const steps = [
    { num: '01', title: 'Pendaftaran Online', desc: 'Isi formulir lengkap di website kami.' },
    { num: '02', title: 'Verifikasi Dokumen', desc: 'Validasi berkas yang telah diunggah.' },
    { num: '03', title: 'Seleksi Administrasi', desc: 'Peninjauan kelayakan berdasarkan data.' },
    { num: '04', title: 'Tes & Wawancara', desc: 'Evaluasi potensi dan komitmen calon.' },
    { num: '05', title: 'Pengumuman', desc: 'Pemberitahuan hasil kelulusan seleksi.' },
    { num: '06', title: 'Registrasi Ulang', desc: 'Konfirmasi kehadiran & tanda tangan pakta.' },
  ];

  const filteredPrograms = PROGRAMS.filter((prog) => prog.category === activeTab);

  const handleProgramClick = (progId: string) => {
    if (onSelectProgram) {
      onSelectProgram(progId);
    }
    onNavigate('program-detail');
  };

  return (
    <div className="space-y-0" id="home-view">
      
      {/* 1. Hero Section */}
      <section className="relative bg-black text-white overflow-hidden min-h-[calc(100vh-80px)] flex flex-col justify-center py-8 sm:py-12 md:py-16" id="hero-section">
        {/* Background Image with custom uploaded photo */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroBg}
            alt="Pemberian Beasiswa Peduli Negeri"
            className="w-full h-full object-cover object-center md:object-[center_30%]"
            referrerPolicy="no-referrer"
          />
        </div>
        {/* Dark black overlay to create a shadow/dimmed effect */}
        <div className="absolute inset-0 bg-black/60 z-0"></div>
        {/* Navy/dark brand gradient overlay for high-contrast integration and professional look */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-[#10377E]/50 to-transparent z-0"></div>

        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4 sm:space-y-6 md:space-y-8">
            <span className="inline-flex items-center space-x-2 rounded-full bg-[#FDB72B]/20 px-3 py-1 sm:px-4 sm:py-1.5 text-[10px] sm:text-xs font-semibold tracking-wider text-[#FDB72B] uppercase">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>Pendaftaran Periode 2027 Telah Dibuka</span>
            </span>
            
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Raih Pendidikan Impian, Wujudkan Masa Depan Gemilang
            </h1>
            
            <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl">
              Beasiswa Peduli Negeri membuka kesempatan bagi pelajar dan mahasiswa berprestasi dari keluarga prasejahtera untuk memperoleh pendidikan berkualitas, pembinaan karakter, serta pendampingan hingga siap menjadi generasi yang berilmu, berakhlak, dan memberi manfaat bagi masyarakat.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 sm:pt-4">
              <button
                onClick={() => {
                  const element = document.getElementById('pilih-program-section');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center rounded-2xl bg-[#FDB72B] px-6 py-3 sm:px-8 sm:py-4 text-sm sm:text-base font-bold text-[#10377E] shadow-lg transition-all hover:bg-[#e09f1b] hover:shadow-xl active:scale-95 cursor-pointer"
              >
                <span>Daftar Program Sekarang</span>
                <ArrowRight className="h-5 w-5 ml-2" />
              </button>
              <button
                onClick={() => onNavigate('tentang_kami')}
                className="inline-flex items-center justify-center rounded-2xl border border-white/30 bg-white/10 px-6 py-3 sm:px-8 sm:py-4 text-sm sm:text-base font-bold text-white backdrop-blur-xs hover:bg-white/20 transition-colors cursor-pointer"
              >
                Tentang Kami
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Jaringan Mitra Pendidikan */}
      <section className="bg-white py-16 border-b border-gray-100" id="mitra-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-10">
          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10377E]">
              Jaringan Mitra Pendidikan
            </h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              Beasiswa Peduli Negeri bekerja sama dengan berbagai sekolah, pesantren, dan perguruan tinggi di Indonesia sebagai mitra penyalur program beasiswa. Kolaborasi ini memastikan bantuan pendidikan dapat menjangkau peserta didik yang tepat sekaligus menghadirkan pembinaan yang berkelanjutan.
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-stretch gap-8 sm:gap-16 pt-4" id="mitra-logos">
            {PARTNERS.map((partner) => (
              <div 
                key={partner.id} 
                className="group flex flex-col items-center justify-start p-3 w-[150px] sm:w-[200px]"
                title={partner.name}
              >
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-full border-2 border-gray-100 shadow-md p-1 bg-white overflow-hidden flex items-center justify-center group-hover:border-[#FDB72B] group-hover:scale-105 transition-all duration-300">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="h-full w-full rounded-full object-contain transition-all duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="text-xs sm:text-sm font-bold text-gray-500 mt-4 group-hover:text-[#10377E] uppercase tracking-wide text-center leading-normal transition-colors duration-300">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Dampak Program (Statistik) */}
      <section className="bg-gray-50 py-20" id="dampak-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-extrabold text-[#10377E] tracking-tight">
              Dampak Program Beasiswa Peduli Negeri
            </h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              Melalui berbagai program pendidikan dan pembinaan, Beasiswa Peduli Negeri telah memberikan manfaat nyata bagi ribuan penerima di berbagai daerah.
            </p>
            <div className="h-1.5 w-20 bg-[#FDB72B] mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8" id="stats-grid">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 flex flex-col space-y-4 hover:shadow-sm transition-all"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10377E]/5">
                  {stat.icon}
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#10377E] tracking-tight">
                    {stat.val}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Pilih Program (Tabs) */}
      <section className="bg-white py-20" id="pilih-program-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-extrabold text-[#10377E] tracking-tight">
              Pilih Program Beasiswa
            </h2>
            <p className="text-gray-500 text-sm">
              Temukan program beasiswa pendidikan yang sesuai dengan jenjang dan minat Anda.
            </p>
            <div className="h-1.5 w-16 bg-[#FDB72B] mx-auto rounded-full mt-2"></div>
          </div>

          {/* Filter Tabs */}
          <div className="flex justify-center border-b border-gray-200 pb-2 gap-2" id="program-tabs">
            {(['Pelajar', 'Mahasiswa', 'Beasiswa Hafidz'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-[#10377E] text-white shadow-sm font-bold'
                    : 'text-[#64748b] hover:text-[#10377E] hover:bg-gray-50'
                }`}
              >
                {tab === 'Pelajar' && 'Beasiswa Pelajar'}
                {tab === 'Mahasiswa' && 'Beasiswa Mahasiswa'}
                {tab === 'Beasiswa Hafidz' && 'Beasiswa Hafidz'}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center pt-4 pb-12 px-1" id="program-cards">
            {filteredPrograms.map((prog) => (
              <div
                key={prog.id}
                onClick={() => handleProgramClick(prog.id)}
                className="group bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg hover:border-[#10377E]/30 -translate-y-0 hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer h-full"
              >
                <div>
                  <div className="relative h-44 sm:h-48 w-full bg-gray-100 overflow-hidden">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-xs">
                      {prog.status}
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#10377E] tracking-tight group-hover:text-[#10377E] transition-colors">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-[#FDB72B] font-bold uppercase tracking-wider">
                      Kuota : {`${prog.quota} Peserta`}
                    </p>
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                      {prog.description}
                    </p>
                  </div>
                </div>
                <div className="p-5 pt-0 pb-6">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleProgramClick(prog.id);
                    }}
                    className="w-full inline-flex items-center justify-center rounded-xl border border-[#10377E] py-2.5 text-sm font-bold text-[#10377E] bg-transparent group-hover:bg-[#10377E] group-hover:text-white transition-all duration-300 cursor-pointer"
                  >
                    Detail &amp; Daftar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Manfaat Program */}
      <section className="bg-gray-50 py-20" id="manfaat-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-extrabold text-[#10377E] tracking-tight">
              Manfaat Program
            </h2>
            <p className="text-gray-500 text-sm">
              Kami memberikan lebih dari sekadar bantuan finansial.
            </p>
            <div className="h-1.5 w-16 bg-[#FDB72B] mx-auto rounded-full mt-2"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="manfaat-grid">
            {benefits.map((benefit, i) => (
              <div
                key={i}
                className={`bg-white rounded-r-xl border-y border-r border-l-4 ${
                  i % 2 === 0 ? 'border-l-[#FDB72B]' : 'border-l-[#10377E]'
                } border-gray-200 shadow-xs hover:shadow-md transition-shadow p-8 flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10377E]/5 text-[#10377E]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#10377E] tracking-tight">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Tahapan Pendaftaran */}
      <section className="bg-white py-20" id="tahapan-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-extrabold text-[#10377E] tracking-tight">
              Tahapan Pendaftaran
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Ikuti langkah-langkah mudah untuk menjadi bagian dari penerima manfaat Beasiswa Peduli Negeri.
            </p>
            <div className="h-1.5 w-16 bg-[#FDB72B] mx-auto rounded-full mt-2"></div>
          </div>

          <div className="relative">
            {/* Timeline connectors for desktop */}
            <div className="hidden lg:block absolute top-12 left-12 right-12 h-0.5 bg-gray-100 -z-10"></div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-8 text-center" id="steps-grid">
              {steps.map((step, idx) => (
                <div key={idx} className="space-y-4 flex flex-col items-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#10377E]/5 border-2 border-gray-100 shadow-xs text-sm font-extrabold text-[#10377E]">
                    {step.num}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display text-sm font-bold text-[#10377E]">
                      {step.title}
                    </h4>
                    <p className="text-xs text-gray-500 max-w-[150px] mx-auto leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}

              {/* Step 7 Rocket End */}
              <div className="space-y-4 flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FDB72B] border-2 border-[#FDB72B] shadow-md text-sm font-extrabold text-[#10377E] animate-pulse">
                  <Rocket className="h-6 w-6 text-[#10377E]" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-sm font-bold text-[#10377E]">
                    Mulai Program
                  </h4>
                  <p className="text-xs text-gray-500 max-w-[150px] mx-auto leading-relaxed">
                    Selamat belajar dan berkarya!
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 7. Kisah Alumni (Carousel) */}
      <AlumniCarousel />

      {/* 8. Donation CTA */}
      <DonationCTA onDonationClick={() => onNavigate('donasi')} />

    </div>
  );
}
