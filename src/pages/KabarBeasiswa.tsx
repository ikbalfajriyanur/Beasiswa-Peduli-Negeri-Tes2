import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Calendar, User, ArrowRight, ArrowLeft, Heart, Share2, Facebook, Twitter, Instagram } from 'lucide-react';
import { ARTICLES } from '../data';
import { Article } from '../types';

interface KabarBeasiswaProps {
  onNavigate: (view: string) => void;
  selectedArticleId: string | null;
  onSelectArticle: (id: string | null) => void;
}

export default function KabarBeasiswa({ onNavigate, selectedArticleId, onSelectArticle }: KabarBeasiswaProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    'Semua',
    'Pelajar DT Peduli',
    'Adzkia Islamic School',
    'Santri PDF',
    'KTS',
    'Mahasiswa DT Peduli',
    'STAI DT',
    'RTQ',
  ];

  // If we have an article selected, we render the full detail page instead of the list!
  const selectedArticle = ARTICLES.find(art => art.id === selectedArticleId);

  // Filter articles based on query & category
  const filteredArticles = ARTICLES.filter((art) => {
    const matchesSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeCategory === 'Semua' || 
                            art.category.toLowerCase().includes(activeCategory.toLowerCase()) ||
                            (activeCategory === 'Pelajar DT Peduli' && art.category === 'Pelajar DT Peduli') ||
                            (activeCategory === 'RTQ' && art.category === 'RTQ');
    
    return matchesSearch && matchesCategory;
  });

  // Pagination constants
  const articlesPerPage = 6;
  const indexOfLastArticle = currentPage * articlesPerPage;
  const indexOfFirstArticle = indexOfLastArticle - articlesPerPage;
  const currentArticles = filteredArticles.slice(indexOfFirstArticle, indexOfLastArticle);
  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage) || 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleArticleClick = (artId: string) => {
    onSelectArticle(artId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedArticle) {
    // ----------------------------------------------------
    // ARTICLE DETAIL VIEW
    // ----------------------------------------------------
    return (
      <div className="bg-gray-50 min-h-screen py-10" id="article-detail-view">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          
          {/* Breadcrumbs / Back button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <button
              onClick={() => onSelectArticle(null)}
              id="back-to-kabar-btn"
              className="inline-flex items-center space-x-2 text-[#10377E] font-bold hover:underline cursor-pointer text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Kabar Beasiswa</span>
            </button>
            <div className="text-xs text-gray-400 font-medium">
              Beranda &gt; Kabar Beasiswa &gt; {selectedArticle.title.substring(0, 20)}...
            </div>
          </div>

          {/* Article Main Card */}
          <article className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-10 space-y-6">
            
            {/* Meta */}
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 bg-[#10377E] text-[#FDB72B] text-xs font-bold uppercase rounded-full">
                {selectedArticle.category}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#10377E] tracking-tight leading-tight">
                {selectedArticle.title}
              </h1>
              <div className="flex flex-wrap items-center text-xs text-gray-400 gap-4 pt-2">
                <span className="flex items-center space-x-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>{selectedArticle.date}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <User className="h-4 w-4" />
                  <span>{selectedArticle.author}</span>
                </span>
              </div>
            </div>

            {/* Featured Image */}
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-gray-100">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Body text content */}
            <div className="text-gray-700 text-sm sm:text-base leading-relaxed space-y-6 whitespace-pre-line font-sans pt-4">
              {selectedArticle.content}
            </div>

            {/* Share action buttons */}
            <div className="border-t border-gray-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">BAGIKAN ARTIKEL:</span>
              <div className="flex space-x-3">
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10377E]/5 text-[#10377E] hover:bg-[#10377E]/10 transition-colors cursor-pointer" title="Share Facebook">
                  <Facebook className="h-5 w-5" />
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10377E]/5 text-[#10377E] hover:bg-[#10377E]/10 transition-colors cursor-pointer" title="Share Twitter">
                  <Twitter className="h-5 w-5" />
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10377E]/5 text-[#10377E] hover:bg-[#10377E]/10 transition-colors cursor-pointer" title="Share Instagram">
                  <Instagram className="h-5 w-5" />
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10377E]/5 text-[#10377E] hover:bg-[#10377E]/10 transition-colors cursor-pointer" title="Salin Tautan">
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>

          </article>

          {/* Call to Donation under article */}
          <div className="bg-[#10377E] text-white rounded-xl p-8 mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-2 text-center md:text-left">
              <h4 className="font-display text-xl font-bold text-[#FDB72B]">Ingin Bantu Pelajar Lain Seperti Mereka?</h4>
              <p className="text-sm text-gray-300">Setiap rupiah donasi Anda melahirkan ribuan senyum dan masa depan cerah bagi santri dhuafa.</p>
            </div>
            <div className="md:col-span-4 flex justify-center md:justify-end">
              <button
                onClick={() => onNavigate('donasi')}
                className="rounded-xl bg-[#FDB72B] px-6 py-3 text-sm font-bold text-[#10377E] hover:bg-[#e09f1b] transition-all cursor-pointer"
              >
                Donasi Sekarang
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // ARTICLE LIST GRID VIEW
  // ----------------------------------------------------
  return (
    <div className="bg-gray-50 min-h-screen pb-20" id="kabar-list-view">
      
      {/* Hero Section */}
      <div className="bg-[#10377E] text-white py-16 text-center space-y-4" id="kabar-hero">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Kabar Beasiswa
        </h1>
        <p className="text-gray-300 text-sm max-w-xl mx-auto px-4">
          Jendela informasi seputar prestasi, kisah inspiratif penerima manfaat, berita kegiatan terbaru, dan perkembangan dunia pendidikan di Indonesia.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
        
        {/* Search and Filters Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          
          {/* Search bar on left */}
          <div className="lg:col-span-4">
            <div className="relative rounded-xl shadow-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Cari berita atau artikel..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="block w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-gray-900 focus:border-[#10377E] focus:outline-none focus:ring-1 focus:ring-[#10377E]"
              />
            </div>
          </div>

          {/* Filter pills on right */}
          <div className="lg:col-span-8 flex flex-wrap gap-2" id="kabar-category-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setCurrentPage(1);
                }}
                className={`py-2 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#10377E] text-[#FDB72B] shadow-xs font-extrabold scale-102'
                    : 'bg-white text-gray-600 border border-slate-200 hover:border-gray-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Highlight Banner: Render first article on page 1 if search/filter is empty */}
        {currentPage === 1 && searchQuery === '' && activeCategory === 'Semua' && ARTICLES.length > 0 && (
          <div 
            onClick={() => handleArticleClick(ARTICLES[0].id)}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 mb-12 cursor-pointer hover:shadow-md transition-all"
            id="featured-article-card"
          >
            <div className="lg:col-span-7 h-64 sm:h-80 w-full overflow-hidden rounded-lg bg-gray-100">
              <img
                src={ARTICLES[0].image}
                alt={ARTICLES[0].title}
                className="w-full h-full object-cover hover:scale-101 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
              <span className="inline-block self-start px-3 py-1 bg-[#FDB72B] text-[#10377E] text-[10px] font-extrabold uppercase rounded-full">
                BERITA UTAMA
              </span>
              <div className="text-xs text-gray-400 font-semibold">{ARTICLES[0].date}</div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#10377E] tracking-tight leading-snug hover:underline">
                {ARTICLES[0].title}
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
                {ARTICLES[0].excerpt}
              </p>
              <div className="flex items-center text-sm font-bold text-[#10377E] hover:text-[#e09f1b] transition-colors">
                <span>Baca Selengkapnya</span>
                <ArrowRight className="h-4 w-4 ml-2" />
              </div>
            </div>
          </div>
        )}

        {/* Articles Grid */}
        {currentArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="articles-grid">
            {currentArticles
              // Skip the first featured article on page 1 of 'Semua' so we don't duplicate it!
              .filter((art) => !(currentPage === 1 && searchQuery === '' && activeCategory === 'Semua' && art.id === ARTICLES[0].id))
              .map((art) => (
                <div
                  key={art.id}
                  onClick={() => handleArticleClick(art.id)}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full bg-gray-100">
                      <img
                        src={art.image}
                        alt={art.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 bg-[#10377E] text-[#FDB72B] px-3 py-1 rounded-full text-[10px] font-bold shadow-xs">
                        {art.category}
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      <span className="text-xs text-gray-400 font-semibold block">{art.date}</span>
                      <h3 className="font-display text-base font-bold text-[#10377E] tracking-tight hover:underline line-clamp-2 leading-snug">
                        {art.title}
                      </h3>
                      <p className="text-gray-500 text-xs leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 pt-0 flex items-center justify-between text-xs font-bold text-[#10377E] border-t border-gray-50 mt-4 pt-4">
                    <span>SELENGKAPNYA</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-16 text-center space-y-4 max-w-lg mx-auto">
            <Search className="h-10 w-10 text-gray-300 mx-auto" />
            <h3 className="font-display text-lg font-bold text-[#10377E]">Artikel Tidak Ditemukan</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Kata kunci atau filter kategori "{activeCategory}" yang Anda pilih tidak cocok dengan kabar beasiswa mana pun. Silakan coba pencarian lain.
            </p>
          </div>
        )}

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 mt-12" id="kabar-pagination">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-gray-100 shadow-xs text-gray-600 disabled:opacity-40 cursor-pointer"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#10377E] text-[#FDB72B] shadow-sm'
                    : 'bg-white border border-gray-100 shadow-xs text-gray-600 hover:border-gray-200'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-gray-100 shadow-xs text-gray-600 disabled:opacity-40 cursor-pointer"
            >
              &gt;
            </button>
          </div>
        )}

        {/* Bottom donation section */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8 mt-16 text-center space-y-6 max-w-4xl mx-auto">
          <Heart className="h-10 w-10 text-[#FDB72B] mx-auto animate-pulse" />
          <div className="space-y-2">
            <h3 className="font-display text-xl font-extrabold text-[#10377E]">Dukung Pendidikan Generasi Penerus Bangsa</h3>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">Satu donasi dari Anda adalah langkah besar bagi mereka untuk meraih cita-cita. Bergabunglah dalam misi kebaikan untuk menciptakan masa depan yang lebih cerah bagi Indonesia.</p>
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
