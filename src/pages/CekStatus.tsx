import { useState, FormEvent, useEffect } from 'react';
import { Search, User, ClipboardCheck, Clock, CheckCircle2, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_APPLICANTS } from '../data';

const getJenjang = (applicant: any) => {
  if (applicant.jenjang) {
    if (applicant.jenjang === 'SMP' || applicant.jenjang === 'SMP/MTs') return 'SMP/MTs';
    if (applicant.jenjang === 'SMA' || applicant.jenjang === 'SMA/SMK/MA') return 'SMA/SMK/MA';
    return applicant.jenjang;
  }
  const programLower = (applicant.programName || '').toLowerCase();
  
  if (applicant.registrationNumber === 'BPN-2027-00125') {
    return 'SMA/SMK/MA';
  }
  if (applicant.registrationNumber === 'BPN-2027-00345') {
    return 'SMP/MTs';
  }
  if (applicant.registrationNumber === 'BPN-2027-00126') {
    return 'SMA/SMK/MA';
  }

  if (programLower.includes('pelajar')) {
    return 'SMA/SMK/MA';
  }
  if (programLower.includes('adzkia')) {
    return 'SMP/MTs';
  }
  if (programLower.includes('tahfidz')) {
    return 'SMP/MTs';
  }
  return 'SMA/SMK/MA';
};

