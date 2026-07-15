import { useState, FormEvent, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, MessageSquare, PhoneCall, Mail, Send, CheckCircle2 } from 'lucide-react';
import { FAQ_ITEMS } from '../data';

interface DropdownOption {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  className?: string;
}

function CustomDropdown({
  value,
  onChange,
  options,
  className = ''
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
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#10377E] bg-white text-left text-gray-700 cursor-pointer font-semibold ${className}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : value}
        </span>
        <ChevronDown className={`h-4 w-4 ml-2 flex-shrink-0 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-[240px] overflow-y-auto custom-scrollbar">
          <ul className="py-1">
            {options.map((opt, index) => {
              const isSelected = opt.value === value;
              return (
                <li key={index}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 text-xs font-semibold border-b border-gray-50 last:border-0 ${
                      isSelected
                        ? 'bg-[#10377E] text-white'
                        : 'text-gray-700 hover:bg-slate-100 cursor-pointer'
                    }`}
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

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Pertanyaan Umum',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20 animate-fadeIn" id="faq-view">
      
      {/* Hero Section */}
      <div className="bg-[#10377E] text-white py-16 text-center space-y-4" id="faq-hero">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          FAQ &amp; Pusat Bantuan
        </h1>
        <p className="text-gray-300 text-sm max-w-xl mx-auto px-4 leading-relaxed">
          Temukan jawaban cepat atas pertanyaan yang sering diajukan mengenai persyaratan, mekanisme pendaftaran, serta pembinaan Beasiswa Peduli Negeri.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 mt-12 space-y-16">
        
        {/* Accordion FAQ List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-4" id="accordion-section">
          <h2 className="font-display text-xl font-extrabold text-[#10377E] border-b border-gray-100 pb-4 mb-6">
            Pertanyaan yang Sering Diajukan
          </h2>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div 
                  key={idx} 
                  className="border border-slate-200 rounded-lg overflow-hidden bg-gray-50/50"
                  id={`faq-item-${idx}`}
                >
                  <button
                    onClick={() => toggleAccordion(idx)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold text-sm sm:text-base text-[#10377E] hover:bg-gray-100/50 transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`h-5 w-5 text-[#FDB72B] shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                      >
                        <div className="p-5 pt-0 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 bg-white">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Butuh Bantuan Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="butuh-bantuan-section">
          
          {/* Quick Contact buttons column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold tracking-wider text-[#10377E] uppercase">Butuh Bantuan?</span>
              <h2 className="font-display text-2xl font-extrabold text-[#10377E]">Hubungi Layanan Admin Kami</h2>
              <p className="text-gray-500 text-xs leading-relaxed">
                Jika Anda memiliki pertanyaan spesifik yang belum terjawab di atas, tim support kami siap melayani Anda melalui saluran berikut.
              </p>
            </div>

            <div className="space-y-3">
              <a 
                href="https://wa.me/622212345678" 
                target="_blank" 
                rel="noreferrer"
                id="contact-whatsapp"
                className="flex items-center space-x-4 p-4 rounded-lg bg-emerald-50 border border-emerald-100 hover:bg-emerald-100/50 transition-colors cursor-pointer group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-2xs">
                  <PhoneCall className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">WhatsApp Support</h4>
                  <p className="text-sm font-bold text-emerald-800 group-hover:underline">+62 22 1234 5678</p>
                </div>
              </a>

              <a 
                href="mailto:info@pedulinegeri.id"
                id="contact-email"
                className="flex items-center space-x-4 p-4 rounded-lg bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/50 transition-colors cursor-pointer group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10377E] text-white shadow-2xs">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kirim Pertanyaan</h4>
                  <p className="text-sm font-bold text-[#10377E] group-hover:underline">info@pedulinegeri.id</p>
                </div>
              </a>

              <div className="flex items-center space-x-4 p-4 rounded-lg bg-gray-50 border border-slate-200">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-200 text-gray-600">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Jam Operasional Admin</h4>
                  <p className="text-sm font-bold text-gray-700">Senin - Jumat | 08.00 - 16.00 WIB</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form column */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8" id="inquiry-form-card">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h3 className="font-display text-base font-bold text-[#10377E] uppercase tracking-wide border-b border-gray-100 pb-3">
                  Kirim Pertanyaan Langsung
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 p-3 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Email Aktif</label>
                    <input
                      type="email"
                      required
                      placeholder="Contoh: budi@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 p-3 focus:ring-1 focus:ring-[#10377E] focus:border-[#10377E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Topik Pertanyaan</label>
                  <CustomDropdown
                    value={formData.subject}
                    onChange={(val) => setFormData({ ...formData, subject: val })}
                    options={[
                      { value: 'Pertanyaan Umum', label: 'Pertanyaan Umum' },
                      { value: 'Masalah Pendaftaran Online', label: 'Masalah Pendaftaran Online' },
                      { value: 'Verifikasi Berkas / Status Seleksi', label: 'Verifikasi Berkas / Status Seleksi' },
                      { value: 'Saran & Masukan', label: 'Saran & Masukan' }
                    ]}
                    className="p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#10377E] uppercase mb-1">Isi Pertanyaan Anda</label>
                  <textarea
                    required
                    placeholder="Tuliskan detail kendala atau pertanyaan yang ingin ditanyakan..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 p-3 focus:ring-1 focus:ring-[#10377E] h-28 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  id="submit-inquiry"
                  className="w-full flex items-center justify-center rounded-xl bg-[#FDB72B] py-3.5 text-sm font-bold text-[#10377E] hover:bg-[#e09f1b] transition-all cursor-pointer shadow-sm font-sans"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Kirim Pertanyaan
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 space-y-5"
                id="inquiry-success-panel"
              >
                <div className="h-14 w-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-extrabold text-[#10377E]">Pertanyaan Terkirim!</h3>
                  <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                    Terima kasih, <strong className="text-[#10377E]">{formData.name}</strong>. Pesan Anda mengenai "{formData.subject}" berhasil disimpan. Admin kami akan segera membalasnya melalui email yang tercantum.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', subject: 'Pertanyaan Umum', message: '' });
                  }}
                  className="rounded-xl border border-gray-200 py-2.5 px-6 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Kirim Pesan Lain
                </button>
              </motion.div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
