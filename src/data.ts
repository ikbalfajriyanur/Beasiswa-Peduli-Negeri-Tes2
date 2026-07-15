import { Article, Program, Partner, Alumni, FAQItem, ApplicantStatus } from './types';
import smkDtLogo from './assets/images/smk_dt_fullday_logo_1783063128091.jpg';
import pdfDtLogo from './assets/images/pdf_dt_logo_1783063139065.jpg';
import ktsLogo from './assets/images/kts_logo_1783063150355.jpg';
import peduliBeasiswaPelajar from "./assets/images/peduli-beasiswa-pelajar.jpg";
import peduliBeasiswaAdzkia from "./assets/images/Adzkia.jpg"
import peduliBeasiswaPesantren from "./assets/images/santri-pdf.jpg"
import peduliBeasiswaKampungTauhid from "./assets/images/kampung-tauhid.jpg"
import beasiswaMahasiswaKhodimulUmmah from "./assets/images/mahasiswa-dt.jpg"
import beasiswaMahasiswaStaiDt from "./assets/images/stai.jpg"
import peduliRumahTahfidz from "./assets/images/RTQ.jpg"

export const PARTNERS: Partner[] = [
  { id: '1', name: 'SMK DT Fullday School', logo: smkDtLogo },
  { id: '2', name: 'PDF Daarut Tauhiid', logo: pdfDtLogo },
  { id: '3', name: 'Kampoeng Tauhiid Sriwijaya', logo: ktsLogo },
];

