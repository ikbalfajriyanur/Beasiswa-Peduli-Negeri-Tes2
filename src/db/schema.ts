import { integer, pgTable, serial, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums (Optional, but using text with constraints is safer and easier to maintain without migrating Postgres enums,
// or we can use standard pgEnum. Let's define the roles and statuses as standard text or pgEnum)

export const peranEnum = pgEnum('peran_admin_pusat', ['Super Admin', 'Admin Operasional']);
export const statusAkunEnum = pgEnum('status_akun_admin', ['Aktif', 'Nonaktif']);
export const statusKemitraanEnum = pgEnum('status_kemitraan_sekolah', ['Aktif', 'Nonaktif', 'Ditangguhkan']);

// tb_admin_pusat
export const tbAdminPusat = pgTable('tb_admin_pusat', {
  id_admin_pusat: serial('id_admin_pusat').primaryKey(),
  nama_lengkap: text('nama_lengkap').notNull(),
  email: text('email').notNull().unique(),
  kata_sandi_hash: text('kata_sandi_hash').notNull(),
  peran: text('peran').notNull(), // "Super Admin" / "Admin Operasional"
  status_akun: text('status_akun').notNull(), // "Aktif" / "Nonaktif"
  tanggal_dibuat: timestamp('tanggal_dibuat').defaultNow().notNull(),
  reset_token: text('reset_token'),
  reset_token_expired_at: timestamp('reset_token_expired_at'),
});

// tb_sekolah_mitra
export const tbSekolahMitra = pgTable('tb_sekolah_mitra', {
  id_sekolah: serial('id_sekolah').primaryKey(),
  nama_sekolah: text('nama_sekolah').notNull(),
  jenjang: text('jenjang').notNull(),
  alamat: text('alamat').notNull(),
  kota_kabupaten: text('kota_kabupaten').notNull(),
  nama_penanggung_jawab: text('nama_penanggung_jawab').notNull(),
  email_kontak: text('email_kontak').notNull(),
  telepon_kontak: text('telepon_kontak').notNull(),
  status_kemitraan: text('status_kemitraan').notNull(), // "Aktif" / "Nonaktif" / "Ditangguhkan"
  tanggal_bergabung: timestamp('tanggal_bergabung').defaultNow().notNull(),
});

// tb_admin_mitra_sekolah
export const tbAdminMitraSekolah = pgTable('tb_admin_mitra_sekolah', {
  id_admin_mitra: serial('id_admin_mitra').primaryKey(),
  id_sekolah: integer('id_sekolah')
    .references(() => tbSekolahMitra.id_sekolah)
    .notNull(),
  nama_lengkap: text('nama_lengkap').notNull(),
  email: text('email').notNull().unique(),
  kata_sandi_hash: text('kata_sandi_hash').notNull(),
  status_akun: text('status_akun').notNull(), // "Aktif" / "Nonaktif"
  tanggal_dibuat: timestamp('tanggal_dibuat').defaultNow().notNull(),
  reset_token: text('reset_token'),
  reset_token_expired_at: timestamp('reset_token_expired_at'),
});

// tb_program_beasiswa (New Table)
export const tbProgramBeasiswa = pgTable('tb_program_beasiswa', {
  id_program: serial('id_program').primaryKey(),
  nama_program: text('nama_program').notNull(),
  kategori: text('kategori').notNull(), // 'Pelajar' | 'Mahasiswa' | 'Beasiswa Hafidz'
  kuota: integer('kuota').notNull(),
  gambar: text('gambar'),
  deskripsi: text('deskripsi'),
  jenjang: text('jenjang'),
  durasi: text('durasi'),
  lokasi: text('lokasi'),
  status: text('status').notNull(), // 'OPEN' | 'CLOSED'
  persyaratan: text('persyaratan'), // Stored as a string (can be stringified JSON array)
  tanggal_dibuat: timestamp('tanggal_dibuat').defaultNow().notNull(),
});

// tb_pendaftar (New Table)
export const tbPendaftar = pgTable('tb_pendaftar', {
  id_pendaftar: serial('id_pendaftar').primaryKey(),
  nama_lengkap: text('nama_lengkap').notNull(),
  nik: text('nik').notNull(),
  tanggal_lahir: text('tanggal_lahir').notNull(),
  jenis_kelamin: text('jenis_kelamin').notNull(),
  alamat: text('alamat').notNull(),
  email: text('email').notNull(),
  nomor_telepon: text('nomor_telepon').notNull(),
  id_sekolah: integer('id_sekolah').references(() => tbSekolahMitra.id_sekolah), // FK -> tb_sekolah_mitra, opsional
  tanggal_daftar_akun: timestamp('tanggal_daftar_akun').defaultNow().notNull(),
  adalah_data_simulasi: text('adalah_data_simulasi').default('Tidak').notNull(), // "Ya" / "Tidak"
});

// tb_pendaftaran (New Table)
export const tbPendaftaran = pgTable('tb_pendaftaran', {
  id_pendaftaran: serial('id_pendaftaran').primaryKey(),
  nomor_pendaftaran: text('nomor_pendaftaran').notNull().unique(),
  id_pendaftar: integer('id_pendaftar')
    .references(() => tbPendaftar.id_pendaftar)
    .notNull(),
  id_program: integer('id_program')
    .references(() => tbProgramBeasiswa.id_program)
    .notNull(),
  id_sekolah: integer('id_sekolah').references(() => tbSekolahMitra.id_sekolah), // FK, opsional
  status_saat_ini: text('status_saat_ini').notNull(), // 'Terkirim' | 'Diverifikasi Sekolah' | 'Ditolak Sekolah' | 'Lolos Verifikasi' | 'Ditolak Pusat' | 'Penerima Beasiswa' | 'Tidak Lolos'
  catatan_terbaru: text('catatan_terbaru'),
  tanggal_daftar: timestamp('tanggal_daftar').defaultNow().notNull(),
  tanggal_diperbarui: timestamp('tanggal_diperbarui').defaultNow().notNull(),
  adalah_data_simulasi: text('adalah_data_simulasi').default('Tidak').notNull(), // "Ya" / "Tidak"
});

// tb_dokumen_pendaftaran (New Table)
export const tbDokumenPendaftaran = pgTable('tb_dokumen_pendaftaran', {
  id_dokumen: serial('id_dokumen').primaryKey(),
  id_pendaftaran: integer('id_pendaftaran')
    .references(() => tbPendaftaran.id_pendaftaran)
    .notNull(),
  jenis_dokumen: text('jenis_dokumen').notNull(),
  nama_berkas: text('nama_berkas').notNull(),
  tautan_berkas: text('tautan_berkas').notNull(),
  status_verifikasi: text('status_verifikasi').notNull(), // 'Belum Diperiksa' | 'Sesuai' | 'Tidak Sesuai'
  tanggal_unggah: timestamp('tanggal_unggah').defaultNow().notNull(),
});

// tb_riwayat_status_pendaftaran (New Table)
export const tbRiwayatStatusPendaftaran = pgTable('tb_riwayat_status_pendaftaran', {
  id_riwayat: serial('id_riwayat').primaryKey(),
  id_pendaftaran: integer('id_pendaftaran')
    .references(() => tbPendaftaran.id_pendaftaran)
    .notNull(),
  status_sebelumnya: text('status_sebelumnya'),
  status_baru: text('status_baru').notNull(),
  diubah_oleh_tipe: text('diubah_oleh_tipe').notNull(), // 'Admin Pusat' | 'Admin Mitra Sekolah' | 'Sistem'
  diubah_oleh_id: integer('diubah_oleh_id'), // ID of the modifier
  catatan: text('catatan'),
  tanggal_perubahan: timestamp('tanggal_perubahan').defaultNow().notNull(),
});

// tb_berita (New Table)
export const tbBerita = pgTable('tb_berita', {
  id_berita: serial('id_berita').primaryKey(),
  judul: text('judul').notNull(),
  isi_konten: text('isi_konten').notNull(),
  gambar_sampul: text('gambar_sampul'),
  status_publikasi: text('status_publikasi').notNull(), // 'Draf' | 'Dipublikasikan' | 'Diarsipkan'
  dibuat_oleh: integer('dibuat_oleh')
    .references(() => tbAdminPusat.id_admin_pusat)
    .notNull(),
  tanggal_publikasi: timestamp('tanggal_publikasi').defaultNow().notNull(),
});

// tb_faq (New Table)
export const tbFaq = pgTable('tb_faq', {
  id_faq: serial('id_faq').primaryKey(),
  kategori: text('kategori').notNull(),
  pertanyaan: text('pertanyaan').notNull(),
  jawaban: text('jawaban').notNull(),
  urutan_tampil: integer('urutan_tampil').notNull(),
  status_publikasi: text('status_publikasi').notNull(), // 'Draf' | 'Dipublikasikan'
});

// tb_panduan (New Table)
export const tbPanduan = pgTable('tb_panduan', {
  id_panduan: serial('id_panduan').primaryKey(),
  judul: text('judul').notNull(),
  isi_konten: text('isi_konten').notNull(),
  lampiran: text('lampiran'),
  status_publikasi: text('status_publikasi').notNull(), // 'Draf' | 'Dipublikasikan'
  tanggal_diperbarui: timestamp('tanggal_diperbarui').defaultNow().notNull(),
});

// tb_notifikasi (New Table)
export const tbNotifikasi = pgTable('tb_notifikasi', {
  id_notifikasi: serial('id_notifikasi').primaryKey(),
  tipe_penerima: text('tipe_penerima').notNull(), // 'Admin Pusat' | 'Admin Mitra Sekolah'
  id_penerima: integer('id_penerima'),
  judul: text('judul').notNull(),
  pesan: text('pesan').notNull(),
  status_baca: text('status_baca').notNull(), // 'Belum Dibaca' | 'Sudah Dibaca'
  tanggal_dibuat: timestamp('tanggal_dibuat').defaultNow().notNull(),
});

// tb_log_aktivitas (New Table)
export const tbLogAktivitas = pgTable('tb_log_aktivitas', {
  id_log: serial('id_log').primaryKey(),
  tipe_pelaku: text('tipe_pelaku').notNull(), // 'Admin Pusat' | 'Admin Mitra Sekolah'
  id_pelaku: integer('id_pelaku'),
  jenis_aktivitas: text('jenis_aktivitas').notNull(),
  entitas_terkait: text('entitas_terkait').notNull(),
  id_entitas_terkait: integer('id_entitas_terkait'),
  detail_perubahan: text('detail_perubahan'),
  tanggal_waktu: timestamp('tanggal_waktu').defaultNow().notNull(),
});

// tb_log_sinkronisasi (New Table)
export const tbLogSinkronisasi = pgTable('tb_log_sinkronisasi', {
  id_sinkron: serial('id_sinkron').primaryKey(),
  arah_sinkron: text('arah_sinkron').notNull(), // 'Publik->Dashboard' | 'Dashboard->Publik'
  entitas_terkait: text('entitas_terkait').notNull(),
  jumlah_data_diproses: integer('jumlah_data_diproses').notNull(),
  status_sinkron: text('status_sinkron').notNull(), // 'Berhasil' | 'Gagal Sebagian' | 'Gagal'
  pesan_kesalahan: text('pesan_kesalahan'),
  tanggal_waktu: timestamp('tanggal_waktu').defaultNow().notNull(),
});

// Relations
export const tbSekolahMitraRelations = relations(tbSekolahMitra, ({ many }) => ({
  adminMitraSekolahs: many(tbAdminMitraSekolah),
  pendaftars: many(tbPendaftar),
  pendaftarans: many(tbPendaftaran),
}));

export const tbAdminMitraSekolahRelations = relations(tbAdminMitraSekolah, ({ one }) => ({
  sekolahMitra: one(tbSekolahMitra, {
    fields: [tbAdminMitraSekolah.id_sekolah],
    references: [tbSekolahMitra.id_sekolah],
  }),
}));

export const tbProgramBeasiswaRelations = relations(tbProgramBeasiswa, ({ many }) => ({
  pendaftarans: many(tbPendaftaran),
}));

export const tbPendaftarRelations = relations(tbPendaftar, ({ one, many }) => ({
  sekolahMitra: one(tbSekolahMitra, {
    fields: [tbPendaftar.id_sekolah],
    references: [tbSekolahMitra.id_sekolah],
  }),
  pendaftarans: many(tbPendaftaran),
}));

export const tbPendaftaranRelations = relations(tbPendaftaran, ({ one, many }) => ({
  pendaftar: one(tbPendaftar, {
    fields: [tbPendaftaran.id_pendaftar],
    references: [tbPendaftar.id_pendaftar],
  }),
  programBeasiswa: one(tbProgramBeasiswa, {
    fields: [tbPendaftaran.id_program],
    references: [tbProgramBeasiswa.id_program],
  }),
  sekolahMitra: one(tbSekolahMitra, {
    fields: [tbPendaftaran.id_sekolah],
    references: [tbSekolahMitra.id_sekolah],
  }),
  dokumenPendaftarans: many(tbDokumenPendaftaran),
  riwayatStatusPendaftarans: many(tbRiwayatStatusPendaftaran),
}));

export const tbDokumenPendaftaranRelations = relations(tbDokumenPendaftaran, ({ one }) => ({
  pendaftaran: one(tbPendaftaran, {
    fields: [tbDokumenPendaftaran.id_pendaftaran],
    references: [tbPendaftaran.id_pendaftaran],
  }),
}));

export const tbRiwayatStatusPendaftaranRelations = relations(tbRiwayatStatusPendaftaran, ({ one }) => ({
  pendaftaran: one(tbPendaftaran, {
    fields: [tbRiwayatStatusPendaftaran.id_pendaftaran],
    references: [tbPendaftaran.id_pendaftaran],
  }),
}));

export const tbAdminPusatRelations = relations(tbAdminPusat, ({ many }) => ({
  beritas: many(tbBerita),
}));

export const tbBeritaRelations = relations(tbBerita, ({ one }) => ({
  adminPusat: one(tbAdminPusat, {
    fields: [tbBerita.dibuat_oleh],
    references: [tbAdminPusat.id_admin_pusat],
  }),
}));

// tb_kuota_sekolah (New Table for Prompt 5.4)
export const tbKuotaSekolah = pgTable('tb_kuota_sekolah', {
  id_kuota: serial('id_kuota').primaryKey(),
  id_program: integer('id_program')
    .references(() => tbProgramBeasiswa.id_program)
    .notNull(),
  id_sekolah: integer('id_sekolah')
    .references(() => tbSekolahMitra.id_sekolah)
    .notNull(),
  jumlah_kuota: integer('jumlah_kuota').notNull(),
  kuota_terpakai: integer('kuota_terpakai').default(0).notNull(),
  tanggal_diperbarui: timestamp('tanggal_diperbarui').defaultNow().notNull(),
});

export const tbKuotaSekolahRelations = relations(tbKuotaSekolah, ({ one }) => ({
  programBeasiswa: one(tbProgramBeasiswa, {
    fields: [tbKuotaSekolah.id_program],
    references: [tbProgramBeasiswa.id_program],
  }),
  sekolahMitra: one(tbSekolahMitra, {
    fields: [tbKuotaSekolah.id_sekolah],
    references: [tbSekolahMitra.id_sekolah],
  }),
}));

