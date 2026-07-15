# Panduan & Checklist Backup Penuh Project - Beasiswa Peduli Negeri (Tahap 0)

Dokumen ini menyediakan panduan operasional langkah-demi-langkah bagi pengembang untuk melakukan pencadangan (*backup*) penuh terhadap seluruh aset kode sumber (*frontend/backend*), konfigurasi lingkungan, serta data statis/dinamis yang berjalan pada project Beasiswa Peduli Negeri.

---

## I. Checklist Backup Filesystem (Kode Sumber & Aset)

Langkah-langkah untuk mencadangkan seluruh struktur file dan folder project dari Gemini AI Studio:

- [ ] **Langkah 1: Ekspor Project via Menu AI Studio**
  - Klik ikon roda gigi (*Settings*) di pojok kanan atas layar navigasi AI Studio.
  - Pilih opsi **"Export to ZIP"** untuk mengunduh arsip lengkap kode sumber project saat ini langsung ke penyimpanan lokal komputer Anda.
  - Berikan label penamaan arsip yang rapi, contoh: `BPN-PublicWeb-Tahap0-Backup-[TANGGAL].zip`.

- [ ] **Langkah 2: Amankan Berkas Konfigurasi Lingkungan (.env)**
  - Karena berkas `.env` dan rahasia (*secrets*) tidak ikut serta dalam ekspor ZIP standar demi alasan keamanan, salin nilai rahasia secara manual dari menu pengaturan env platform.
  - Pastikan `.env.example` sudah terdokumentasi dengan variabel baru jika ada.

- [ ] **Langkah 3: Amankan Berkas Metadata Aplikasi**
  - Pastikan berkas `/metadata.json` telah diperiksa dan disalin isinya sebagai cadangan sekunder.

---

## II. Checklist Backup Data Berjalan (Data & Schema)

Karena sistem publik saat ini menggunakan database statis berupa berkas TypeScript (`src/data.ts`), langkah-langkah pencadangannya sangat mudah namun kritis:

- [ ] **Langkah 1: Pencadangan Berkas Data Statis (`src/data.ts`)**
  - Buat salinan berkas `/src/data.ts` di komputer lokal Anda atau di direktori backup sekunder.
  - Berkas ini memuat data berjalan berupa:
    *   `PARTNERS` (3 Data Mitra)
    *   `PROGRAMS` (7 Data Program)
    *   `ALUMNI` (3 Data Testimonial Alumni)
    *   `FAQ_ITEMS` (4 Data Pertanyaan Umum)
    *   `ARTICLES` (7 Data Berita Aktif)
    *   `MOCK_APPLICANTS` (3 Data Pelamar Percobaan Cek Status)
    *   `programQuotas` (Data pembagian lokasi kuota per program)

- [ ] **Langkah 2: Amankan Definisi Tipe Data (`src/types.ts`)**
  - Salin berkas `/src/types.ts` untuk memastikan konsistensi antarmuka (*interface*) saat migrasi atau penambahan database dinamis pada tahap berikutnya.

- [ ] **Langkah 3: Amankan Aset Gambar Gambar Lokal**
  - Pastikan seluruh aset gambar beresolusi tinggi di dalam folder `/src/assets/images/` disalin secara lengkap karena gambar tersebut dirujuk langsung oleh data dinamis di `src/data.ts`.

---

## III. Prosedur Pemulihan Sistem (Restore Checklist)

Jika terjadi kendala kritis selama pengembangan Back Office yang mengharuskan pemulihan sistem ke kondisi semula, ikuti langkah berikut:

1.  **Ekstraksi Kode Sumber:**
    Ekstrak file arsip `BPN-PublicWeb-Tahap0-Backup-[TANGGAL].zip` yang telah diunduh sebelumnya ke dalam folder kerja Anda.
2.  **Instalasi Dependensi:**
    Jalankan perintah penginstalan paket dependensi untuk memulihkan seluruh pustaka pendukung:
    ```bash
    npm install
    ```
3.  **Pengembalian Data Statis:**
    Salin kembali berkas `data.ts` yang dicadangkan ke dalam folder `/src/` jika terjadi perubahan atau korupsi data.
4.  **Verifikasi Jalur Kompilasi:**
    Jalankan perintah pengujian linter dan proses build lokal untuk memastikan tidak ada kesalahan sintaksis:
    ```bash
    npm run lint
    npm run build
    ```