export const PROGRAMS: Program[] = [
  {
    id: 'beasiswa-pelajar',
    title: 'Peduli Beasiswa Pelajar',
    category: 'Pelajar',
    quota: 31,
    image: peduliBeasiswaPelajar,
    description: 'Program bantuan pendidikan bagi siswa SMP dan SMA yang memberikan dukungan biaya SPP, uang saku, serta program pendampingan karakter dan pengembangan diri untuk mencetak generasi yang unggul dan berakhlak mulia.',
    jenjang: 'SMP / SMA',
    durasi: '1 Tahun',
    lokasi: 'Bandung',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'SKTM atau bukti bansos: Surat Keterangan Tidak Mampu atau kartu bantuan sosial.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'Ijazah: Salinan ijazah pendidikan terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Akta kelahiran: Salinan akta kelahiran calon penerima.',
      'Sertifikat prestasi: Bukti prestasi akademik maupun non-akademik.',
      'Surat sehat dokter: Surat keterangan sehat dari instansi medis.'
    ]
  },
  {
    id: 'beasiswa-adzkia-islamic-school',
    title: 'Peduli Beasiswa Adzkia',
    category: 'Pelajar',
    quota: 10,
    image: peduliBeasiswaAdzkia,
    description: 'Peduli Beasiswa Adzkia hadir untuk memberikan kesempatan kepada siswa dan siswi jenjang SMP hingga SMA untuk mendapatkan pendidikan berkualitas di Adzkia Islamic School. Melalui program ini, peserta tidak hanya memperoleh dukungan biaya pendidikan, tetapi juga pembinaan karakter, penguatan nilai-nilai Islami, serta pengembangan potensi diri agar tumbuh menjadi generasi unggul yang siap menghadapi masa depan.',
    jenjang: 'SMP / SMA',
    durasi: '3 Tahun',
    lokasi: 'Tangerang Selatan',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'SKTM atau bukti bansos: Surat Keterangan Tidak Mampu atau kartu bantuan sosial.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Akta kelahiran: Salinan akta kelahiran calon penerima.',
      'Surat rekomendasi sekolah: Surat rekomendasi dari kepala sekolah asal.'
    ]
  },
  {
    id: 'pendidikan-diniyah-formal-dt',
    title: 'Peduli Beasiswa Pesantren',
    category: 'Pelajar',
    quota: 15,
    image: peduliBeasiswaPesantren,
    description: 'Peduli Beasiswa Pesantren merupakan pendidikan formal setingkat SMP and SMA yang berada dibawah Kementrian Agama Republik Indonesia, berbasis tradisi pesantren salaf dengan kurikulum khas pesantren Daarut Tauhid.',
    jenjang: 'SMP / SMA',
    durasi: '3 Tahun',
    lokasi: 'Bandung',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'Surat rekomendasi DKM atau tokoh masyarakat.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Lolos tes bacaan Al-Qur\'an dan dasar-dasar keagamaan.'
    ]
  },
  {
    id: 'beasiswa-kampung-tauhid-sriwijaya',
    title: 'Peduli Beasiswa Kampung Tauhid',
    category: 'Pelajar',
    quota: 9,
    image: peduliBeasiswaKampungTauhid,
    description: 'Peduli Beasiswa Kampung Tauhid adalah program beasiswa full yang diperuntukkan bagi siswa dan siswi SMP dan SMA. Program ini memberikan dukungan penuh terhadap kebutuhan pendidikan peserta sehingga mereka dapat fokus belajar, berkembang, dan meraih prestasi.',
    jenjang: 'SMP / SMA',
    durasi: '3 Tahun',
    lokasi: 'Palembang',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'SKTM atau bukti bansos: Surat Keterangan Tidak Mampu atau kartu bantuan sosial.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Akta kelahiran: Salinan akta kelahiran calon penerima.',
      'Surat sehat dokter: Surat keterangan sehat dari instansi medis.'
    ]
  },
  {
    id: 'beasiswa-mahasiswa',
    title: 'Beasiswa Mahasiswa Khodimul Ummah',
    category: 'Mahasiswa',
    quota: 85,
    image: beasiswaMahasiswaKhodimulUmmah,
    description: 'Beasiswa Mahasiswa Khodimul Ummah memberikan bantuan biaya pendidikan bagi mahasiswa semester 5–8 untuk mendukung penyelesaian studi hingga lulus. Program ini juga dilengkapi dengan pembinaan karakter, kepemimpinan, dan pengembangan diri sebagai bekal menjadi generasi yang berkontribusi bagi masyarakat.',
    jenjang: 'S1 (Semester 5–8)',
    durasi: '2 Tahun',
    lokasi: 'Nasional',
    status: 'OPEN',
    requirements: [
      'Pas Foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'Transkrip Nilai: IPK minimal 3.00.',
      'KTP Orang Tua: Identitas resmi orang tua atau wali.',
      'Akta Kelahiran: Salinan akta kelahiran calon penerima.',
      'Surat Sehat Dokter: Surat keterangan sehat dari instansi medis resmi.',
      'SKTM: Surat Keterangan Tidak Mampu dari kelurahan/desa setempat.',
      'Kartu Keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Sertifikat Prestasi: Bukti prestasi akademik maupun non-akademik.'
    ]
  },
  {
    id: 'beasiswa-mahasiswa-stai-dt',
    title: 'Beasiswa Mahasiswa STAI DT',
    category: 'Mahasiswa',
    quota: 0,
    image: beasiswaMahasiswaStaiDt,
    description: 'Program beasiswa penuh yang diselenggarakan di STAI DT bagi mahasiswa berprestasi dari keluarga kurang mampu, yatim, dan dhuafa. Menyediakan pendidikan, asrama, serta pembinaan karakter dan pengembangan kompetensi.',
    jenjang: 'S1',
    durasi: '4 Tahun',
    lokasi: 'Bandung',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'SKTM atau bukti bansos: Surat Keterangan Tidak Mampu atau kartu bantuan sosial.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'Ijazah: Salinan ijazah pendidikan terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Akta kelahiran: Salinan akta kelahiran calon penerima.',
      'Sertifikat prestasi: Bukti prestasi akademik maupun non-akademik.',
      'Surat sehat dokter: Surat keterangan sehat dari instansi medis.'
    ]
  },
  {
    id: 'rumah-tahfidz',
    title: 'Peduli Rumah Tahfidz Al-Qur\'an',
    category: 'Beasiswa Hafidz',
    quota: 151,
    image: peduliRumahTahfidz,
    description: 'Program Peduli Rumah Tahfidz Al-Qur\'an merupakan program beasiswa penuh yang memberikan fasilitas pendidikan dan pembinaan selama 3 tahun bagi para calon penghafal Al-Qur\'an. Seluruh kebutuhan utama santri, mulai dari biaya pendidikan hingga pembinaan tahfidz, difasilitasi sehingga peserta dapat fokus menghafal Al-Qur\'an dalam lingkungan yang kondusif dan berlandaskan nilai-nilai Islam.',
    jenjang: 'Masyarakat / Lulusan SMA',
    durasi: '2 Tahun',
    lokasi: 'Bogor & Bandung',
    status: 'OPEN',
    requirements: [
      'Pas foto 3x4: Foto terbaru ukuran 3x4 berwarna.',
      'SKTM atau bukti bansos: Surat Keterangan Tidak Mampu atau kartu bantuan sosial.',
      'Rapor 3 semester: Salinan nilai rapor tiga semester terakhir.',
      'Ijazah: Salinan ijazah pendidikan terakhir.',
      'KTP orang tua: Identitas resmi orang tua atau wali.',
      'Kartu keluarga: Salinan Kartu Keluarga (KK) terbaru.',
      'Akta kelahiran: Salinan akta kelahiran calon penerima.',
      'Sertifikat prestasi: Bukti prestasi akademik maupun non-akademik.',
      'Surat sehat dokter: Surat keterangan sehat dari instansi medis.'
    ]
  }
];

