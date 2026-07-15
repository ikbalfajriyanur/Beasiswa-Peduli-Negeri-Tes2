# Dokumentasi Baseline Website Publik - Beasiswa Peduli Negeri (Tahap 0)

Dokumen ini mencatat kondisi *baseline* sistem publik aktif dari website **Beasiswa Peduli Negeri (BPN)** sebelum memulai pengembangan Sistem Back Office (Tahap 1 dan seterusnya). Dokumen ini berfungsi sebagai referensi utama agar seluruh pengembangan fitur baru tidak merusak, mengubah, atau mengganggu tampilan dan fungsionalitas publik yang sudah berjalan stabil.

---

## I. Inventarisasi Halaman Publik (8 Halaman Utama)

Berikut adalah rincian lengkap dari kedelapan halaman/fitur publik aktif yang terintegrasi di dalam aplikasi:

### 1. Beranda (Home)
*   **Route/View ID:** `'beranda'`
*   **Komponen Utama:** `src/pages/Home.tsx`
*   **Komponen Pendukung:** `src/components/AlumniCarousel.tsx`, `src/components/DonationCTA.tsx`
*   **Data & Informasi yang Ditampilkan:**
    *   **Hero Section:** Visual bertema edukasi (menggunakan aset `Hero_BPN.jpg`) dengan informasi pendaftaran periode 2027 telah dibuka, judul persuasif, penjelasan visi program, dan dua tombol aksi cepat (*"Daftar Program Sekarang"* dan *"Tentang Kami"*).
    *   **Jaringan Mitra Pendidikan:** Grid berputar/statis menampilkan logo dan nama 3 mitra penyalur beasiswa terintegrasi (`PARTNERS` di `src/data.ts`).
    *   **Dampak Program (Statistik):** Angka capaian penyaluran manfaat (5,800+ Penerima Manfaat, 7 Program Pendidikan, 28 Kota/Kabupaten, 20 Rumah Tahfidz, 1,000+ Alumni, 35 Mitra Pendidikan).
    *   **Pilih Program Beasiswa:** Filter kategori tab interaktif (*Pelajar*, *Mahasiswa*, *Beasiswa Hafidz*) yang memuat kartu program relevan secara real-time.
    *   **Manfaat Program:** Penjelasan 6 keunggulan utama program beasiswa (biaya pendidikan, pembinaan karakter, fasilitas asrama, program khidmat pengabdian, jangkauan nasional, serta kemudahan keberlanjutan jenjang studi).
    *   **Tahapan Pendaftaran:** Alur pendaftaran terperinci dari langkah 01 hingga 07 (Pendaftaran Online -> Verifikasi Dokumen -> Seleksi Administrasi -> Tes & Wawancara -> Pengumuman -> Registrasi Ulang -> Mulai Program).
    *   **Kisah Alumni:** Carousel ulasan/kesaksian dari penerima manfaat beasiswa yang sukses berkuliah atau bekerja.
    *   **Donation CTA:** Spanduk ajakan berdonasi dengan navigasi ke halaman donasi.

### 2. Program Beasiswa (Program Tabs)
*   **Route/View ID:** `'program'` (mengarahkan kembali ke `'beranda'` dan melakukan *smooth scroll* otomatis ke section `#pilih-program-section`).
*   **Komponen Utama:** Tersemat di dalam `src/pages/Home.tsx` (bagian tab filter program) dan dikendalikan oleh fungsi `handleNavigate` di `src/App.tsx`.
*   **Data & Informasi yang Ditampilkan:**
    *   Tiga tab navigasi: *Beasiswa Pelajar*, *Beasiswa Mahasiswa*, dan *Beasiswa Hafidz*.
    *   Kartu program dinamis yang menyaring data dari berkas `src/data.ts`.
    *   Setiap kartu menampilkan gambar representatif program, lencana status (`OPEN`), nama/judul lengkap beasiswa, kuota peserta yang tersedia, cuplikan deskripsi, serta tombol aksi *"Detail & Daftar"*.

