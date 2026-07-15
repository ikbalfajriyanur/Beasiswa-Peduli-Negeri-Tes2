import { Shield, Award, CheckCircle2, Bookmark, Landmark, Heart } from 'lucide-react';

interface TentangKamiProps {
  onNavigate: (view: string) => void;
}

export default function TentangKami({ onNavigate }: TentangKamiProps) {
  
  const legalities = [
    {
      title: 'Nama Lembaga',
      val: 'Yayasan Daarut Tauhiid Peduli (DT Peduli)',
      desc: 'Lembaga Amil Zakat Nasional (LAZNAS) resmi yang berfokus pada penghimpunan dan pendayagunaan dana zakat, infak, sedekah, dan wakaf.'
    },
    {
      title: 'Nomor Izin Kemenag',
      val: 'SK Kemenag RI No. 1290 Tahun 2024',
      desc: 'Berizin resmi dari Kementerian Agama Republik Indonesia sebagai Lembaga Amil Zakat Skala Nasional.'
    },
    {
      title: 'Status Lembaga',
      val: 'LAZNAS Terakreditasi A',
      desc: 'Memperoleh predikat audit keuangan Wajar Tanpa Pengecualian (WTP) berturut-turut serta indeks kepatuhan syariah berkategori Amat Baik.'
    }
  ];

  const missions = [
    'Menyelenggarakan program beasiswa pendidikan formal dan non-formal yang berkualitas untuk anak-anak yatim, piatu, dan dhuafa.',
    'Menyediakan program pembinaan karakter yang komprehensif, berbasis karakter BAKU (Baik & Kuat) untuk melahirkan generasi mandiri dan berakhlak mulia.',
    'Membangun kerja sama strategis dengan berbagai lembaga pendidikan, korporasi, serta komunitas masyarakat sipil guna memperluas jangkauan manfaat program.',
    'Mengelola amanah dana donatur secara profesional, transparan, akuntabel, dan berdaya guna tinggi bagi peningkatan kualitas sdm bangsa.'
  ];

  return (
    <div className="bg-gray-50 min-h-screen pb-20 animate-fadeIn" id="tentang-kami-view">
      
      {/* Hero Section */}
      <div className="bg-[#10377E] text-white py-16 text-center space-y-4" id="tentang-hero">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Tentang Kami
        </h1>
        <p className="text-gray-300 text-sm max-w-xl mx-auto px-4 leading-relaxed">
          Mengenal lebih dekat Yayasan Daarut Tauhiid Peduli (DT Peduli) dan dedikasi kami dalam mewujudkan pemerataan akses pendidikan berkarakter di seluruh Indonesia.
        </p>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-12 space-y-16">
        
        {/* Visi Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center space-y-6" id="visi-section">
          <span className="text-xs font-bold tracking-wider text-[#10377E] uppercase px-3 py-1 bg-[#10377E]/5 rounded-full inline-block">
            Visi Lembaga
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10377E] tracking-tight leading-snug max-w-3xl mx-auto">
            "Menjadi lembaga pengelola dana sosial terkemuka yang terpercaya, profesional, dan berdaya guna dalam mewujudkan masyarakat mandiri dan berkarakter."
          </h2>
          <div className="h-1 w-20 bg-[#FDB72B] mx-auto rounded-full"></div>
        </div>

        {/* Legalitas Section (Tiga Kartu) */}
        <div className="space-y-8" id="legalitas-section">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold tracking-wider text-[#10377E] uppercase">Legalitas Resmi</span>
            <h2 className="font-display text-2xl font-extrabold text-[#10377E]">Izin &amp; Akreditasi Yayasan</h2>
            <p className="text-gray-500 text-xs">Amanah, transparan, dan sesuai regulasi perundang-undangan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {legalities.map((leg, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-sm transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10377E]/5 text-[#10377E]">
                    {i === 0 && <Landmark className="h-5 w-5" />}
                    {i === 1 && <Shield className="h-5 w-5" />}
                    {i === 2 && <Award className="h-5 w-5" />}
                  </div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{leg.title}</h3>
                  <p className="text-sm font-bold text-[#10377E] tracking-tight leading-normal">{leg.val}</p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed pt-2 border-t border-gray-50">
                  {leg.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Misi Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="misi-section">
          <div className="lg:col-span-4 space-y-4">
            <span className="text-xs font-bold tracking-wider text-[#10377E] uppercase px-3 py-1 bg-[#10377E]/5 rounded-full inline-block">
              Misi Lembaga
            </span>
            <h2 className="font-display text-2xl font-extrabold text-[#10377E]">
              Komitmen Kami dalam Pendidikan
            </h2>
            <p className="text-xs text-gray-500 leading-relaxed">
              Langkah nyata yang terus kami jalankan guna mewujudkan generasi masa depan yang tangguh dan berintegritas.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {missions.map((mission, idx) => (
              <div key={idx} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {mission}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dukung Pendidikan Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center space-y-6 max-w-4xl mx-auto" id="dukung-pendidikan-banner">
          <Heart className="h-10 w-10 text-[#FDB72B] mx-auto animate-pulse" />
          <div className="space-y-2">
            <h3 className="font-display text-xl font-extrabold text-[#10377E]">Dukung Pendidikan Generasi Penerus Bangsa</h3>
            <p className="text-gray-500 text-sm max-w-xl mx-auto leading-relaxed">
              Satu donasi dari Anda adalah langkah besar bagi mereka untuk meraih cita-cita. Bergabunglah dalam misi kebaikan untuk menciptakan masa depan yang lebih cerah bagi Indonesia.
            </p>
          </div>
          <button
            onClick={() => onNavigate('donasi')}
            className="inline-flex items-center justify-center rounded-xl bg-[#FDB72B] px-6 py-3 text-sm font-bold text-[#10377E] shadow-sm hover:bg-[#e09f1b] cursor-pointer"
          >
            Donasi Sekarang
          </button>
        </div>

      </div>
    </div>
  );
}