export const ALUMNI: Alumni[] = [
  {
    id: '1',
    name: 'Ahmad Fauzi',
    role: 'Alumni Beasiswa Mahasiswa',
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80',
    quote: '"Alhamdulillah bersyukur banget bisa mendapatkan kesempatan untuk bisa merasakan manfaat dari beasiswa DT Peduli, dengan perantara beasiswa ini saya bisa menyelesaikan pendidikan SMA dan bahkan bisa melanjutkan ke perguruan tinggi negeri."'
  },
  {
    id: '2',
    name: 'Naila Putri',
    role: 'Alumni Beasiswa Pelajar',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    quote: '"Pendidikan di Adzkia Islamic School membuka wawasan saya. Bukan hanya ilmu pengetahuan, tapi kemandirian dan kedisiplinan yang kini sangat berguna di dunia kerja."'
  },
  {
    id: '3',
    name: 'Muhammad Rizki',
    role: 'Alumni Beasiswa Santri',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    quote: '"Menghafal Al-Qur\'an sambil tetap berprestasi akademik adalah mimpi yang jadi nyata. Lingkungan yang Islami sangat mendukung proses belajar saya selama 4 tahun."'
  }
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Apakah pendaftaran beasiswa ini dipungut biaya?',
    answer: 'Tidak. Pendaftaran Beasiswa Peduli Negeri sepenuhnya gratis dan tidak dipungut biaya apa pun. Hati-hati terhadap penipuan yang mengatasnamakan DT Peduli atau Beasiswa Peduli Negeri.'
  },
  {
    id: 'faq-2',
    question: 'Bagaimana cara mengetahui hasil seleksi?',
    answer: 'Anda dapat memeriksa hasil seleksi secara langsung melalui menu "Cek Status" di website ini menggunakan nomor peserta Anda. Selain itu, pengumuman resmi juga akan dikirimkan melalui email dan WhatsApp terdaftar.'
  },
  {
    id: 'faq-3',
    question: 'Bolehkah mendaftar lebih dari satu program?',
    answer: 'Setiap calon pendaftar hanya diperbolehkan mendaftar satu program beasiswa pada periode pendaftaran yang sama agar proses seleksi berjalan adil dan merata.'
  },
  {
    id: 'faq-4',
    question: 'Dapatkah saya memperbaiki dokumen setelah diunggah?',
    answer: 'Dokumen yang sudah dikirimkan tidak dapat diubah kembali secara mandiri di website. Jika terdapat kesalahan krusial, silakan hubungi WhatsApp Support Admin dengan melampirkan nomor peserta Anda.'
  }
];