### 3. Detail Program (Program Detail)
*   **Route/View ID:** `'program-detail'` (bergantung pada state `selectedProgramId`).
*   **Komponen Utama:** `src/pages/ProgramDetail.tsx`
*   **Komponen Pendukung:** `src/components/ProgramMap.tsx` (mengintegrasikan peta interaktif menggunakan pustaka Leaflet.js).
*   **Data & Informasi yang Ditampilkan:**
    *   **Header Detail:** Judul program, kategori, status pendaftaran, serta visualisasi spanduk program.
    *   **Deskripsi & Manfaat:** Penjelasan panjang mengenai visi dan misi khusus program beasiswa tersebut, durasi program, jenjang studi, serta lokasi pusat.
    *   **Detail Kuota Per-Wilayah:** Tabel terstruktur yang merinci pembagian kuota penerimaan berdasarkan wilayah regional beserta kuota spesifik untuk santri Ikhwan (Laki-laki) dan Akhwat (Perempuan) dari `programQuotas`.
    *   **Persyaratan Pendaftaran:** Daftar periksa (checklist) berkas-berkas yang wajib dipersiapkan calon pendaftar (seperti Pas Foto, SKTM, rapor, akta kelahiran, dsb.).
    *   **Lini Masa (Timeline):** Tanggal penting proses seleksi administratif hingga penetapan kelulusan.
    *   **Peta Sebaran Lokasi:** Integrasi Leaflet Map yang menandai koordinat kota-kota penyelenggara program beasiswa terkait.
    *   **Aksi Utama:** Tombol *"Daftar Sekarang"* (untuk memicu formulir pendaftaran) dan tombol *"Kembali"* ke halaman daftar program.

### 4. Berita (Kabar Beasiswa)
*   **Route/View ID:** `'kabar_beasiswa'` (bergantung pada state `selectedArticleId` untuk melihat detail artikel).
*   **Komponen Utama:** `src/pages/KabarBeasiswa.tsx`
*   **Data & Informasi yang Ditampilkan:**
    *   **Mode List (Daftar Artikel):**
        *   Kolom pencarian (*Search Bar*) interaktif untuk memfilter artikel secara real-time berdasarkan judul atau cuplikan.
        *   Pill filter kategori berita (*Semua*, *Pelajar DT Peduli*, *Adzkia Islamic School*, *Santri PDF*, *KTS*, *Mahasiswa DT Peduli*, *STAI DT*, *RTQ*).
        *   *Highlight Banner / Featured Article* (Artikel utama) yang menyajikan berita terpopuler/terbaru dengan ukuran besar di bagian atas.
        *   Grid kartu berita reguler (menampilkan tanggal rilis, kategori, judul, cuplikan berita, serta foto utama).
        *   Sistem paginasi (*Pagination*) jika artikel melebihi batas tampilan per halaman.
    *   **Mode Detail (Baca Artikel):**
        *   Navigasi remah roti (*Breadcrumbs*) dan tombol kembali.
        *   Judul lengkap berita, nama penulis, tanggal terbit, serta kategori.
        *   Konten artikel lengkap dengan pemeliharaan format baris baru (*whitespace-pre-line*).
        *   Aksi bagikan (*Social Share Buttons*) ke jejaring sosial (Facebook, Twitter, Instagram, dan salin tautan).
        *   CTA Donasi khusus di bagian bawah artikel.

### 5. FAQ (Frequently Asked Questions)
*   **Route/View ID:** `'faq'`
*   **Komponen Utama:** `src/pages/FAQ.tsx` (bagian akordion FAQ)
*   **Data & Informasi yang Ditampilkan:**
    *   **Accordion List:** Kumpulan tanya-jawab interaktif mengenai administrasi pendaftaran (biaya pendaftaran gratis, cara melihat pengumuman seleksi, ketentuan pembatasan pendaftaran satu program, serta prosedur perbaikan berkas yang telah dikirim).
    *   Tanya jawab beroperasi menggunakan transisi animasi halus dari pustaka `motion` (`AnimatePresence`).

