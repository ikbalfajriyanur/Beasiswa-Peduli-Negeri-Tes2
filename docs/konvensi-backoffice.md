# Konvensi Kode & Penamaan Back Office - Beasiswa Peduli Negeri (Tahap 0)

Dokumen ini mendefinisikan standar, konvensi penamaan, dan aturan struktural yang harus diikuti oleh seluruh pengembang selama membangun Sistem Back Office (Administrasi) Beasiswa Peduli Negeri. Hal ini penting untuk memastikan kerapian kode, kemudahan pemeliharaan, serta mencegah regresi pada halaman publik.

---

## I. Konvensi Struktur Folder

Seluruh kode yang berkaitan dengan fitur Back Office harus ditempatkan di dalam folder terisolasi `/src/backoffice/` dengan pembagian sub-direktori sebagai berikut:

*   `/src/backoffice/components/`: Berisi seluruh komponen visual UI khusus admin (seperti sidebar, tabel data, modal konfirmasi, form kelola, dll).
*   `/src/backoffice/pages/`: Berisi halaman utama admin (seperti dashboard statistik, daftar pendaftar, edit program, kelola berita, dll).
*   `/src/backoffice/services/`: Berisi kode logika, integrasi API, atau query database untuk operasi admin.

> **ATURAN MUTLAK:** Tidak boleh ada impor komponen visual atau halaman dari direktori `/src/backoffice/` ke direktori publik `/src/pages/` atau `/src/components/`, begitu pula sebaliknya. Semua fungsionalitas Back Office harus berdiri sendiri.

---

## II. Konvensi Penamaan Database (Skema Relasional)

Untuk menjaga konsistensi skema database relasional (jika diimplementasikan pada tahap selanjutnya), semua entitas harus mengikuti aturan penamaan berikut:

1.  **Nama Tabel (Prefix `tb_`):**
    Semua nama tabel menggunakan huruf kecil (*lowercase*) dengan awalan `tb_` diikuti nama entitas dalam Bahasa Indonesia.
    *   `tb_admin` : Menyimpan data autentikasi dan profil administrator.
    *   `tb_program` : Menyimpan data program beasiswa aktif.
    *   `tb_pendaftar` : Menyimpan data calon penerima beasiswa yang mendaftar.
    *   `tb_seleksi` : Menyimpan riwayat dan status tahapan seleksi pendaftar.
    *   `tb_berita` : Menyimpan data publikasi artikel/kabar beasiswa.
    *   `tb_faq` : Menyimpan data tanya-jawab interaktif.
    *   `tb_kontak` : Menyimpan pesan pertanyaan masuk dari calon pendaftar.

2.  **Nama Kolom (Camel Case / Snake Case):**
    Menggunakan *snake_case* untuk seluruh kolom tabel database guna mempermudah pemetaan dengan SQL standar.
    *   `id` (Primary Key, Serial/UUID)
    *   `created_at` (Timestamp saat baris dibuat)
    *   `updated_at` (Timestamp saat baris diubah)
    *   `status_pendaftaran` (Enum/Varchar status)

---

## III. Konvensi Penamaan Komponen & File React

1.  **File & Komponen Visual:**
    Menggunakan format **PascalCase** untuk seluruh file komponen admin dan nama fungsi komponennya.
    *   `AdminSidebar.tsx` -> `export default function AdminSidebar()`
    *   `DashboardCard.tsx` -> `export default function DashboardCard()`
    *   `PendaftarTable.tsx` -> `export default function PendaftarTable()`

2.  **Halaman Utama (Pages):**
    Menggunakan format **PascalCase** yang mencerminkan fungsi halaman administrasi tersebut.
    *   `Dashboard.tsx`
    *   `KelolaProgram.tsx`
    *   `KelolaPendaftar.tsx`
    *   `KelolaBerita.tsx`

---

## IV. Konvensi Navigasi & Menu Back Office

Menu navigasi admin pada sidebar utama dirancang menggunakan nama-nama fungsional yang humanis dan jelas sesuai PRD:

1.  **Dashboard** : Halaman ikhtisar berisi ringkasan statistik (jumlah pendaftar, kuota tersisa, total donasi).
2.  **Kelola Program** : Halaman untuk menambah, mengubah status (`OPEN` / `CLOSED`), serta memperbarui informasi kuota program beasiswa.
3.  **Kelola Pendaftar** : Pusat kontrol untuk melihat seluruh pendaftar, memfilter berdasarkan regional, mengubah status seleksi, dan mengunduh berkas fisik pendaftar.
4.  **Kelola Berita** : Halaman penulisan dan penyuntingan artikel/berita Kabar Beasiswa.
5.  **Kelola FAQ & Pesan** : Halaman manajemen tanya-jawab FAQ serta kotak masuk pertanyaan calon pendaftar dari halaman Panduan.
6.  **Kelola Donatur** : Halaman pencatatan riwayat transaksi konfirmasi donasi dari donatur publik.
