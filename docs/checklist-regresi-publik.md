# Checklist Verifikasi Regresi Halaman Publik - Beasiswa Peduli Negeri (Tahap 0)

Dokumen ini adalah daftar verifikasi wajib (*regression checklist*) yang harus dijalankan dan ditandai setelah penyelesaian setiap tahap pengembangan Sistem Back Office. Tujuannya adalah memastikan bahwa penambahan fitur admin baru sama sekali tidak mengubah tampilan, tata letak, fungsi, maupun performa dari kedelapan halaman publik yang sudah aktif berjalan.

---

## I. Matriks Halaman Publik yang Harus Diverifikasi

| No | Nama Halaman / Fitur Publik | File Komponen Utama | Parameter Verifikasi Utama | Status |
|----|------------------------------|---------------------|----------------------------|--------|
| 1  | Beranda (Home)               | `src/pages/Home.tsx` | Hero Banner, Mitra, Grafik Dampak, Tab Program | [ ] |
| 2  | Program Beasiswa             | `src/pages/Home.tsx` | Tab Filter Kategori, Kartu Program Terfilter | [ ] |
| 3  | Detail Program               | `src/pages/ProgramDetail.tsx` | Persyaratan, Alur Seleksi, Detail Kuota, Peta Leaflet | [ ] |
| 4  | Berita (Kabar Beasiswa)      | `src/pages/KabarBeasiswa.tsx` | Pencarian, Filter Kategori, Grid Berita, Detail Baca | [ ] |
| 5  | FAQ (Frequently Asked Qs)   | `src/pages/FAQ.tsx`  | Akordion Interaktif (Buka-Tutup), Transisi Animasi | [ ] |
| 6  | Panduan (Kontak & Inquiry)   | `src/pages/FAQ.tsx`  | Formulir Pertanyaan Calon Pendaftar & Feedback Sukses | [ ] |
| 7  | Formulir Pendaftaran         | `src/components/RegistrationForm.tsx` | 5 Tahap Formulir Wizard, Integrasi API Wilayah/Sekolah, Unduh PDF | [ ] |
| 8  | Cek Status                   | `src/pages/CekStatus.tsx` | Cek Nomor Pendaftaran, Stepper Riwayat Status, Ekspor PDF | [ ] |

---

## II. Rincian Poin Pengujian Regresi

### 1. Pengujian Halaman Beranda (`'beranda'`)
*   [ ] Pastikan Navbar utama merender logo BPN dengan proporsi ukuran yang benar dan sticky di bagian atas halaman saat discroll.
*   [ ] Pastikan tombol *"Daftar Program Sekarang"* mengarah ke section `#pilih-program-section` atau detail program yang valid.
*   [ ] Pastikan grid Jaringan Mitra Pendidikan menampilkan logo dengan referrer-policy yang aman.
*   [ ] Pastikan Carousel ulasan alumni berjalan secara otomatis atau interaktif tanpa adanya error javascript di console.

### 2. Pengujian Program Beasiswa (Saringan Tab)
*   [ ] Klik setiap tab kategori (*Pelajar*, *Mahasiswa*, *Beasiswa Hafidz*) pada halaman utama dan pastikan kartu program tersaring secara instan tanpa perlu reload halaman.
*   [ ] Pastikan data kuota, lencana status (`OPEN`), dan nama program cocok dengan isi dari `src/data.ts`.

### 3. Pengujian Detail Program (`'program-detail'`)
*   [ ] Masuk ke detail salah satu program (misalnya *Beasiswa Pelajar*) dan pastikan peta interaktif Leaflet.js ter-render dengan sempurna di bagian bawah.
*   [ ] Pastikan peta dapat digeser (pan/zoom) dan pin lokasi regional beasiswa tampil dengan benar.
*   [ ] Pastikan tabel rincian kuota regional Ikhwan/Akhwat terisi dengan benar.

### 4. Pengujian Berita (`'kabar_beasiswa'`)
*   [ ] Coba ketik kata kunci pencarian pada bar pencarian dan pastikan daftar berita menyaring artikel secara real-time.
*   [ ] Klik salah satu kartu berita dan pastikan masuk ke mode baca penuh tanpa ada bagian teks yang terpotong.
*   [ ] Pastikan tombol kembali berfungsi memulihkan mode list berita semula.

### 5. Pengujian FAQ
*   [ ] Klik pada judul pertanyaan di akordion FAQ dan pastikan animasi perluasan konten tanya-jawab berjalan mulus dari pustaka `motion`.

### 6. Pengujian Formulir Pertanyaan (Panduan)
*   [ ] Isi data uji pada form pertanyaan di halaman FAQ/Panduan, tekan tombol kirim, dan pastikan notifikasi umpan balik sukses beranimasi muncul.

### 7. Pengujian Formulir Pendaftaran (Modal Wizard)
*   [ ] Klik tombol pendaftaran pada salah satu program beasiswa untuk menampilkan modal `#pendaftaran-modal`.
*   [ ] Pastikan transisi antar 5 tahap pendaftaran dapat maju dan mundur tanpa menghilangkan data input sebelumnya.
*   [ ] Pastikan pengisian wilayah administratif (Provinsi -> Kabupaten -> Kecamatan -> Kelurahan) mengambil data dinamis melalui API eksternal secara berjenjang.
*   [ ] Pastikan pengiriman form akhir berhasil menerbitkan Nomor Pendaftaran kustom dan meluncurkan file unduhan PDF bukti pendaftaran.

### 8. Pengujian Cek Status Pendaftaran
*   [ ] Masuk ke menu Cek Status, masukkan salah satu nomor pendaftaran uji coba (misalnya: `BPN-2027-00345`).
*   [ ] Pastikan stepper grafis menampilkan penanda tahapan yang sesuai (misal: Lolos Seleksi Administrasi berwarna hijau/kuning).
*   [ ] Klik tombol *"Unduh Kartu Pendaftaran"* dan pastikan dokumen PDF berukuran pas berhasil ter-render secara otomatis di folder unduhan browser Anda.