export const ARTICLES: Article[] = [
  {
    id: 'article-1',
    title: 'Wisuda Angkatan XVIII Adzkia Islamic School, Dari Ilmu Menuju Cahaya, Dari Akhlak Menuju Mulia',
    category: 'Adzkia Islamic School',
    date: '18 Juni 2026',
    author: 'Admin Media Pusat',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'SMP dan SMA Adzkia Islamic School Pesantren Daarut Tauhiid Tangerang Selatan sukses menyelenggarakan Wisuda Angkatan XVIII Tahun Ajaran 2025-2026 pada Selasa (9/6/2026) di Aula Masjid Daarut Tauhiid Al Hadi, Tangerang Selatan...',
    content: `SMP dan SMA Adzkia Islamic School Pesantren Daarut Tauhiid Tangerang Selatan sukses menyelenggarakan Wisuda Angkatan XVIII Tahun Ajaran 2025-2026 pada Selasa (9/6/2026) di Aula Masjid Daarut Tauhiid Al Hadi, Tangerang Selatan. Mengusung tema "Dari Ilmu Menuju Cahaya, Dari Akhlak Menuju Mulia", kegiatan ini menjadi momentum syukur sekaligus penanda berakhirnya perjalanan pendidikan para santri sebelum melangkah ke jenjang kehidupan berikutnya.

Sebanyak 38 santri mengikuti prosesi wisuda, terdiri atas 25 santri SMP dan 13 santri SMA. Acara dihadiri oleh KH. Abdullah Gymnastiar (Aa Gym) selaku Pembina Pesantren Daarut Tauhiid, Ketua Yayasan Daarut Tauhiid Peduli, pimpinan Pesantren Daarut Tauhiid Tangerang Selatan, pengawas sekolah, kepala sekolah SMP dan SMA Adzkia Islamic School, para asatidz dan asatidzah, orang tua/wali santri, serta tamu undangan.

Rangkaian kegiatan dimulai sejak pagi hari dengan persiapan panitia, pengecekan sarana, registrasi peserta, hingga penyambutan para tamu undangan. Suasana khidmat mulai terasa saat prosesi kirab wisudawan memasuki aula bersama jajaran pimpinan sekolah dan dewan asatidz, dilanjutkan dengan penayangan video pembuka yang menggambarkan perjalanan pendidikan para santri selama menempuh proses pembinaan di Adzkia Islamic School.

Acara resmi dibuka dengan menyanyikan Lagu Indonesia Raya dan Mars Adzkia, dilanjutkan pembacaan ayat suci Al-Qur'an beserta terjemahannya. Dalam kesempatan tersebut, para hadirin juga menyimak sambutan dari Pimpinan Pesantren Daarut Tauhiid Tangerang Selatan, Pengawas SMA, serta Ketua Yayasan Daarut Tauhiid Peduli yang memberikan pesan agar ilmu yang telah diperoleh senantiasa diamalkan dan menjadi cahaya dalam kehidupan.

Salah satu momen paling mengharukan dalam rangkaian wisuda adalah prosesi sungkeman kepada orang tua dan guru. Didahului dengan penayangan video refleksi, para wisudawan memohon doa restu serta menyampaikan rasa syukur dan terima kasih kepada kedua orang tua dan para guru yang telah mendampingi perjalanan pendidikan mereka. Suasana penuh haru menyelimuti aula ketika para santri dan orang tua saling berpelukan dalam balutan doa dan air mata kebahagiaan.

Rangkaian acara kemudian dilanjutkan dengan pidato perwakilan wisudawan SMP dan SMA, pembacaan janji wisudawan, penayangan video kilas balik Angkatan XVIII, serta pemberian penghargaan kepada santri-santri berprestasi sebagai bentuk apresiasi atas dedikasi dan pencapaian mereka selama belajar di Adzkia Islamic School.

Memasuki sesi siang, seluruh peserta mengikuti tausiyah, muhasabah, dan doa yang disampaikan oleh KH. Abdullah Gymnastiar (Aa Gym). Dalam tausiyahnya, Aa Gym mengingatkan bahwa keberhasilan sejati bukan hanya diukur dari prestasi akademik, tetapi juga dari kemampuan menjaga keikhlasan, akhlak mulia, serta kedekatan kepada Allah SWT. Muhasabah menjadi momen refleksi yang menyentuh hati seluruh hadirin, baik para wisudawan, orang tua, maupun para guru.

Prosesi wisuda menjadi puncak kegiatan dengan pengukuhan dan pelepasan resmi Wisudawan Angkatan XVIII SMP dan SMA Adzkia Islamic School. Satu per satu wisudawan menerima pengukuhan sebagai simbol telah menyelesaikan proses pendidikan sekaligus amanah untuk terus menebarkan manfaat di tengah masyarakat.

Sebagai penutup, seluruh wisudawan bersama-sama mengambil foto bersama sebagai simbol rasa syukur atas kelancaran acara dan kebahagiaan yang penuh makna.

Alhamdulillah, seluruh rangkaian Wisuda Angkatan XVIII SMP dan SMA Adzkia Islamic School Pesantren Daarut Tauhiid Tangerang Selatan berlangsung dengan lancar, tertib, khidmat, dan penuh rasa syukur. Wisuda ini bukanlah akhir dari perjalanan menuntut ilmu, melainkan awal langkah para santri untuk mengamalkan ilmu, menjaga akhlak, serta menghadirkan kebermanfaatan di mana pun Allah SWT menempatkan mereka.

"Semoga setiap langkah para wisudawan senantiasa diberkahi Allah SWT, menjadi generasi yang berilmu, berakhlak mulia, serta mampu memberikan manfaat bagi agama, bangsa, dan umat," pungkas Aa Gym.`
  },
  {
    id: 'article-2',
    title: 'Bangga! Salma Rida Legawa, Santri Rumah Tahfidz Qur\'an DT Peduli Bogor Selesai Ziyadah 30 Juz',
    category: 'RTQ',
    date: '11 Juni 2026',
    author: 'Admin Media Pusat',
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Salma Rida Legawa, salah satu santri Rumah Tahfidz Qur\'an (RTQ) DT Peduli Bogor, berhasil menyelesaikan hafalan Al-Qur\'an 30 Juz (Ziyadah) dengan penuh perjuangan dan ketekunan...',
    content: `Salma Rida Legawa, salah satu santri Rumah Tahfidz Qur'an (RTQ) DT Peduli Bogor, berhasil menyelesaikan hafalan Al-Qur'an 30 Juz (Ziyadah) dengan penuh perjuangan dan ketekunan. Pencapaian luar biasa ini diraih berkat kedisiplinan dan pembinaan intensif yang diselenggarakan di asrama tahfidz DT Peduli.

Salma menceritakan bahwa perjalanannya menghafal Al-Qur'an tidaklah mudah. Banyak rintangan rasa jenuh dan kesulitan melafalkan ayat-ayat tertentu, namun dengan bimbingan ustadzah pendamping serta dukungan moral dari rekan sesama santri di asrama, ia berhasil melampaui tantangan tersebut.

"Saya berterima kasih sedalam-dalamnya kepada para donatur DT Peduli yang telah membiayai kehidupan dan fasilitas belajar kami di asrama. Semoga setiap huruf yang kami baca menjadi ladang pahala yang terus mengalir," ungkap Salma haru.`
  },
  {
    id: 'article-3',
    title: 'Mahasiswa Beasiswa DT Peduli Kuningan Ikut Pembinaan dengan Tema 7 Cinta Peningkatan Ruhiah',
    category: 'Mahasiswa DT Peduli',
    date: '14 April 2026',
    author: 'Admin Kuningan',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Mahasiswa penerima manfaat Beasiswa DT Peduli Kuningan berkumpul mengikuti pembinaan bulanan intensif bertajuk "7 Cinta Peningkatan Ruhiah" demi membentuk generasi unggul...',
    content: `Mahasiswa penerima manfaat Beasiswa DT Peduli Kuningan berkumpul mengikuti pembinaan bulanan intensif bertajuk "7 Cinta Peningkatan Ruhiah". Program ini bertujuan membentengi karakter ruhiah mahasiswa agar senantiasa memiliki integritas moral tinggi di tengah kesibukan akademik kampus.

Pembinaan difokuskan pada pengamalan ibadah wajib dan sunnah harian, manajemen waktu, pembiasaan tilawah, serta kepedulian sosial terhadap lingkungan sekitar. Para penerima manfaat diharapkan tidak hanya unggul dalam indeks prestasi kumulatif (IPK), tetapi juga menjadi teladan dalam kesalehan pribadi.`
  },
  {
    id: 'article-4',
    title: 'DT Peduli Bandung Gelar Pembinaan Rutin bagi Beasiswa Pelajar sebagai Wadah Pembiasaan Kepercayaan Diri',
    category: 'Pelajar DT Peduli',
    date: '05 Oktober 2026',
    author: 'Admin Bandung',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Guna membangun kepercayaan diri dan kemampuan berkomunikasi di depan umum, DT Peduli Bandung menyelenggarakan kegiatan pembinaan rutin berkala bagi puluhan penerima...',
    content: `Guna membangun kepercayaan diri dan kemampuan berkomunikasi di depan umum, DT Peduli Bandung menyelenggarakan kegiatan pembinaan rutin berkala bagi puluhan penerima manfaat tingkat SMP dan SMA. Kegiatan pembinaan ini mencakup pelatihan public speaking, leadership games, dan mentoring kepribadian.

Melalui kegiatan ini, siswa diajak mengeksplorasi potensi diri dan berani mengutarakan gagasan secara konstruktif, sehingga mereka siap berkontribusi secara nyata di sekolah maupun lingkungan masyarakat.`
  },
  {
    id: 'article-5',
    title: 'DT Peduli Bandung Apresiasi Karya Film Mahasiswa Beasiswa STAI Daarut Tauhiid',
    category: 'STAI DT',
    date: '07 Februari 2026',
    author: 'Admin Bandung',
    image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Sebagai wadah kreativitas dakwah digital, DT Peduli Bandung mengapresiasi peluncuran karya film pendek edukatif karya mahasiswa penerima manfaat Beasiswa STAI...',
    content: `Sebagai wadah kreativitas dakwah digital, DT Peduli Bandung mengapresiasi peluncuran karya film pendek edukatif karya mahasiswa penerima manfaat Beasiswa STAI Daarut Tauhiid. Film ini mengangkat nilai-nilai kejujuran, amanah, dan persaudaraan di lingkungan kampus.

Apresiasi ini ditujukan untuk mendukung para mahasiswa agar terus berkarya secara positif memanfaatkan platform teknologi modern untuk menyebarkan pesan kebaikan (dakwah bil hal).`
  },
  {
    id: 'article-6',
    title: 'Membanggakan! Santri RTQ Binaan DT Peduli Metro Resmi Ikut Wisuda Tahfidz Qur\'an',
    category: 'RTQ',
    date: '16 Mei 2026',
    author: 'Admin Metro',
    image: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Kabupaten Metro menyambut gembira pelaksanaan wisuda tahfidz bagi santri binaan Rumah Tahfidz Qur\'an (RTQ) DT Peduli Metro yang berlangsung dengan khidmat...',
    content: `Kabupaten Metro menyambut gembira pelaksanaan wisuda tahfidz bagi santri binaan Rumah Tahfidz Qur'an (RTQ) DT Peduli Metro yang berlangsung dengan khidmat. Wisuda ini menjadi simbol keberhasilan santri menyelesaikan program hafalan terpadu selama 2 tahun penuh dengan dukungan akomodasi dan beasiswa dari DT Peduli.`
  },
  {
    id: 'article-7',
    title: 'Membanggakan! Santri RTQ Bukittinggi Tuntaskan Simaan 5 Juz Sekali Duduk Tanpa Mushaf',
    category: 'RTQ',
    date: '17 Februari 2026',
    author: 'Admin Bukittinggi',
    image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=600&q=80',
    excerpt: 'Santri berprestasi dari Rumah Tahfidz Qur\'an Bukittinggi berhasil melangsungkan ujian simaan Al-Qur\'an sebanyak 5 Juz sekali duduk tanpa melihat mushaf...',
    content: `Santri berprestasi dari Rumah Tahfidz Qur'an Bukittinggi berhasil melangsungkan ujian simaan Al-Qur'an sebanyak 5 Juz sekali duduk tanpa melihat mushaf. Prestasi ini disaksikan langsung oleh ustadz penguji, wali santri, dan perwakilan manajemen DT Peduli Sumbar. Kegiatan simaan ini merupakan prasyarat kelulusan wisuda tahunan.`
  }
];

