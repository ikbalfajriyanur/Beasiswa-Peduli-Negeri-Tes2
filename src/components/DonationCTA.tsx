interface DonationCTAProps {
  onDonationClick: () => void;
}

export default function DonationCTA({ onDonationClick }: DonationCTAProps) {
  return (
    <div className="bg-gray-50 py-20" id="donation-cta-section">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12">
          
          {/* Text content */}
          <div className="lg:col-span-7 space-y-6">
            <span className="text-xs font-bold tracking-wider text-[#10377E] uppercase px-3 py-1 bg-[#10377E]/5 rounded-full inline-block">
              Dukung Pendidikan Generasi Penerus Bangsa
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#10377E]">
              Satu donasi dari Anda adalah langkah besar bagi mereka meraih cita-cita.
            </h2>
            <p className="text-gray-600 text-base leading-relaxed">
              Bergabunglah dalam misi kebaikan untuk menciptakan masa depan yang lebih cerah bagi Indonesia. Bersama Beasiswa Peduli Negeri, kita salurkan amanah secara profesional, transparan, dan berdaya guna tinggi.
            </p>
            
            {/* Stats inside CTA */}
            <div className="flex items-center space-x-4 pt-2">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#FDB72B]">
                5,800+
              </div>
              <div className="text-sm font-semibold text-gray-500 leading-tight">
                Penerima Manfaat<br />Telah Terbantu
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={onDonationClick}
                id="cta-donasi-btn"
                className="inline-flex items-center justify-center rounded-2xl bg-[#FDB72B] px-8 py-4 text-base font-bold text-[#10377E] shadow-lg transition-all hover:bg-[#e09f1b] hover:shadow-xl active:scale-95 cursor-pointer"
              >
                Donasi Sekarang
              </button>
            </div>
          </div>

          {/* Image content */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-[#10377E]/5 rounded-2xl rotate-2 transform scale-102"></div>
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
                alt="Wisuda Tahfidz Al-Qur'an"
                className="relative rounded-2xl object-cover shadow-md border border-gray-100 max-h-[350px] w-full"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs px-4 py-3 rounded-xl shadow-md border border-gray-100 flex items-center space-x-3">
                <div className="h-2.5 w-2.5 rounded-full bg-[#FDB72B] animate-pulse"></div>
                <span className="text-xs font-bold text-[#10377E]">Wisuda Tahfidz Al-Qur'an DT Peduli</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