### 6. Panduan (Inquiry & Contact Center)
*   **Route/View ID:** Dipicu melalui label menu "Panduan" di Navbar (mengarahkan ke view `'faq'`).
*   **Komponen Utama:** `src/pages/FAQ.tsx` (bagian formulir kontak and informasi operasional).
*   **Data & Informasi yang Ditampilkan:**
    *   **Layanan Kontak Cepat:** Pintasan tautan langsung ke WhatsApp Support Admin, email resmi institusi, serta rincian jam operasional admin (Senin - Jumat | 08.00 - 16.00 WIB).
    *   **Formulir Pertanyaan Langsung (Inquiry Form):** Form isian bagi calon pendaftar yang mengalami kendala teknis atau memiliki pertanyaan khusus. Input meliputi:
        *   Nama Lengkap
        *   Email Aktif
        *   Topik Pertanyaan (menggunakan komponen kustom *Dropdown*: *Pertanyaan Umum*, *Masalah Pendaftaran Online*, *Verifikasi Berkas / Status Seleksi*, atau *Saran & Masukan*).
        *   Isi detail pertanyaan (*Textarea*).
        *   Aksi kirim (*Submit*) yang akan menampilkan panel umpan balik sukses beranimasi jika pengiriman berhasil.

### 7. Formulir Pendaftaran (Registration Wizard)
*   **Route/View ID:** Dibuka sebagai komponen modal overlay (`#pendaftaran-modal`) di atas halaman `'program-detail'`.
*   **Komponen Utama:** `src/components/RegistrationForm.tsx`
*   **Data & Informasi yang Ditampilkan:**
    *   **Alur Pendaftaran Multi-Langkah (5 Tahap):**
        1.  **Langkah 1: Data Diri Pelamar** (Nama, NIK, NISN/NIM, Tempat/Tanggal Lahir, Jenis Kelamin, Agama, Nomor HP/WhatsApp, Email, serta pilihan Regional Penyelenggara Beasiswa).
        2.  **Langkah 2: Data Alamat & Kontak** (Alamat lengkap sesuai KTP, dan integrasi API eksternal wilayah administratif untuk memuat Provinsi, Kabupaten/Kota, Kecamatan, dan Kelurahan/Desa secara dinamis).
        3.  **Langkah 3: Data Pendidikan & Akademik** (Pilihan status sekolah aktif, pencarian data sekolah dinamis menggunakan API sekolah nasional, jurusan, semester, nilai rata-rata rapor/IPK, serta riwayat prestasi).
        4.  **Langkah 4: Data Orang Tua / Wali** (Nama ayah/ibu, status orang tua, pekerjaan, penghasilan bulanan, jumlah tanggungan, serta nomor HP darurat).
        5.  **Langkah 5: Unggah Berkas & Pernyataan** (Fasilitas unggah berkas PDF/Gambar berfitur *drag-and-drop* untuk Pas Foto, SKTM, KK, Rapor, Ijazah, dsb., persetujuan Pakta Integritas, serta ringkasan review data sebelum dikirim).
    *   **Umpan Balik Sukses:** Setelah data dikirim, sistem akan mengacak/membuat nomor pendaftaran unik (misal: `BPN-2027-xxxxx`) lengkap dengan kartu bukti pendaftaran yang dapat diunduh.