export const MOCK_APPLICANTS: { [key: string]: ApplicantStatus } = {
  'BPN-2027-00125': {
    registrationNumber: 'BPN-2027-00125',
    name: 'Ahmad Fauzi',
    programName: 'Peduli Beasiswa Pelajar',
    registrationDate: '12 Juli 2027',
    scholarshipType: 'Full Funding & Mentoring',
    nearestLocation: 'Regional Jawa Barat',
    statusMessage: 'Menunggu Verifikasi Dokumen',
    statusDetail: 'Dokumen Anda sedang diperiksa oleh tim seleksi. Silakan menunggu informasi lebih lanjut melalui email atau pantau terus halaman ini secara berkala untuk update tahap selanjutnya.',
    isVerified: true,
    statusDateLimit: '25 Juli 2027',
    history: [
      { id: '1', name: 'Pendaftaran', status: 'done', dateText: 'Selesai' },
      { id: '2', name: 'Dokumen Diterima', status: 'done', dateText: 'Selesai' },
      { id: '3', name: 'Verifikasi Administrasi', status: 'active', dateText: 'Sedang Berlangsung' },
      { id: '4', name: 'Tes dan Wawancara', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '5', name: 'Survei Lokasi', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '6', name: 'Pengumuman', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '7', name: 'Registrasi Ulang', status: 'pending', dateText: 'Belum Dimulai' }
    ]
  },
  'BPN-2027-00126': {
    registrationNumber: 'BPN-2027-00126',
    name: 'Naila Putri',
    programName: 'Beasiswa Mahasiswa Khodimul Ummah',
    registrationDate: '10 Juni 2027',
    scholarshipType: 'Bantuan Biaya Kuliah & Pembinaan',
    nearestLocation: 'Regional Jawa Tengah',
    statusMessage: 'Berkas Tidak Lengkap',
    statusDetail: 'Berkas pas foto atau SKTM yang Anda unggah terdeteksi buram atau tidak terbaca. Harap unggah ulang dokumen yang sah melalui email konfirmasi kami atau hubungi WhatsApp Support Admin.',
    isVerified: true,
    statusDateLimit: '15 Juli 2027',
    history: [
      { id: '1', name: 'Pendaftaran', status: 'done', dateText: 'Selesai' },
      { id: '2', name: 'Dokumen Diterima', status: 'done', dateText: 'Selesai' },
      { id: '3', name: 'Verifikasi Administrasi', status: 'active', dateText: 'Berkas Bermasalah' },
      { id: '4', name: 'Tes dan Wawancara', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '5', name: 'Survei Lokasi', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '6', name: 'Pengumuman', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '7', name: 'Registrasi Ulang', status: 'pending', dateText: 'Belum Dimulai' }
    ]
  },
  'BPN-2027-00345': {
    registrationNumber: 'BPN-2027-00345',
    name: 'Siti Aminah',
    programName: 'Peduli Rumah Tahfidz Al-Qur\'an',
    registrationDate: '01 Juli 2027',
    scholarshipType: 'Beasiswa Penuh & Asrama',
    nearestLocation: 'Regional Jawa Barat',
    statusMessage: 'Lolos Seleksi Administrasi',
    statusDetail: 'Selamat! Anda dinyatakan lolos seleksi berkas administrasi. Tahapan selanjutnya adalah Tes Hafalan & Wawancara Keislaman secara daring/luring.',
    isVerified: true,
    statusDateLimit: '20 Juli 2027',
    history: [
      { id: '1', name: 'Pendaftaran', status: 'done', dateText: 'Selesai' },
      { id: '2', name: 'Dokumen Diterima', status: 'done', dateText: 'Selesai' },
      { id: '3', name: 'Verifikasi Administrasi', status: 'done', dateText: 'Lolos' },
      { id: '4', name: 'Tes dan Wawancara', status: 'active', dateText: 'Menunggu Jadwal' },
      { id: '5', name: 'Survei Lokasi', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '6', name: 'Pengumuman', status: 'pending', dateText: 'Belum Dimulai' },
      { id: '7', name: 'Registrasi Ulang', status: 'pending', dateText: 'Belum Dimulai' }
    ]
  }
};