export default function CekStatus() {
  const [regNumber, setRegNumber] = useState('');
  const [searchedNum, setSearchedNum] = useState('');
  const [result, setResult] = useState<typeof MOCK_APPLICANTS[string] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const savedReg = localStorage.getItem('prefilledRegNumber');
    if (savedReg) {
      setRegNumber(savedReg);
      setSearchedNum(savedReg);
      setHasSearched(true);
      
      const query = savedReg.trim().toUpperCase();
      if (MOCK_APPLICANTS[query]) {
        setResult(MOCK_APPLICANTS[query]);
      } else {
        const existingNewApplicants = JSON.parse(localStorage.getItem('new_applicants') || '{}');
        if (existingNewApplicants[query]) {
          setResult(existingNewApplicants[query]);
        } else {
          setResult(null);
        }
      }
      
      localStorage.removeItem('prefilledRegNumber');
    }
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const query = regNumber.trim().toUpperCase();
    setSearchedNum(query);
    setHasSearched(true);
    if (MOCK_APPLICANTS[query]) {
      setResult(MOCK_APPLICANTS[query]);
    } else {
      const existingNewApplicants = JSON.parse(localStorage.getItem('new_applicants') || '{}');
      if (existingNewApplicants[query]) {
        setResult(existingNewApplicants[query]);
      } else {
        setResult(null);
      }
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20" id="cek-status-view">
      
      {/* Hero Section */}
      <div className="bg-[#10377E] text-white py-16 text-center space-y-4 animate-fadeIn" id="cek-status-hero">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Cek Status Pendaftaran
        </h1>
        <p className="text-gray-300 text-sm max-w-xl mx-auto px-4 leading-relaxed">
          Masukkan nomor peserta untuk melihat perkembangan proses seleksi program Beasiswa Peduli Negeri secara real-time.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 mt-10 space-y-8">
        
        {/* Search Panel */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-lg font-extrabold text-[#10377E] text-center uppercase tracking-wide">
            Lacak Status Pendaftaran
          </h2>
          <span className="block text-xs text-gray-400 text-center -mt-4">
            Update terkini jadwal seleksi Anda
          </span>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4" id="cek-status-form">
            <div className="relative flex-1 rounded-2xl shadow-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                required
                placeholder="Contoh: BPN-2027-00125"
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
                className="block w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-sm text-gray-900 focus:border-[#10377E] focus:outline-none focus:ring-1 focus:ring-[#10377E] uppercase font-semibold"
              />
            </div>
            <button
              type="submit"
              id="submit-cek-status"
              className="inline-flex items-center justify-center rounded-2xl bg-[#FDB72B] px-8 py-4 text-sm font-bold text-[#10377E] shadow-md hover:bg-[#e09f1b] transition-all cursor-pointer space-x-2 shrink-0 active:scale-95"
            >
              <span>Cek Status</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick tips list helper */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-gray-400 font-semibold border-t border-gray-50 mt-4">
            <span>Nomor uji coba:</span>
            <button onClick={() => setRegNumber('BPN-2027-00125')} className="hover:text-[#10377E] underline cursor-pointer">BPN-2027-00125 (Fauzi)</button>
            <button onClick={() => setRegNumber('BPN-2027-00126')} className="hover:text-[#10377E] underline cursor-pointer">BPN-2027-00126 (Naila)</button>
            <button onClick={() => setRegNumber('BPN-2027-00345')} className="hover:text-[#10377E] underline cursor-pointer">BPN-2027-00345 (Siti)</button>
          </div>
        </div>

        {/* Search Results Display */}
        <AnimatePresence mode="wait">
          {hasSearched && (
            result ? (
              <motion.div
                key={searchedNum}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                id="search-results-panel"
              >
                {/* Left side: Profile and Warnings */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Profile Card */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10377E]/10 text-[#10377E]">
                          <User className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-display text-base font-bold text-[#10377E]">{result.name}</h3>
                          <p className="text-xs font-mono text-gray-400 font-semibold">{result.registrationNumber}</p>
                        </div>
                      </div>
                      {result.isVerified && (
                        <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-[#10377E] text-[10px] font-bold uppercase rounded-md shadow-2xs">
                          Akun Terverifikasi
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-4 text-xs">
                      <div>
                        <span className="block text-gray-400 font-semibold uppercase tracking-wider">Program Beasiswa</span>
                        <span className="font-bold text-[#10377E] mt-1 block">{result.programName}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 font-semibold uppercase tracking-wider">Jenjang</span>
                        <span className="font-bold text-gray-700 mt-1 block">{getJenjang(result)}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 font-semibold uppercase tracking-wider">Tanggal Daftar</span>
                        <span className="font-bold text-gray-700 mt-1 block">{result.registrationDate}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 font-semibold uppercase tracking-wider">Lokasi</span>
                        <span className="font-bold text-gray-700 mt-1 block">{result.nearestLocation}</span>
                      </div>
                      <div className="col-span-1 sm:col-span-2 border-t border-gray-100 pt-3.5 mt-1">
                        <span className="block text-gray-400 font-semibold uppercase tracking-wider">Status Seleksi</span>
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#10377E] mt-1.5 bg-[#10377E]/5 px-2.5 py-1 rounded-md">
                          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse inline-block" />
                          {result.history.find((stage: any) => stage.status === 'active')?.name || 'Selesai'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Warning/Status box */}
                  <div className={`rounded-xl border p-6 flex items-start space-x-4 shadow-sm ${
                    result.statusMessage.includes('Tidak') 
                      ? 'bg-rose-50 border-rose-100 text-rose-800'
                      : 'bg-[#FDB72B]/10 border-[#FDB72B]/30 text-[#10377E]'
                  }`}>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                      result.statusMessage.includes('Tidak') 
                        ? 'bg-rose-100 text-rose-600'
                        : 'bg-[#FDB72B] text-[#10377E]'
                    }`}>
                      {result.statusMessage.includes('Tidak') ? <AlertTriangle className="h-5 w-5" /> : <ClipboardCheck className="h-5 w-5" />}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-bold uppercase tracking-wide">{result.statusMessage}</h4>
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-800 font-bold text-[9px] uppercase">PROSES</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed font-medium">
                        {result.statusDetail}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Right side: Timeline */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                  <h3 className="font-display text-sm font-extrabold text-[#10377E] uppercase tracking-wider border-b border-gray-100 pb-3">
                    Tahapan Seleksi
                  </h3>

                  <div className="space-y-5 relative">
                    {/* Vertical timeline connector line */}
                    <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-100 -z-10"></div>

                    {result.history.map((stage) => {
                      const isDone = stage.status === 'done';
                      const isActive = stage.status === 'active';
                      return (
                        <div key={stage.id} className="flex items-start space-x-4">
                          <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 shrink-0 transition-all z-10 ${
                            isDone
                              ? 'bg-[#10377E] border-[#10377E] text-white shadow-2xs'
                              : isActive
                              ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                              : 'bg-white border-gray-200 text-gray-300'
                          }`}>
                            <CheckCircle2 className="h-3.5 w-3.5 fill-current" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className={`text-xs font-bold truncate ${isActive ? 'text-[#10377E] font-extrabold' : isDone ? 'text-gray-800' : 'text-gray-400'}`}>
                                {stage.name}
                              </p>
                              {stage.dateText && (
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                                  isActive
                                    ? 'bg-amber-100 text-amber-800'
                                    : isDone
                                    ? 'bg-indigo-50 text-[#10377E]'
                                    : 'bg-gray-100 text-gray-400'
                                }`}>
                                  {stage.dateText}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Estimated limit info banner */}
                  {result.statusDateLimit && (
                    <div className="rounded-2xl bg-[#10377E]/5 p-4 text-xs text-[#10377E] leading-relaxed flex items-start space-x-3 border border-indigo-100/50">
                      <BookOpen className="h-5 w-5 text-[#10377E] shrink-0 mt-0.5" />
                      <span>Hasil verifikasi administrasi akan diumumkan paling lambat <strong>{result.statusDateLimit}</strong>.</span>
                    </div>
                  )}

                </div>
              </motion.div>
            ) : (
              <motion.div
                key="notfound"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-3xl border border-rose-100 shadow-md p-10 text-center space-y-4 max-w-lg mx-auto"
                id="search-notfound-panel"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 mx-auto">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#10377E]">Nomor Peserta Tidak Ditemukan</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Kami tidak dapat menemukan data pendaftaran dengan nomor peserta <strong className="text-rose-600 font-mono">"{searchedNum}"</strong>. Harap periksa kembali penulisan nomor registrasi Anda dan pastikan tidak ada typo atau spasi tambahan.
                </p>
                <div className="pt-2 text-xs text-gray-400 leading-relaxed font-semibold">
                  Saran format: BPN-2027-XXXXX
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
