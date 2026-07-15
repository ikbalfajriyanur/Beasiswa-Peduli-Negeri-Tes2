import { useState, FormEvent } from 'react';
import { Heart, CheckCircle2, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

export default function DonationView() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    amount: '100000',
    customAmount: '',
    paymentMethod: 'qris',
    isAnonymous: false,
  });

  const [step, setStep] = useState<'form' | 'success'>('form');

  const presetAmounts = ['50000', '100000', '250000', '500000', '1000000'];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStep('success');
  };

  const finalAmount = formData.amount === 'custom' 
    ? parseInt(formData.customAmount || '0', 10) 
    : parseInt(formData.amount, 10);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="bg-gray-50 py-16 min-h-screen" id="donasi-view-page">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center mb-10">
          <Heart className="h-12 w-12 text-[#FDB72B] mx-auto mb-4 animate-bounce" />
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#10377E]">
            Salurkan Donasi Terbaik Anda
          </h1>
          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            Setiap rupiah yang Anda berikan dikonversi menjadi bimbingan, asrama, dan beasiswa untuk yatim & dhuafa berprestasi.
          </p>
        </div>

        {step === 'form' ? (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-10"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Preset Amounts */}
              <div className="space-y-4">
                <label className="block text-sm font-bold text-[#10377E] uppercase tracking-wide">
                  Pilih Nominal Donasi
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {presetAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setFormData({ ...formData, amount: amt })}
                      className={`py-4 px-3 rounded-xl font-bold transition-all border text-center cursor-pointer ${
                        formData.amount === amt
                          ? 'bg-[#10377E] text-[#FDB72B] border-[#10377E] shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {formatRupiah(parseInt(amt, 10))}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, amount: 'custom' })}
                    className={`py-4 px-3 rounded-xl font-bold transition-all border text-center cursor-pointer ${
                      formData.amount === 'custom'
                        ? 'bg-[#10377E] text-[#FDB72B] border-[#10377E] shadow-xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    Nominal Lain
                  </button>
                </div>

                {formData.amount === 'custom' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-2"
                  >
                    <div className="relative rounded-xl shadow-xs">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <span className="text-gray-500 font-bold">Rp</span>
                      </div>
                      <input
                        type="number"
                        required
                        min="10000"
                        placeholder="Minimal Rp 10.000"
                        value={formData.customAmount}
                        onChange={(e) => setFormData({ ...formData, customAmount: e.target.value })}
                        className="block w-full rounded-xl border border-gray-200 py-4 pl-12 pr-4 text-gray-900 font-semibold focus:border-[#10377E] focus:ring-1 focus:ring-[#10377E]"
                      />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Personal Data */}
              <div className="space-y-4">
                <label className="block text-sm font-bold text-[#10377E] uppercase tracking-wide">
                  Informasi Donatur
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 mb-1">Nama Lengkap</span>
                    <input
                      type="text"
                      required={!formData.isAnonymous}
                      disabled={formData.isAnonymous}
                      placeholder={formData.isAnonymous ? "Hamba Allah" : "Contoh: Budi Santoso"}
                      value={formData.isAnonymous ? "" : formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="block w-full rounded-xl border border-gray-200 p-4 text-sm focus:border-[#10377E] focus:ring-1 focus:ring-[#10377E] disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 mb-1">Alamat Email</span>
                    <input
                      type="email"
                      required
                      placeholder="Contoh: budi@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="block w-full rounded-xl border border-gray-200 p-4 text-sm focus:border-[#10377E] focus:ring-1 focus:ring-[#10377E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 mb-1">Nomor WhatsApp</span>
                    <input
                      type="tel"
                      required
                      placeholder="Contoh: 08123456789"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="block w-full rounded-xl border border-gray-200 p-4 text-sm focus:border-[#10377E] focus:ring-1 focus:ring-[#10377E]"
                    />
                  </div>
                  <div className="flex items-center pt-6">
                    <label className="relative flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isAnonymous}
                        onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked, name: e.target.checked ? 'Hamba Allah' : '' })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#10377E]"></div>
                      <span className="ml-3 text-sm font-semibold text-gray-600">Donasikan sebagai Hamba Allah</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-4">
                <label className="block text-sm font-bold text-[#10377E] uppercase tracking-wide">
                  Metode Pembayaran
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'qris', label: 'QRIS / E-Wallet', desc: 'GoPay, OVO, ShopeePay' },
                    { id: 'bca', label: 'BCA Transfer', desc: 'Virtual Account' },
                    { id: 'mandiri', label: 'Mandiri Transfer', desc: 'Virtual Account' },
                  ].map((pm) => (
                    <label
                      key={pm.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                        formData.paymentMethod === pm.id
                          ? 'border-[#10377E] bg-[#10377E]/5'
                          : 'border-slate-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#10377E] text-sm">{pm.label}</span>
                        <input
                          type="radio"
                          name="payment"
                          value={pm.id}
                          checked={formData.paymentMethod === pm.id}
                          onChange={() => setFormData({ ...formData, paymentMethod: pm.id })}
                          className="h-4 w-4 text-[#10377E] border-gray-300 focus:ring-[#10377E]"
                        />
                      </div>
                      <span className="text-[11px] text-gray-500 mt-2">{pm.desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Security info */}
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 flex items-center space-x-3 text-emerald-800 text-xs">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Pembayaran aman dienkripsi 256-bit SSL. Rekening resmi atas nama Yayasan Daarut Tauhiid Peduli.</span>
              </div>

              <button
                type="submit"
                id="submit-donation"
                className="w-full flex items-center justify-center rounded-xl bg-[#FDB72B] py-4 px-6 text-base font-bold text-[#10377E] hover:bg-[#e09f1b] transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-98"
              >
                <span>Konfirmasi Donasi Sebesar {formatRupiah(finalAmount)}</span>
                <ArrowRight className="h-5 w-5 ml-2" />
              </button>

            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center space-y-6"
            id="donation-success-panel"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#10377E]">
                Terima Kasih, Orang Baik!
              </h2>
              <p className="text-gray-500 max-w-md mx-auto text-sm">
                Donasi Anda sebesar <strong className="text-[#10377E] text-base">{formatRupiah(finalAmount)}</strong> telah berhasil kami catat dan siap disalurkan ke program beasiswa.
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 text-left max-w-md mx-auto border border-slate-200 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Muzakki / Donatur:</span>
                <span className="font-bold text-[#10377E]">{formData.isAnonymous ? 'Hamba Allah' : formData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Email:</span>
                <span className="font-medium">{formData.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Metode Pembayaran:</span>
                <span className="font-bold text-[#10377E] uppercase">{formData.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status Transaksi:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">Berhasil</span>
              </div>
            </div>

            {formData.paymentMethod === 'qris' && (
              <div className="space-y-2 pt-2">
                <span className="text-xs text-gray-500 block">Silakan scan kode QRIS resmi di bawah untuk menyelesaikan pembayaran:</span>
                <div className="border border-slate-200 rounded-xl p-4 w-44 h-44 mx-auto flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <img
                      src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=150&h=150&q=80"
                      alt="QRIS Mock"
                      className="w-32 h-32 object-contain mx-auto mix-blend-multiply"
                    />
                  </div>
                </div>
                <span className="text-[11px] text-gray-400 block font-mono">BPN-QRIS-MOCK-992381</span>
              </div>
            )}

            <div className="pt-4 max-w-md mx-auto">
              <button
                onClick={() => {
                  setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    amount: '100000',
                    customAmount: '',
                    paymentMethod: 'qris',
                    isAnonymous: false,
                  });
                  setStep('form');
                }}
                className="w-full flex items-center justify-center rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Kirim Donasi Lain
              </button>
            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
}