export const programQuotas: Record<string, { location: string; quota: number; kuotaIkhwan: number; kuotaAkhwat: number }[]> = {
  'beasiswa-pelajar': [
    { location: 'Malang', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Bekasi', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 },
    { location: 'Solo', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Sukabumi', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Yogyakarta', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Kepri', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Bandung', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
  ],
  'beasiswa-adzkia-islamic-school': [
    { location: 'Tangerang Selatan', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 }
  ],
  'pendidikan-diniyah-formal-dt': [
    { location: 'Bandung', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Jambi', quota: 9, kuotaIkhwan: 5, kuotaAkhwat: 4 },
    { location: 'Lubuk Linggau', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 }
  ],
  'beasiswa-kampung-tauhid-sriwijaya': [
    { location: 'Ogan Ilir, Sumatra Selatan', quota: 9, kuotaIkhwan: 5, kuotaAkhwat: 4 }
  ],
  'beasiswa-mahasiswa': [
    { location: 'Malang', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Cianjur', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 },
    { location: 'Kuningan', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Jakarta', quota: 20, kuotaIkhwan: 10, kuotaAkhwat: 10 },
    { location: 'Bogor', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 },
    { location: 'Lubuk Linggau', quota: 2, kuotaIkhwan: 1, kuotaAkhwat: 1 },
    { location: 'Bekasi', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Kalsel', quota: 8, kuotaIkhwan: 4, kuotaAkhwat: 4 },
    { location: 'Solo', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Sukabumi', quota: 2, kuotaIkhwan: 1, kuotaAkhwat: 1 },
    { location: 'Jateng', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Tasikmalaya', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Cirebon', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Metro', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Jambi', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Sulsel', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Yogyakarta', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 },
    { location: 'Jatim', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 }
  ],
  'beasiswa-mahasiswa-stai-dt': [
    { location: 'Bandung', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 }
  ],
  'rumah-tahfidz': [
    { location: 'Lubuk Linggau', quota: 35, kuotaIkhwan: 18, kuotaAkhwat: 17 },
    { location: 'Metro', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Cianjur', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Sukabumi', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Jakarta', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Kepri', quota: 9, kuotaIkhwan: 5, kuotaAkhwat: 4 },
    { location: 'Riau', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Sumatra Utara', quota: 16, kuotaIkhwan: 8, kuotaAkhwat: 8 },
    { location: 'Sumatra Selatan', quota: 10, kuotaIkhwan: 5, kuotaAkhwat: 5 },
    { location: 'Yogyakarta', quota: 6, kuotaIkhwan: 3, kuotaAkhwat: 3 },
    { location: 'Bogor', quota: 5, kuotaIkhwan: 3, kuotaAkhwat: 2 },
    { location: 'Cirebon', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Jawa Timur', quota: 40, kuotaIkhwan: 20, kuotaAkhwat: 20 },
    { location: 'Bekasi', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Garut', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Lampung', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Sumatra Barat', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Aceh', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 },
    { location: 'Jawa Tengah', quota: 0, kuotaIkhwan: 0, kuotaAkhwat: 0 }
  ]
};