### 8. Cek Status (Cek Status Pendaftaran)
*   **Route/View ID:** `'cek_status'`
*   **Komponen Utama:** `src/pages/CekStatus.tsx`
*   **Data & Informasi yang Ditampilkan:**
    *   **Input Pencarian:** Form entri nomor pendaftaran pendaftar (format: `BPN-2027-xxxxx`).
    *   **Visualisasi Alur Seleksi (Stepper):** Representasi grafis vertikal/horizontal mengenai 7 tahap seleksi (Pendaftaran -> Dokumen Diterima -> Verifikasi Administrasi -> Tes & Wawancara -> Survei Lokasi -> Pengumuman -> Registrasi Ulang) dengan indikator warna (*Hijau/Selesai*, *Kuning/Sedang Berlangsung*, atau *Abu-abu/Belum Mulai*).
    *   **Informasi Status & Detail:** Pesan ringkas dari admin (seperti *"Menunggu Verifikasi Dokumen"*, *"Berkas Tidak Lengkap"*, atau *"Lolos Seleksi Administrasi"*) lengkap dengan deskripsi detail instruksi langkah selanjutnya.
    *   **Ekspor Kartu Bukti Pendaftaran:** Tombol terintegrasi untuk mengunduh ulang kartu bukti pendaftaran resmi berformat PDF beresolusi tinggi menggunakan pustaka `jsPDF`.

---

## II. Halaman Tambahan dalam Kode (Opsional / Terkait)

### 9. Tentang Kami
*   **Route/View ID:** `'tentang_kami'`
*   **Komponen Utama:** `src/pages/TentangKami.tsx`
*   **Deskripsi:** Memaparkan profil lembaga, sejarah berdirinya program Beasiswa Peduli Negeri, serta nilai-nilai karakter dasar (Ikhlas, Jujur, Tawadhu, dsb.) yang diterapkan dalam program pembinaan.

### 10. Donasi (Donation)
*   **Route/View ID:** `'donasi'`
*   **Komponen Utama:** `src/components/DonationView.tsx`
*   **Deskripsi:** Antarmuka khusus bagi donatur publik untuk mendukung pendanaan beasiswa, lengkap dengan rincian rekening transfer bank, *Virtual Account*, serta panduan konfirmasi donasi.

---

## III. Inventarisasi Data Berjalan (Running Data)

Berdasarkan berkas data statis aktif di `src/data.ts`, berikut adalah ringkasan struktur dan volume data publik saat ini:

### 1. Mitra Penyalur (Partners)
*   **Jumlah Data:** 3 Mitra Pendidikan
*   **Struktur Data:**
    ```typescript
    interface Partner {
      id: string;
      name: string;
      logo: string; // Resolusi lokal/import
    }
    ```

### 2. Program Beasiswa (Programs)
*   **Jumlah Data:** 7 Program Aktif
*   **Struktur Data:**
    ```typescript
    interface Program {
      id: string;
      title: string;
      category: 'Pelajar' | 'Mahasiswa' | 'Beasiswa Hafidz';
      quota: number;
      image: string;
      description: string;
      jenjang: string;
      durasi: string;
      lokasi: string;
      status: 'OPEN' | 'CLOSED';
      requirements: string[];
    }
    ```

### 3. Artikel Berita (Articles)
*   **Jumlah Data:** 7 Artikel Berjalan
*   **Struktur Data:**
    ```typescript
    interface Article {
      id: string;
      title: string;
      category: string;
      date: string;
      author: string;
      image: string;
      excerpt: string;
      content: string;
    }
    ```

### 4. Pelamar Percobaan (Mock Applicants)
*   **Jumlah Data:** 3 Nomor Pendaftaran Uji Coba
*   **Daftar Akun Uji Coba:**
    *   `BPN-2027-00125` (Nama: Ahmad Fauzi | Status: Menunggu Verifikasi Dokumen)
    *   `BPN-2027-00126` (Nama: Naila Putri | Status: Berkas Tidak Lengkap / Bermasalah)
    *   `BPN-2027-00345` (Nama: Siti Aminah | Status: Lolos Seleksi Administrasi / Menunggu Wawancara)

---

## IV. Kesimpulan Baseline Audit

Seluruh berkas halaman publik telah diidentifikasi dan dikonfirmasi dalam kondisi bekerja dengan baik. Tidak ada modifikasi atau penghapusan kode yang dilakukan pada tahap audit ini. Seluruh berkas asli di dalam folder `src/pages` dan `src/components` dipertahankan dalam kondisi murni untuk menjaga keutuhan sistem yang sudah tayang.
