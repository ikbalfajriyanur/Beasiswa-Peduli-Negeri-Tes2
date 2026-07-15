import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ShieldAlert, LogOut, ArrowRight, CheckCircle2, User, KeyRound, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import { backOfficeAuth, BackOfficeUser } from '../services/auth';

export default function BackOfficeLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<BackOfficeUser | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Lupa & Reset Password State
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [emailReset, setEmailReset] = useState('');
  const [tokenReset, setTokenReset] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [simulatedEmail, setSimulatedEmail] = useState<{
    to: string;
    subject: string;
    body: string;
    token: string;
  } | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Check existing session on mount
  useEffect(() => {
    async function checkSession() {
      const user = await backOfficeAuth.getCurrentUser();
      if (user) {
        setCurrentUser(user);
        // Automatically redirect to the dashboard shell
        window.history.pushState({}, '', '/backoffice/dashboard');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessBanner(null);

    // Minor validation
    if (!email.trim() || !password) {
      setError('Email dan kata sandi tidak boleh kosong.');
      setIsLoading(false);
      return;
    }

    const result = await backOfficeAuth.login(email, password);

    if (result.success && result.user) {
      setIsSuccess(true);
      setTimeout(() => {
        setCurrentUser(result.user || null);
        setIsSuccess(false);
        // Clear fields
        setEmail('');
        setPassword('');
        // Redirect to the dashboard shell
        window.history.pushState({}, '', '/backoffice/dashboard');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }, 1200);
    } else {
      setError(result.error || 'Terjadi kesalahan saat masuk.');
    }
    setIsLoading(false);
  };

  const handleLogout = async () => {
    setIsLoading(true);
    await backOfficeAuth.logout();
    setCurrentUser(null);
    setIsLoading(false);
  };

  const handleForgotPasswordRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessBanner(null);

    if (!emailReset.trim()) {
      setError('Email wajib diisi.');
      setIsLoading(false);
      return;
    }

    const result = await backOfficeAuth.requestForgotPassword(emailReset);

    if (result.success && result.simulatedEmail) {
      setSimulatedEmail(result.simulatedEmail);
      setSuccessBanner('Kode verifikasi reset kata sandi telah dikirimkan ke email Anda.');
      setMode('reset');
      setTokenReset('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(result.error || 'Gagal mengirim kode reset kata sandi.');
    }
    setIsLoading(false);
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!tokenReset.trim() || !newPassword || !confirmPassword) {
      setError('Semua bidang wajib diisi.');
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal harus 6 karakter.');
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      setIsLoading(false);
      return;
    }

    const result = await backOfficeAuth.resetPassword(emailReset, tokenReset, newPassword);

    if (result.success) {
      setSuccessBanner('Kata sandi berhasil diperbarui! Silakan login menggunakan kata sandi baru Anda.');
      // Pre-fill email on login page
      setEmail(emailReset);
      setPassword('');
      setMode('login');
      // Clear reset state
      setEmailReset('');
      setTokenReset('');
      setNewPassword('');
      setConfirmPassword('');
      setSimulatedEmail(null);
    } else {
      setError(result.error || 'Gagal menyetel ulang kata sandi.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" id="backoffice-login-container">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Branding */}
        <div className="flex justify-center mb-4">
          <div className="h-14 w-14 rounded-2xl bg-[#10377E] flex items-center justify-center shadow-lg shadow-[#10377E]/10 border border-slate-700/10">
            <KeyRound className="h-7 w-7 text-[#FDB72B]" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#10377E]">
          Beasiswa Peduli Negeri
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500 font-medium">
          Portal Administrasi Back Office
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-gray-100 sm:px-10 relative overflow-hidden" id="login-card">
          
          <AnimatePresence mode="wait">
            {/* 1. Success transition overlay */}
            {isSuccess && (
              <motion.div
                key="success-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#10377E] z-10 flex flex-col items-center justify-center text-white px-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: 'spring' }}
                >
                  <CheckCircle2 className="h-16 w-16 text-[#FDB72B] mx-auto mb-4" />
                </motion.div>
                <h3 className="text-xl font-bold mb-2">Autentikasi Berhasil</h3>
                <p className="text-slate-200 text-sm">Menyiapkan portal administrasi...</p>
              </motion.div>
            )}

            {/* 2. Authenticated State view */}
            {currentUser ? (
              <motion.div
                key="authenticated-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-center"
                id="authenticated-profile"
              >
                <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 mb-2">
                  <User className="h-8 w-8" />
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-gray-900" id="user-fullname">
                    {currentUser.nama_lengkap}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1" id="user-email">
                    {currentUser.email}
                  </p>
                  
                  <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800" id="user-role-badge">
                    {currentUser.peran}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl text-left border border-slate-100 space-y-2">
                  <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">Status Akses</div>
                  <div className="flex flex-col gap-1 text-sm text-gray-700">
                    <div className="flex items-center font-semibold">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                      Sesi Aktif — {currentUser.peran_sesi}
                    </div>
                    {currentUser.id_sekolah && (
                      <div className="text-xs text-gray-500 ml-4">
                        ID Sekolah Mitra: <span className="font-mono bg-gray-200 px-1.5 py-0.5 rounded text-gray-800">{currentUser.id_sekolah}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleLogout}
                    disabled={isLoading}
                    id="logout-button"
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Memproses...
                      </span>
                    ) : (
                      <>
                        <LogOut className="h-4 w-4 mr-2" />
                        Keluar dari Back Office
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : mode === 'forgot' ? (
              /* Lupa Kata Sandi View */
              <motion.div
                key="forgot-password-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Lupa Kata Sandi</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Masukkan email administrator pusat atau mitra sekolah Anda untuk meminta kode verifikasi reset kata sandi.
                  </p>
                </div>

                <form className="space-y-6" onSubmit={handleForgotPasswordRequest} id="forgot-password-form">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start text-red-700 text-xs gap-2"
                      >
                        <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                    {successBanner && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-emerald-50 border-l-4 border-emerald-500 rounded-lg flex items-start text-emerald-800 text-xs gap-2"
                      >
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{successBanner}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-1">
                    <label htmlFor="reset-email" className="block text-sm font-semibold text-gray-700">
                      Alamat Email Terdaftar
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={emailReset}
                        onChange={(e) => setEmailReset(e.target.value)}
                        placeholder="contoh: admin@sma1bandung.sch.id"
                        className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#10377E] hover:bg-[#0c2b63] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#10377E] transition-all hover:translate-y-[-1px] active:translate-y-[1px] duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Meminta Kode...
                        </span>
                      ) : (
                        <>
                          <span>Minta Kode Verifikasi</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                        setSuccessBanner(null);
                      }}
                      className="w-full flex justify-center items-center py-3 px-4 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 focus:outline-none transition-all duration-150 cursor-pointer"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Kembali ke Login
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : mode === 'reset' ? (
              /* Reset Password View */
              <motion.div
                key="reset-password-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Setel Ulang Kata Sandi</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Silakan masukkan kode token 6 digit yang telah dikirim ke email <strong>{emailReset}</strong> beserta kata sandi baru Anda.
                  </p>
                </div>

                {/* Simulated Email Box for Staging / Tester Verification */}
                {simulatedEmail && (
                  <div className="mb-5 p-4 bg-amber-50 rounded-xl border border-amber-200 text-left text-xs text-amber-900 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-amber-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Sistem Simulasi Email Staging</span>
                    </div>
                    <div className="space-y-1 font-mono text-[11px] leading-relaxed">
                      <div><span className="font-bold">Ke:</span> {simulatedEmail.to}</div>
                      <div><span className="font-bold">Subjek:</span> {simulatedEmail.subject}</div>
                      <div className="pt-1.5 border-t border-amber-200/50 text-amber-950 whitespace-pre-line bg-amber-100/50 p-2 rounded">
                        {simulatedEmail.body}
                      </div>
                      <div className="text-[10px] text-amber-700/80 italic">
                        *Salin token verifikasi di atas untuk melanjutkan pengujian reset.
                      </div>
                    </div>
                  </div>
                )}

                <form className="space-y-5" onSubmit={handleResetPasswordSubmit} id="reset-password-form">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start text-red-700 text-xs gap-2"
                      >
                        <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-1">
                    <label htmlFor="reset-token" className="block text-sm font-semibold text-gray-700">
                      Kode Token Verifikasi (6-Digit)
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <KeyRound className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="reset-token"
                        type="text"
                        required
                        maxLength={6}
                        placeholder="contoh: 123456"
                        value={tokenReset}
                        onChange={(e) => setTokenReset(e.target.value.replace(/\D/g, ''))}
                        className="block w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-center font-mono tracking-widest text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="new-password" className="block text-sm font-semibold text-gray-700">
                      Kata Sandi Baru
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="new-password"
                        type="password"
                        required
                        placeholder="Minimal 6 karakter"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="block w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="confirm-password" className="block text-sm font-semibold text-gray-700">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="confirm-password"
                        type="password"
                        required
                        placeholder="Masukkan kembali kata sandi baru"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="block w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all hover:translate-y-[-1px] active:translate-y-[1px] duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Memperbarui...
                        </span>
                      ) : (
                        <>
                          <span>Perbarui Kata Sandi</span>
                          <CheckCircle2 className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                      }}
                      className="w-full flex justify-center items-center py-3 px-4 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 focus:outline-none transition-all duration-150 cursor-pointer"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Ubah Email Reset
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              /* 3. Login Form view */
              <motion.div
                key="login-form-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <form className="space-y-6" onSubmit={handleLogin} id="backoffice-login-form">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start text-red-700 text-sm gap-2"
                        id="error-banner"
                      >
                        <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                    {successBanner && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-emerald-50 border-l-4 border-emerald-500 rounded-lg flex items-start text-emerald-800 text-xs gap-2"
                      >
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{successBanner}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-1">
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                      Alamat Email
                    </label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contoh: admin@beasiswapeduli.org"
                        className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                        Kata Sandi
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setEmailReset(email);
                          setError(null);
                          setSuccessBanner(null);
                        }}
                        className="text-xs font-bold text-[#10377E] hover:text-[#0c2b63] focus:outline-none"
                      >
                        Lupa Kata Sandi?
                      </button>
                    </div>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10377E]/20 focus:border-[#10377E] text-sm text-gray-900 placeholder-gray-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      id="login-submit-button"
                      className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#10377E] hover:bg-[#0c2b63] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#10377E] transition-all hover:translate-y-[-1px] active:translate-y-[1px] duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Memverifikasi...
                        </span>
                      ) : (
                        <>
                          <span>Masuk Portal Admin</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400">
        &copy; 2026 Yayasan Beasiswa Peduli Negeri. Hak Cipta Dilindungi Undang-Undang.
      </div>
    </div>
  );
}
