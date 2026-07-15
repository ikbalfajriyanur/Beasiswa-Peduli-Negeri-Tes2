import express from 'express';
import path from 'path';
import * as dotenv from 'dotenv';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { eq, and, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

// Lazy initialize DB to avoid crashes on startup if env variables are pending configuration
import { db } from './src/db/index.ts';
import { tbAdminPusat, tbAdminMitraSekolah, tbSekolahMitra, tbProgramBeasiswa, tbKuotaSekolah, tbLogAktivitas, tbPendaftar, tbPendaftaran, tbDokumenPendaftaran, tbRiwayatStatusPendaftaran, tbBerita, tbFaq, tbPanduan } from './src/db/schema.ts';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Token configuration
const JWT_SECRET = process.env.JWT_SECRET || 'beasiswa-peduli-secret-key-123!@#';

interface SessionUser {
  id: number;
  email: string;
  nama_lengkap: string;
  peran: string;
  peran_sesi: 'Admin Pusat' | 'Admin Mitra Sekolah';
  id_sekolah: number | null;
}

// Simple secure session token helper
function generateToken(user: SessionUser): string {
  const payload = JSON.stringify({
    ...user,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24-hour expiration
  });
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', crypto.scryptSync(JWT_SECRET, 'salt', 32), iv);
  let encrypted = cipher.update(payload, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function verifyToken(token: string): SessionUser | null {
  try {
    const parts = token.split(':');
    if (parts.length !== 2) return null;
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipheriv('aes-256-cbc', crypto.scryptSync(JWT_SECRET, 'salt', 32), iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    const payload = JSON.parse(decrypted);
    if (payload.expiresAt < Date.now()) {
      return null; // Expired
    }
    return {
      id: payload.id,
      email: payload.email,
      nama_lengkap: payload.nama_lengkap,
      peran: payload.peran,
      peran_sesi: payload.peran_sesi,
      id_sekolah: payload.id_sekolah,
    };
  } catch (e) {
    return null;
  }
}

// API Routes
app.post('/api/backoffice/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi' });
    }

    // Check tb_admin_pusat first
    let userType: 'Admin Pusat' | 'Admin Mitra Sekolah' = 'Admin Pusat';
    let userRecord: any = null;

    const admins = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, email.trim().toLowerCase()))
      .limit(1);

    if (admins.length > 0) {
      userRecord = admins[0];
      userType = 'Admin Pusat';
    } else {
      // Check tb_admin_mitra_sekolah
      const mitraAdmins = await db
        .select()
        .from(tbAdminMitraSekolah)
        .where(eq(tbAdminMitraSekolah.email, email.trim().toLowerCase()))
        .limit(1);

      if (mitraAdmins.length > 0) {
        userRecord = mitraAdmins[0];
        userType = 'Admin Mitra Sekolah';
      }
    }

    if (!userRecord) {
      return res.status(401).json({ error: 'Kredensial tidak valid' });
    }

    // Check if account status is active
    if (userRecord.status_akun !== 'Aktif') {
      return res.status(403).json({ error: 'Akun Anda tidak aktif. Silakan hubungi admin.' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, userRecord.kata_sandi_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Kredensial tidak valid' });
    }

    // Create session token
    const sessionPayload: SessionUser = {
      id: userType === 'Admin Pusat' ? userRecord.id_admin_pusat : userRecord.id_admin_mitra,
      email: userRecord.email,
      nama_lengkap: userRecord.nama_lengkap,
      peran: userType === 'Admin Pusat' ? userRecord.peran : 'Admin Mitra Sekolah',
      peran_sesi: userType,
      id_sekolah: userType === 'Admin Mitra Sekolah' ? userRecord.id_sekolah : null,
    };

    const token = generateToken(sessionPayload);

    return res.json({
      success: true,
      message: 'Login berhasil',
      token,
      user: sessionPayload,
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan sistem saat login' });
  }
});

app.get('/api/backoffice/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Tidak terautentikasi' });
    }

    const token = authHeader.substring(7);
    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ error: 'Sesi tidak valid atau telah kedaluwarsa' });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: 'Terjadi kesalahan sistem' });
  }
});

app.post('/api/backoffice/logout', (req, res) => {
  // Stateless token logout is handled on client-side by destroying the token,
  // but we return success here.
  return res.json({ success: true, message: 'Logout berhasil' });
});

// Middleware to verify session and check for Admin Pusat role
const requireAdminPusat = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Tidak terautentikasi' });
    }

    const token = authHeader.substring(7);
    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ error: 'Sesi tidak valid atau telah kedaluwarsa' });
    }

    if (user.peran_sesi !== 'Admin Pusat') {
      return res.status(403).json({ error: 'Akses ditolak. Fitur ini hanya dapat diakses oleh Admin Pusat.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Kesalahan internal saat otentikasi peran' });
  }
};

// Middleware to verify session for any back office user
const requireBackOfficeUser = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Tidak terautentikasi' });
    }

    const token = authHeader.substring(7);
    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ error: 'Sesi tidak valid atau telah kedaluwarsa' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Kesalahan internal saat otentikasi peran' });
  }
};

// 1. Get all schools
app.get('/api/backoffice/sekolah', requireAdminPusat, async (req, res) => {
  try {
    const schools = await db
      .select()
      .from(tbSekolahMitra)
      .orderBy(tbSekolahMitra.nama_sekolah);
    return res.json({ success: true, data: schools });
  } catch (error) {
    console.error('Error fetching schools:', error);
    return res.status(500).json({ error: 'Gagal mengambil data sekolah mitra' });
  }
});

// 2. Add a new school
app.post('/api/backoffice/sekolah', requireAdminPusat, async (req: any, res: any) => {
  try {
    const { 
      nama_sekolah, 
      jenjang, 
      alamat, 
      kota_kabupaten, 
      nama_penanggung_jawab, 
      email_kontak, 
      telepon_kontak, 
      status_kemitraan 
    } = req.body;

    if (!nama_sekolah || !jenjang || !alamat || !kota_kabupaten || !nama_penanggung_jawab || !email_kontak || !telepon_kontak) {
      return res.status(400).json({ error: 'Semua field wajib diisi' });
    }

    const newSchool = await db.insert(tbSekolahMitra).values({
      nama_sekolah,
      jenjang,
      alamat,
      kota_kabupaten,
      nama_penanggung_jawab,
      email_kontak,
      telepon_kontak,
      status_kemitraan: status_kemitraan || 'Aktif',
      tanggal_bergabung: new Date(),
    }).returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah Sekolah Mitra',
      entitas_terkait: 'tb_sekolah_mitra',
      id_entitas_terkait: newSchool[0].id_sekolah,
      detail_perubahan: `Mendaftarkan sekolah mitra baru: "${nama_sekolah}" (${jenjang}) di ${kota_kabupaten}`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: newSchool[0] });
  } catch (error) {
    console.error('Error adding school:', error);
    return res.status(500).json({ error: 'Gagal menambahkan sekolah mitra' });
  }
});

// 3. Update an existing school
app.put('/api/backoffice/sekolah/:id', requireAdminPusat, async (req: any, res: any) => {
  try {
    const schoolId = parseInt(req.params.id);
    const { 
      nama_sekolah, 
      jenjang, 
      alamat, 
      kota_kabupaten, 
      nama_penanggung_jawab, 
      email_kontak, 
      telepon_kontak, 
      status_kemitraan 
    } = req.body;

    if (!nama_sekolah || !jenjang || !alamat || !kota_kabupaten || !nama_penanggung_jawab || !email_kontak || !telepon_kontak || !status_kemitraan) {
      return res.status(400).json({ error: 'Semua field wajib diisi' });
    }

    const updated = await db
      .update(tbSekolahMitra)
      .set({
        nama_sekolah,
        jenjang,
        alamat,
        kota_kabupaten,
        nama_penanggung_jawab,
        email_kontak,
        telepon_kontak,
        status_kemitraan
      })
      .where(eq(tbSekolahMitra.id_sekolah, schoolId))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Sekolah mitra tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Sekolah Mitra',
      entitas_terkait: 'tb_sekolah_mitra',
      id_entitas_terkait: schoolId,
      detail_perubahan: `Mengubah data sekolah mitra: "${nama_sekolah}" dengan status kemitraan "${status_kemitraan}"`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: updated[0] });
  } catch (error) {
    console.error('Error updating school:', error);
    return res.status(500).json({ error: 'Gagal memperbarui data sekolah mitra' });
  }
});

// 4. Get admin accounts for a school
app.get('/api/backoffice/sekolah/:id/admin', requireAdminPusat, async (req, res) => {
  try {
    const schoolId = parseInt(req.params.id);
    const admins = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.id_sekolah, schoolId));
    return res.json({ success: true, data: admins });
  } catch (error) {
    console.error('Error fetching school admins:', error);
    return res.status(500).json({ error: 'Gagal mengambil data admin sekolah' });
  }
});

// 5. Create an admin account for a school
app.post('/api/backoffice/sekolah/:id/admin', requireAdminPusat, async (req: any, res: any) => {
  try {
    const schoolId = parseInt(req.params.id);
    const { nama_lengkap, email, password, status_akun } = req.body;

    if (!nama_lengkap || !email || !password) {
      return res.status(400).json({ error: 'Nama, email, dan kata sandi wajib diisi' });
    }

    // Check if email already used in centers or other schools
    const emailCheckCenter = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, email.trim().toLowerCase()))
      .limit(1);

    const emailCheckMitra = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.email, email.trim().toLowerCase()))
      .limit(1);

    if (emailCheckCenter.length > 0 || emailCheckMitra.length > 0) {
      return res.status(400).json({ error: 'Email sudah terdaftar di dalam sistem' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newAdmin = await db.insert(tbAdminMitraSekolah).values({
      id_sekolah: schoolId,
      nama_lengkap,
      email: email.trim().toLowerCase(),
      kata_sandi_hash: passwordHash,
      status_akun: status_akun || 'Aktif',
      tanggal_dibuat: new Date(),
    }).returning();

    // Log Activity
    const sch = await db.select().from(tbSekolahMitra).where(eq(tbSekolahMitra.id_sekolah, schoolId)).limit(1);
    const schName = sch[0]?.nama_sekolah || `ID #${schoolId}`;
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah Admin Mitra Sekolah',
      entitas_terkait: 'tb_admin_mitra_sekolah',
      id_entitas_terkait: newAdmin[0].id_admin_mitra,
      detail_perubahan: `Membuat akun admin sekolah baru untuk "${nama_lengkap}" (${email}) di ${schName}`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: newAdmin[0] });
  } catch (error) {
    console.error('Error creating school admin:', error);
    return res.status(500).json({ error: 'Gagal membuat akun admin sekolah' });
  }
});

// 6. Update a school admin's account details (status, name, or change password)
app.put('/api/backoffice/sekolah/admin/:id_admin', requireAdminPusat, async (req: any, res: any) => {
  try {
    const adminId = parseInt(req.params.id_admin);
    const { nama_lengkap, email, status_akun, password } = req.body;

    const updateData: any = {};
    if (nama_lengkap) updateData.nama_lengkap = nama_lengkap;
    if (status_akun) updateData.status_akun = status_akun;
    
    if (email) {
      const lowerEmail = email.trim().toLowerCase();
      // Check for conflict
      const emailCheckCenter = await db
        .select()
        .from(tbAdminPusat)
        .where(eq(tbAdminPusat.email, lowerEmail))
        .limit(1);

      // Check if another mitra admin has it
      const otherMitra = await db
        .select()
        .from(tbAdminMitraSekolah)
        .where(eq(tbAdminMitraSekolah.email, lowerEmail));

      const isConflict = emailCheckCenter.length > 0 || otherMitra.some(a => a.id_admin_mitra !== adminId);
      if (isConflict) {
        return res.status(400).json({ error: 'Email sudah terdaftar untuk pengguna lain' });
      }

      updateData.email = lowerEmail;
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
      }
      updateData.kata_sandi_hash = await bcrypt.hash(password, 12);
    }

    const updated = await db
      .update(tbAdminMitraSekolah)
      .set(updateData)
      .where(eq(tbAdminMitraSekolah.id_admin_mitra, adminId))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Admin sekolah tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Admin Mitra Sekolah',
      entitas_terkait: 'tb_admin_mitra_sekolah',
      id_entitas_terkait: adminId,
      detail_perubahan: `Mengubah pengaturan akun admin sekolah: "${updated[0].nama_lengkap}" (${updated[0].email}) dengan status "${updated[0].status_akun}"`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: updated[0] });
  } catch (error) {
    console.error('Error updating school admin:', error);
    return res.status(500).json({ error: 'Gagal memperbarui akun admin sekolah' });
  }
});

// GET all internal users combining tbAdminPusat and tbAdminMitraSekolah
app.get('/api/backoffice/users', requireAdminPusat, async (req, res) => {
  try {
    // 1. Get all from tbAdminPusat
    const centerAdmins = await db
      .select()
      .from(tbAdminPusat)
      .orderBy(tbAdminPusat.nama_lengkap);

    // 2. Get all from tbAdminMitraSekolah joined with tbSekolahMitra
    const schoolAdmins = await db
      .select({
        id_admin_mitra: tbAdminMitraSekolah.id_admin_mitra,
        id_sekolah: tbAdminMitraSekolah.id_sekolah,
        nama_lengkap: tbAdminMitraSekolah.nama_lengkap,
        email: tbAdminMitraSekolah.email,
        status_akun: tbAdminMitraSekolah.status_akun,
        tanggal_dibuat: tbAdminMitraSekolah.tanggal_dibuat,
        nama_sekolah: tbSekolahMitra.nama_sekolah,
      })
      .from(tbAdminMitraSekolah)
      .leftJoin(tbSekolahMitra, eq(tbAdminMitraSekolah.id_sekolah, tbSekolahMitra.id_sekolah))
      .orderBy(tbAdminMitraSekolah.nama_lengkap);

    // Format center admins
    const formattedCenter = centerAdmins.map(admin => ({
      id: `pusat-${admin.id_admin_pusat}`,
      realId: admin.id_admin_pusat,
      type: 'Pusat',
      nama_lengkap: admin.nama_lengkap,
      email: admin.email,
      peran: admin.peran, // 'Super Admin' | 'Admin Operasional'
      status_akun: admin.status_akun,
      tanggal_dibuat: admin.tanggal_dibuat,
      id_sekolah: null,
      nama_sekolah: null
    }));

    // Format school admins
    const formattedSchool = schoolAdmins.map(admin => ({
      id: `mitra-${admin.id_admin_mitra}`,
      realId: admin.id_admin_mitra,
      type: 'Mitra',
      nama_lengkap: admin.nama_lengkap,
      email: admin.email,
      peran: 'Admin Mitra Sekolah',
      status_akun: admin.status_akun,
      tanggal_dibuat: admin.tanggal_dibuat,
      id_sekolah: admin.id_sekolah,
      nama_sekolah: admin.nama_sekolah
    }));

    // Merge both
    const allUsers = [...formattedCenter, ...formattedSchool];

    return res.json({ success: true, data: allUsers });
  } catch (error) {
    console.error('Error fetching internal users:', error);
    return res.status(500).json({ error: 'Gagal mengambil data pengguna internal' });
  }
});

// POST to create a new internal user
app.post('/api/backoffice/users', requireAdminPusat, async (req: any, res: any) => {
  try {
    const { type, nama_lengkap, email, password, status_akun, peran, id_sekolah } = req.body;

    if (!type || !nama_lengkap || !email || !password || !status_akun) {
      return res.status(400).json({ error: 'Tipe, nama lengkap, email, kata sandi, dan status wajib diisi' });
    }

    if (type === 'Pusat' && !peran) {
      return res.status(400).json({ error: 'Peran wajib diisi untuk Admin Pusat' });
    }

    if (type === 'Mitra' && !id_sekolah) {
      return res.status(400).json({ error: 'Sekolah wajib dipilih untuk Admin Mitra' });
    }

    const lowerEmail = email.trim().toLowerCase();

    // Check email uniqueness across both tables
    const emailCheckCenter = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, lowerEmail))
      .limit(1);

    const emailCheckMitra = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.email, lowerEmail))
      .limit(1);

    if (emailCheckCenter.length > 0 || emailCheckMitra.length > 0) {
      return res.status(400).json({ error: 'Alamat email sudah terdaftar di sistem' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    if (type === 'Pusat') {
      const newUser = await db.insert(tbAdminPusat).values({
        nama_lengkap,
        email: lowerEmail,
        kata_sandi_hash: passwordHash,
        peran,
        status_akun,
        tanggal_dibuat: new Date()
      }).returning();

      // Log Activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Tambah Pengguna Internal',
        entitas_terkait: 'tb_admin_pusat',
        id_entitas_terkait: newUser[0].id_admin_pusat,
        detail_perubahan: `Membuat pengguna internal Admin Pusat baru: "${nama_lengkap}" (${lowerEmail}) sebagai peran "${peran}"`,
        tanggal_waktu: new Date()
      });

      return res.json({ success: true, data: newUser[0] });
    } else {
      const newUser = await db.insert(tbAdminMitraSekolah).values({
        id_sekolah: parseInt(id_sekolah),
        nama_lengkap,
        email: lowerEmail,
        kata_sandi_hash: passwordHash,
        status_akun,
        tanggal_dibuat: new Date()
      }).returning();

      // Fetch school name for details
      const sch = await db.select().from(tbSekolahMitra).where(eq(tbSekolahMitra.id_sekolah, parseInt(id_sekolah))).limit(1);
      const schName = sch[0]?.nama_sekolah || `ID #${id_sekolah}`;

      // Log Activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Tambah Pengguna Internal',
        entitas_terkait: 'tb_admin_mitra_sekolah',
        id_entitas_terkait: newUser[0].id_admin_mitra,
        detail_perubahan: `Membuat pengguna internal Admin Mitra Sekolah baru: "${nama_lengkap}" (${lowerEmail}) di ${schName}`,
        tanggal_waktu: new Date()
      });

      return res.json({ success: true, data: newUser[0] });
    }
  } catch (error) {
    console.error('Error creating internal user:', error);
    return res.status(500).json({ error: 'Gagal membuat pengguna internal baru' });
  }
});

// PUT to edit an existing internal user
app.put('/api/backoffice/users/:type/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const type = req.params.type;
    const realId = parseInt(req.params.id);
    const { nama_lengkap, email, status_akun, peran, id_sekolah, password } = req.body;

    if (!nama_lengkap || !email || !status_akun) {
      return res.status(400).json({ error: 'Nama lengkap, email, dan status wajib diisi' });
    }

    const lowerEmail = email.trim().toLowerCase();

    // Prevent self-deactivation rule:
    // Admin Pusat tidak boleh dapat menonaktifkan/menghapus akunnya sendiri hingga tidak ada Admin Pusat aktif tersisa.
    if (type === 'Pusat' && req.user.peran_sesi === 'Admin Pusat' && req.user.id === realId) {
      if (status_akun === 'Nonaktif') {
        // Count how many active Admin Pusat remain
        const activeAdmins = await db
          .select()
          .from(tbAdminPusat)
          .where(eq(tbAdminPusat.status_akun, 'Aktif'));

        if (activeAdmins.length <= 1) {
          return res.status(400).json({ 
            error: 'Anda tidak dapat menonaktifkan akun sendiri karena tidak ada Admin Pusat aktif lainnya yang tersisa di sistem.' 
          });
        }
      }
    }

    // Check email uniqueness across other records
    const emailCheckCenter = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, lowerEmail));

    const emailCheckMitra = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.email, lowerEmail));

    const isConflict = 
      (type === 'Pusat' && emailCheckCenter.some(u => u.id_admin_pusat !== realId)) ||
      (type === 'Mitra' && emailCheckCenter.length > 0) ||
      (type === 'Mitra' && emailCheckMitra.some(u => u.id_admin_mitra !== realId)) ||
      (type === 'Pusat' && emailCheckMitra.length > 0);

    if (isConflict) {
      return res.status(400).json({ error: 'Alamat email sudah terdaftar untuk pengguna lain' });
    }

    const updateData: any = {
      nama_lengkap,
      email: lowerEmail,
      status_akun
    };

    if (password && password.trim() !== '') {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
      }
      updateData.kata_sandi_hash = await bcrypt.hash(password, 12);
    }

    if (type === 'Pusat') {
      if (!peran) {
        return res.status(400).json({ error: 'Peran wajib ditentukan untuk Admin Pusat' });
      }
      updateData.peran = peran;

      const updated = await db
        .update(tbAdminPusat)
        .set(updateData)
        .where(eq(tbAdminPusat.id_admin_pusat, realId))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: 'Admin Pusat tidak ditemukan' });
      }

      // Log Activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Ubah Pengguna Internal',
        entitas_terkait: 'tb_admin_pusat',
        id_entitas_terkait: realId,
        detail_perubahan: `Mengubah data akun Admin Pusat: "${nama_lengkap}" (${lowerEmail}) dengan status "${status_akun}"`,
        tanggal_waktu: new Date()
      });

      return res.json({ success: true, data: updated[0] });
    } else {
      if (!id_sekolah) {
        return res.status(400).json({ error: 'Sekolah wajib dipilih untuk Admin Mitra' });
      }
      updateData.id_sekolah = parseInt(id_sekolah);

      const updated = await db
        .update(tbAdminMitraSekolah)
        .set(updateData)
        .where(eq(tbAdminMitraSekolah.id_admin_mitra, realId))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: 'Admin Mitra tidak ditemukan' });
      }

      // Fetch school name for details
      const sch = await db.select().from(tbSekolahMitra).where(eq(tbSekolahMitra.id_sekolah, parseInt(id_sekolah))).limit(1);
      const schName = sch[0]?.nama_sekolah || `ID #${id_sekolah}`;

      // Log Activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Ubah Pengguna Internal',
        entitas_terkait: 'tb_admin_mitra_sekolah',
        id_entitas_terkait: realId,
        detail_perubahan: `Mengubah data akun Admin Mitra Sekolah: "${nama_lengkap}" (${lowerEmail}) di ${schName} dengan status "${status_akun}"`,
        tanggal_waktu: new Date()
      });

      return res.json({ success: true, data: updated[0] });
    }
  } catch (error) {
    console.error('Error updating internal user:', error);
    return res.status(500).json({ error: 'Gagal memperbarui data pengguna internal' });
  }
});

// Forgot Password Endpoint
app.post('/api/backoffice/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email wajib diisi' });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Generate random 6-digit verification code
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // 1. Check tbAdminPusat
    const admins = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, trimmedEmail))
      .limit(1);

    if (admins.length > 0) {
      const admin = admins[0];
      await db
        .update(tbAdminPusat)
        .set({
          reset_token: resetToken,
          reset_token_expired_at: expiresAt,
        })
        .where(eq(tbAdminPusat.id_admin_pusat, admin.id_admin_pusat));

      return res.json({
        success: true,
        message: 'Kode reset kata sandi telah dikirim (Simulasi)',
        simulatedEmail: {
          to: trimmedEmail,
          subject: 'Reset Kata Sandi Back Office - Beasiswa Peduli Negeri',
          body: `Halo ${admin.nama_lengkap}, kode verifikasi reset kata sandi Anda adalah: ${resetToken}. Berlaku selama 15 menit.`,
          token: resetToken,
        }
      });
    }

    // 2. Check tbAdminMitraSekolah
    const mitraAdmins = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.email, trimmedEmail))
      .limit(1);

    if (mitraAdmins.length > 0) {
      const admin = mitraAdmins[0];
      await db
        .update(tbAdminMitraSekolah)
        .set({
          reset_token: resetToken,
          reset_token_expired_at: expiresAt,
        })
        .where(eq(tbAdminMitraSekolah.id_admin_mitra, admin.id_admin_mitra));

      return res.json({
        success: true,
        message: 'Kode reset kata sandi telah dikirim (Simulasi)',
        simulatedEmail: {
          to: trimmedEmail,
          subject: 'Reset Kata Sandi Back Office - Beasiswa Peduli Negeri',
          body: `Halo ${admin.nama_lengkap}, kode verifikasi reset kata sandi Anda adalah: ${resetToken}. Berlaku selama 15 menit.`,
          token: resetToken,
        }
      });
    }

    return res.status(404).json({ error: 'Alamat email tidak terdaftar sebagai administrator.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan sistem saat memproses lupa kata sandi' });
  }
});

// Reset Password Endpoint
app.post('/api/backoffice/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ error: 'Email, kode token, dan kata sandi baru wajib diisi' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Kata sandi baru minimal harus 6 karakter' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // 1. Check tbAdminPusat
    const admins = await db
      .select()
      .from(tbAdminPusat)
      .where(eq(tbAdminPusat.email, trimmedEmail))
      .limit(1);

    if (admins.length > 0) {
      const admin = admins[0];
      
      if (!admin.reset_token || admin.reset_token !== token.trim()) {
        return res.status(400).json({ error: 'Kode reset kata sandi tidak valid' });
      }

      if (admin.reset_token_expired_at && new Date(admin.reset_token_expired_at).getTime() < Date.now()) {
        return res.status(400).json({ error: 'Kode reset kata sandi telah kedaluwarsa' });
      }

      // Update password
      await db
        .update(tbAdminPusat)
        .set({
          kata_sandi_hash: hashedNewPassword,
          reset_token: null,
          reset_token_expired_at: null,
        })
        .where(eq(tbAdminPusat.id_admin_pusat, admin.id_admin_pusat));

      return res.json({
        success: true,
        message: 'Kata sandi berhasil diperbarui. Silakan login menggunakan kata sandi baru Anda.'
      });
    }

    // 2. Check tbAdminMitraSekolah
    const mitraAdmins = await db
      .select()
      .from(tbAdminMitraSekolah)
      .where(eq(tbAdminMitraSekolah.email, trimmedEmail))
      .limit(1);

    if (mitraAdmins.length > 0) {
      const admin = mitraAdmins[0];

      if (!admin.reset_token || admin.reset_token !== token.trim()) {
        return res.status(400).json({ error: 'Kode reset kata sandi tidak valid' });
      }

      if (admin.reset_token_expired_at && new Date(admin.reset_token_expired_at).getTime() < Date.now()) {
        return res.status(400).json({ error: 'Kode reset kata sandi telah kedaluwarsa' });
      }

      // Update password
      await db
        .update(tbAdminMitraSekolah)
        .set({
          kata_sandi_hash: hashedNewPassword,
          reset_token: null,
          reset_token_expired_at: null,
        })
        .where(eq(tbAdminMitraSekolah.id_admin_mitra, admin.id_admin_mitra));

      return res.json({
        success: true,
        message: 'Kata sandi berhasil diperbarui. Silakan login menggunakan kata sandi baru Anda.'
      });
    }

    return res.status(404).json({ error: 'Alamat email tidak ditemukan' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan sistem saat memperbarui kata sandi' });
  }
});

// GET all scholarship programs with optional status filtering
app.get('/api/backoffice/programs', requireAdminPusat, async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = db.select().from(tbProgramBeasiswa);
    
    if (status && status !== 'Semua' && status !== '') {
      query = db.select().from(tbProgramBeasiswa).where(eq(tbProgramBeasiswa.status, status as string)) as any;
    }
    
    const results = await query;
    
    // Parse the requirements JSON for the client
    const formatted = results.map(prog => {
      let extFields: any = {
        persyaratan: '',
        dokumen_wajib: '',
        tanggal_mulai_daftar: '',
        tanggal_tutup_daftar: '',
        dibuat_oleh: null,
        dibuat_oleh_nama: ''
      };
      
      try {
        if (prog.persyaratan) {
          extFields = JSON.parse(prog.persyaratan);
        }
      } catch (e) {
        // Fallback for legacy text
        extFields.persyaratan = prog.persyaratan || '';
      }
      
      return {
        id_program: prog.id_program,
        nama_program: prog.nama_program,
        kategori: prog.kategori,
        total_kuota: prog.kuota,
        gambar: prog.gambar,
        deskripsi: prog.deskripsi,
        jenjang: prog.jenjang,
        durasi: prog.durasi,
        lokasi: prog.lokasi,
        status_program: prog.status, // maps status in DB to status_program
        tanggal_dibuat: prog.tanggal_dibuat,
        
        // Extended fields
        persyaratan: extFields.persyaratan || '',
        dokumen_wajib: extFields.dokumen_wajib || '',
        tanggal_mulai_daftar: extFields.tanggal_mulai_daftar || '',
        tanggal_tutup_daftar: extFields.tanggal_tutup_daftar || '',
        dibuat_oleh: extFields.dibuat_oleh || null,
        dibuat_oleh_nama: extFields.dibuat_oleh_nama || ''
      };
    });
    
    return res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('Error fetching scholarship programs:', error);
    return res.status(500).json({ error: 'Gagal mengambil data program beasiswa' });
  }
});

// POST to create a new scholarship program
app.post('/api/backoffice/programs', requireAdminPusat, async (req: any, res) => {
  try {
    const { 
      nama_program, 
      deskripsi, 
      kategori, 
      persyaratan, 
      dokumen_wajib, 
      tanggal_mulai_daftar, 
      tanggal_tutup_daftar, 
      total_kuota,
      status_program,
      gambar,
      jenjang,
      durasi,
      lokasi
    } = req.body;

    if (!nama_program || !kategori || total_kuota === undefined || !status_program) {
      return res.status(400).json({ error: 'Nama program, kategori, total kuota, dan status program wajib diisi' });
    }

    // Prepare extended fields for JSON storage in the "persyaratan" text column
    const extFields = {
      persyaratan: persyaratan || '',
      dokumen_wajib: dokumen_wajib || '',
      tanggal_mulai_daftar: tanggal_mulai_daftar || '',
      tanggal_tutup_daftar: tanggal_tutup_daftar || '',
      dibuat_oleh: req.user.id,
      dibuat_oleh_nama: req.user.nama_lengkap
    };

    const newProg = await db.insert(tbProgramBeasiswa).values({
      nama_program,
      kategori,
      kuota: parseInt(total_kuota),
      gambar: gambar || null,
      deskripsi: deskripsi || null,
      jenjang: jenjang || null,
      durasi: durasi || null,
      lokasi: lokasi || null,
      status: status_program, // 'Draf' | 'Aktif' | 'Ditutup' | 'Kuota Penuh'
      persyaratan: JSON.stringify(extFields),
      tanggal_dibuat: new Date()
    }).returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah Program Beasiswa',
      entitas_terkait: 'tb_program_beasiswa',
      id_entitas_terkait: newProg[0].id_program,
      detail_perubahan: `Membuat program beasiswa baru: "${nama_program}" (${kategori}) dengan total kuota ${total_kuota}`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: newProg[0] });
  } catch (error) {
    console.error('Error creating scholarship program:', error);
    return res.status(500).json({ error: 'Gagal membuat program beasiswa baru' });
  }
});

// PUT to edit an existing scholarship program
app.put('/api/backoffice/programs/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id_program = parseInt(req.params.id);
    const { 
      nama_program, 
      deskripsi, 
      kategori, 
      persyaratan, 
      dokumen_wajib, 
      tanggal_mulai_daftar, 
      tanggal_tutup_daftar, 
      total_kuota,
      status_program,
      gambar,
      jenjang,
      durasi,
      lokasi
    } = req.body;

    if (!nama_program || !kategori || total_kuota === undefined || !status_program) {
      return res.status(400).json({ error: 'Nama program, kategori, total kuota, dan status program wajib diisi' });
    }

    // Keep original dibuat_oleh if available, or set to current admin
    const existing = await db
      .select()
      .from(tbProgramBeasiswa)
      .where(eq(tbProgramBeasiswa.id_program, id_program))
      .limit(1);

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Program beasiswa tidak ditemukan' });
    }

    let originalDibuatOleh = req.user.id;
    let originalDibuatOlehNama = req.user.nama_lengkap;
    try {
      if (existing[0].persyaratan) {
        const parsed = JSON.parse(existing[0].persyaratan);
        if (parsed.dibuat_oleh) {
          originalDibuatOleh = parsed.dibuat_oleh;
          originalDibuatOlehNama = parsed.dibuat_oleh_nama || req.user.nama_lengkap;
        }
      }
    } catch (e) {
      // Ignore parse failure
    }

    const extFields = {
      persyaratan: persyaratan || '',
      dokumen_wajib: dokumen_wajib || '',
      tanggal_mulai_daftar: tanggal_mulai_daftar || '',
      tanggal_tutup_daftar: tanggal_tutup_daftar || '',
      dibuat_oleh: originalDibuatOleh,
      dibuat_oleh_nama: originalDibuatOlehNama
    };

    const updated = await db
      .update(tbProgramBeasiswa)
      .set({
        nama_program,
        kategori,
        kuota: parseInt(total_kuota),
        gambar: gambar || null,
        deskripsi: deskripsi || null,
        jenjang: jenjang || null,
        durasi: durasi || null,
        lokasi: lokasi || null,
        status: status_program, // 'Draf' | 'Aktif' | 'Ditutup' | 'Kuota Penuh'
        persyaratan: JSON.stringify(extFields)
      })
      .where(eq(tbProgramBeasiswa.id_program, id_program))
      .returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Program Beasiswa',
      entitas_terkait: 'tb_program_beasiswa',
      id_entitas_terkait: id_program,
      detail_perubahan: `Mengubah program beasiswa ID #${id_program}: "${nama_program}" dengan total kuota ${total_kuota} and status "${status_program}"`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: updated[0] });
  } catch (error) {
    console.error('Error updating scholarship program:', error);
    return res.status(500).json({ error: 'Gagal memperbarui data program beasiswa' });
  }
});

// PUT to edit status of a program explicitly
app.put('/api/backoffice/programs/:id/status', requireAdminPusat, async (req: any, res) => {
  try {
    const id_program = parseInt(req.params.id);
    const { status_program } = req.body;

    if (!status_program) {
      return res.status(400).json({ error: 'Status program wajib diisi' });
    }

    const updated = await db
      .update(tbProgramBeasiswa)
      .set({
        status: status_program
      })
      .where(eq(tbProgramBeasiswa.id_program, id_program))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Program beasiswa tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Status Program Beasiswa',
      entitas_terkait: 'tb_program_beasiswa',
      id_entitas_terkait: id_program,
      detail_perubahan: `Mengubah status program beasiswa "${updated[0].nama_program}" menjadi "${status_program}"`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true, data: updated[0] });
  } catch (error) {
    console.error('Error updating program status:', error);
    return res.status(500).json({ error: 'Gagal mengubah status program beasiswa' });
  }
});

// GET quota management data (distributed quotas, programs, active schools)
app.get('/api/backoffice/quota', requireAdminPusat, async (req, res) => {
  try {
    // 1. Fetch distributed quotas joined with program and school
    const quotas = await db
      .select({
        id_kuota: tbKuotaSekolah.id_kuota,
        id_program: tbKuotaSekolah.id_program,
        id_sekolah: tbKuotaSekolah.id_sekolah,
        jumlah_kuota: tbKuotaSekolah.jumlah_kuota,
        kuota_terpakai: tbKuotaSekolah.kuota_terpakai,
        tanggal_diperbarui: tbKuotaSekolah.tanggal_diperbarui,
        nama_program: tbProgramBeasiswa.nama_program,
        total_kuota_program: tbProgramBeasiswa.kuota,
        nama_sekolah: tbSekolahMitra.nama_sekolah,
        kota_kabupaten: tbSekolahMitra.kota_kabupaten,
      })
      .from(tbKuotaSekolah)
      .innerJoin(tbProgramBeasiswa, eq(tbKuotaSekolah.id_program, tbProgramBeasiswa.id_program))
      .innerJoin(tbSekolahMitra, eq(tbKuotaSekolah.id_sekolah, tbSekolahMitra.id_sekolah));

    // 2. Fetch all programs
    const programs = await db.select().from(tbProgramBeasiswa);

    // 3. Fetch all schools
    const schools = await db.select().from(tbSekolahMitra);

    return res.json({
      success: true,
      quotas,
      programs,
      schools
    });
  } catch (error) {
    console.error('Error fetching quota details:', error);
    return res.status(500).json({ error: 'Gagal mengambil data kuota' });
  }
});

// GET quota modification history
app.get('/api/backoffice/quota/history', requireAdminPusat, async (req, res) => {
  try {
    const logs = await db
      .select()
      .from(tbLogAktivitas)
      .where(eq(tbLogAktivitas.entitas_terkait, 'tb_kuota_sekolah'));

    // Sort descending by date in memory to guarantee safety and correctness
    const sortedLogs = logs.sort((a, b) => {
      return new Date(b.tanggal_waktu).getTime() - new Date(a.tanggal_waktu).getTime();
    });

    return res.json({
      success: true,
      history: sortedLogs
    });
  } catch (error) {
    console.error('Error fetching quota history:', error);
    return res.status(500).json({ error: 'Gagal mengambil riwayat perubahan kuota' });
  }
});

// POST to create or update school quota distribution
app.post('/api/backoffice/quota', requireAdminPusat, async (req: any, res) => {
  try {
    const { id_program, id_sekolah, jumlah_kuota } = req.body;

    if (!id_program || !id_sekolah || jumlah_kuota === undefined) {
      return res.status(400).json({ error: 'Program, Sekolah, dan Jumlah Kuota wajib diisi' });
    }

    const valKuota = parseInt(jumlah_kuota);
    if (isNaN(valKuota) || valKuota < 0) {
      return res.status(400).json({ error: 'Jumlah kuota harus berupa angka non-negatif' });
    }

    // Check if the combination already exists
    const existing = await db
      .select()
      .from(tbKuotaSekolah)
      .where(
        and(
          eq(tbKuotaSekolah.id_program, parseInt(id_program)),
          eq(tbKuotaSekolah.id_sekolah, parseInt(id_sekolah))
        )
      );

    // Fetch details of program & school for a rich activity log description
    const prog = await db.select().from(tbProgramBeasiswa).where(eq(tbProgramBeasiswa.id_program, parseInt(id_program))).limit(1);
    const sch = await db.select().from(tbSekolahMitra).where(eq(tbSekolahMitra.id_sekolah, parseInt(id_sekolah))).limit(1);

    const progName = prog[0]?.nama_program || `ID #${id_program}`;
    const schName = sch[0]?.nama_sekolah || `ID #${id_sekolah}`;

    let result;
    if (existing.length > 0) {
      // Update existing record
      result = await db
        .update(tbKuotaSekolah)
        .set({
          jumlah_kuota: valKuota,
          tanggal_diperbarui: new Date(),
        })
        .where(eq(tbKuotaSekolah.id_kuota, existing[0].id_kuota))
        .returning();

      // Log activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Update Kuota Sekolah',
        entitas_terkait: 'tb_kuota_sekolah',
        id_entitas_terkait: existing[0].id_kuota,
        detail_perubahan: `Mengubah alokasi kuota ${schName} pada ${progName} menjadi ${valKuota} kuota (sebelumnya ${existing[0].jumlah_kuota})`,
        tanggal_waktu: new Date()
      });
    } else {
      // Insert new record
      result = await db
        .insert(tbKuotaSekolah)
        .values({
          id_program: parseInt(id_program),
          id_sekolah: parseInt(id_sekolah),
          jumlah_kuota: valKuota,
          kuota_terpakai: 0,
          tanggal_diperbarui: new Date(),
        })
        .returning();

      // Log activity
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Tambah Kuota Sekolah',
        entitas_terkait: 'tb_kuota_sekolah',
        id_entitas_terkait: result[0].id_kuota,
        detail_perubahan: `Mendistribusikan kuota sebesar ${valKuota} untuk ${schName} pada program ${progName}`,
        tanggal_waktu: new Date()
      });
    }

    return res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Error saving school quota:', error);
    return res.status(500).json({ error: 'Gagal mendistribusikan kuota sekolah' });
  }
});

// DELETE a school quota distribution
app.delete('/api/backoffice/quota/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id_kuota = parseInt(req.params.id);

    // Get details before deleting for logging
    const existing = await db
      .select()
      .from(tbKuotaSekolah)
      .where(eq(tbKuotaSekolah.id_kuota, id_kuota))
      .limit(1);

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Alokasi kuota tidak ditemukan' });
    }

    const prog = await db.select().from(tbProgramBeasiswa).where(eq(tbProgramBeasiswa.id_program, existing[0].id_program)).limit(1);
    const sch = await db.select().from(tbSekolahMitra).where(eq(tbSekolahMitra.id_sekolah, existing[0].id_sekolah)).limit(1);

    const progName = prog[0]?.nama_program || `ID #${existing[0].id_program}`;
    const schName = sch[0]?.nama_sekolah || `ID #${existing[0].id_sekolah}`;

    await db.delete(tbKuotaSekolah).where(eq(tbKuotaSekolah.id_kuota, id_kuota));

    // Log activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Hapus Kuota Sekolah',
      entitas_terkait: 'tb_kuota_sekolah',
      id_entitas_terkait: id_kuota,
      detail_perubahan: `Menghapus seluruh alokasi kuota untuk ${schName} pada program ${progName} (sebelumnya ${existing[0].jumlah_kuota} kuota)`,
      tanggal_waktu: new Date()
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Error deleting quota distribution:', error);
    return res.status(500).json({ error: 'Gagal menghapus alokasi kuota sekolah' });
  }
});

// ==================== MANAJEMEN KONTEN PUBLIK (BERITA, FAQ, PANDUAN) ====================

// --- 1. BERITA ENDPOINTS ---
// GET list of berita
app.get('/api/backoffice/berita', requireAdminPusat, async (req: any, res) => {
  try {
    const beritaList = await db
      .select({
        id_berita: tbBerita.id_berita,
        judul: tbBerita.judul,
        isi_konten: tbBerita.isi_konten,
        gambar_sampul: tbBerita.gambar_sampul,
        status_publikasi: tbBerita.status_publikasi,
        dibuat_oleh: tbBerita.dibuat_oleh,
        nama_pembuat: tbAdminPusat.nama_lengkap,
        tanggal_publikasi: tbBerita.tanggal_publikasi,
      })
      .from(tbBerita)
      .leftJoin(tbAdminPusat, eq(tbBerita.dibuat_oleh, tbAdminPusat.id_admin_pusat))
      .orderBy(sql`id_berita desc`);

    return res.json({ success: true, berita: beritaList });
  } catch (error) {
    console.error('Error fetching berita:', error);
    return res.status(500).json({ error: 'Gagal mengambil data berita' });
  }
});

// CREATE berita
app.post('/api/backoffice/berita', requireAdminPusat, async (req: any, res) => {
  try {
    const { judul, isi_konten, gambar_sampul, status_publikasi } = req.body;
    if (!judul || !isi_konten) {
      return res.status(400).json({ error: 'Judul dan isi konten berita wajib diisi' });
    }

    const [newBerita] = await db
      .insert(tbBerita)
      .values({
        judul,
        isi_konten,
        gambar_sampul: gambar_sampul || null,
        status_publikasi: status_publikasi || 'Draf',
        dibuat_oleh: req.user.id,
        tanggal_publikasi: new Date(),
      })
      .returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah Berita',
      entitas_terkait: 'tb_berita',
      id_entitas_terkait: newBerita.id_berita,
      detail_perubahan: `Membuat berita baru: "${judul}" dengan status "${status_publikasi || 'Draf'}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, berita: newBerita });
  } catch (error) {
    console.error('Error creating berita:', error);
    return res.status(500).json({ error: 'Gagal membuat berita baru' });
  }
});

// UPDATE berita
app.put('/api/backoffice/berita/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const { judul, isi_konten, gambar_sampul, status_publikasi } = req.body;

    if (!judul || !isi_konten) {
      return res.status(400).json({ error: 'Judul dan isi konten berita wajib diisi' });
    }

    const [updatedBerita] = await db
      .update(tbBerita)
      .set({
        judul,
        isi_konten,
        gambar_sampul: gambar_sampul || null,
        status_publikasi: status_publikasi || 'Draf',
        tanggal_publikasi: new Date(),
      })
      .where(eq(tbBerita.id_berita, id))
      .returning();

    if (!updatedBerita) {
      return res.status(404).json({ error: 'Berita tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Berita',
      entitas_terkait: 'tb_berita',
      id_entitas_terkait: id,
      detail_perubahan: `Mengubah berita ID #${id}: "${judul}" dengan status "${status_publikasi || 'Draf'}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, berita: updatedBerita });
  } catch (error) {
    console.error('Error updating berita:', error);
    return res.status(500).json({ error: 'Gagal memperbarui berita' });
  }
});

// DELETE berita
app.delete('/api/backoffice/berita/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db
      .delete(tbBerita)
      .where(eq(tbBerita.id_berita, id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Berita tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Hapus Berita',
      entitas_terkait: 'tb_berita',
      id_entitas_terkait: id,
      detail_perubahan: `Menghapus berita ID #${id}: "${deleted.judul}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Error deleting berita:', error);
    return res.status(500).json({ error: 'Gagal menghapus berita' });
  }
});

// QUICK STATUS UPDATE berita
app.post('/api/backoffice/berita/:id/status', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status_publikasi } = req.body;

    if (!status_publikasi || !['Draf', 'Dipublikasikan', 'Diarsipkan'].includes(status_publikasi)) {
      return res.status(400).json({ error: 'Status publikasi tidak valid' });
    }

    const [updated] = await db
      .update(tbBerita)
      .set({ status_publikasi })
      .where(eq(tbBerita.id_berita, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Berita tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Status Berita',
      entitas_terkait: 'tb_berita',
      id_entitas_terkait: id,
      detail_perubahan: `Mengubah status publikasi berita ID #${id} menjadi "${status_publikasi}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, berita: updated });
  } catch (error) {
    console.error('Error changing status berita:', error);
    return res.status(500).json({ error: 'Gagal mengubah status berita' });
  }
});


// --- 2. FAQ ENDPOINTS ---
// GET list of FAQ
app.get('/api/backoffice/faq', requireAdminPusat, async (req: any, res) => {
  try {
    const faqList = await db
      .select()
      .from(tbFaq)
      .orderBy(tbFaq.kategori, tbFaq.urutan_tampil);

    return res.json({ success: true, faq: faqList });
  } catch (error) {
    console.error('Error fetching FAQ:', error);
    return res.status(500).json({ error: 'Gagal mengambil data FAQ' });
  }
});

// CREATE FAQ
app.post('/api/backoffice/faq', requireAdminPusat, async (req: any, res) => {
  try {
    const { kategori, pertanyaan, jawaban, urutan_tampil, status_publikasi } = req.body;
    if (!kategori || !pertanyaan || !jawaban) {
      return res.status(400).json({ error: 'Kategori, pertanyaan, dan jawaban wajib diisi' });
    }

    const [newFaq] = await db
      .insert(tbFaq)
      .values({
        kategori,
        pertanyaan,
        jawaban,
        urutan_tampil: urutan_tampil !== undefined ? parseInt(urutan_tampil) : 1,
        status_publikasi: status_publikasi || 'Draf',
      })
      .returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah FAQ',
      entitas_terkait: 'tb_faq',
      id_entitas_terkait: newFaq.id_faq,
      detail_perubahan: `Membuat FAQ baru: "${pertanyaan.substring(0, 50)}..." dengan status "${status_publikasi || 'Draf'}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, faq: newFaq });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return res.status(500).json({ error: 'Gagal membuat FAQ baru' });
  }
});

// UPDATE FAQ
app.put('/api/backoffice/faq/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const { kategori, pertanyaan, jawaban, urutan_tampil, status_publikasi } = req.body;

    if (!kategori || !pertanyaan || !jawaban) {
      return res.status(400).json({ error: 'Kategori, pertanyaan, dan jawaban wajib diisi' });
    }

    const [updatedFaq] = await db
      .update(tbFaq)
      .set({
        kategori,
        pertanyaan,
        jawaban,
        urutan_tampil: urutan_tampil !== undefined ? parseInt(urutan_tampil) : 1,
        status_publikasi: status_publikasi || 'Draf',
      })
      .where(eq(tbFaq.id_faq, id))
      .returning();

    if (!updatedFaq) {
      return res.status(404).json({ error: 'FAQ tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah FAQ',
      entitas_terkait: 'tb_faq',
      id_entitas_terkait: id,
      detail_perubahan: `Mengubah FAQ ID #${id}: "${pertanyaan.substring(0, 50)}..."`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, faq: updatedFaq });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    return res.status(500).json({ error: 'Gagal memperbarui FAQ' });
  }
});

// DELETE FAQ
app.delete('/api/backoffice/faq/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db
      .delete(tbFaq)
      .where(eq(tbFaq.id_faq, id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'FAQ tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Hapus FAQ',
      entitas_terkait: 'tb_faq',
      id_entitas_terkait: id,
      detail_perubahan: `Menghapus FAQ ID #${id}: "${deleted.pertanyaan.substring(0, 50)}..."`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    return res.status(500).json({ error: 'Gagal menghapus FAQ' });
  }
});


// --- 3. PANDUAN ENDPOINTS ---
// GET list of Panduan
app.get('/api/backoffice/panduan', requireAdminPusat, async (req: any, res) => {
  try {
    const panduanList = await db
      .select()
      .from(tbPanduan)
      .orderBy(tbPanduan.id_panduan);

    return res.json({ success: true, panduan: panduanList });
  } catch (error) {
    console.error('Error fetching Panduan:', error);
    return res.status(500).json({ error: 'Gagal mengambil data Panduan' });
  }
});

// CREATE Panduan
app.post('/api/backoffice/panduan', requireAdminPusat, async (req: any, res) => {
  try {
    const { judul, isi_konten, lampiran, status_publikasi } = req.body;
    if (!judul || !isi_konten) {
      return res.status(400).json({ error: 'Judul dan isi konten panduan wajib diisi' });
    }

    const [newPanduan] = await db
      .insert(tbPanduan)
      .values({
        judul,
        isi_konten,
        lampiran: lampiran || null,
        status_publikasi: status_publikasi || 'Draf',
        tanggal_diperbarui: new Date(),
      })
      .returning();

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Tambah Panduan',
      entitas_terkait: 'tb_panduan',
      id_entitas_terkait: newPanduan.id_panduan,
      detail_perubahan: `Membuat panduan baru: "${judul}" dengan status "${status_publikasi || 'Draf'}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, panduan: newPanduan });
  } catch (error) {
    console.error('Error creating Panduan:', error);
    return res.status(500).json({ error: 'Gagal membuat Panduan baru' });
  }
});

// UPDATE Panduan
app.put('/api/backoffice/panduan/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const { judul, isi_konten, lampiran, status_publikasi } = req.body;

    if (!judul || !isi_konten) {
      return res.status(400).json({ error: 'Judul dan isi konten panduan wajib diisi' });
    }

    const [updatedPanduan] = await db
      .update(tbPanduan)
      .set({
        judul,
        isi_konten,
        lampiran: lampiran || null,
        status_publikasi: status_publikasi || 'Draf',
        tanggal_diperbarui: new Date(),
      })
      .where(eq(tbPanduan.id_panduan, id))
      .returning();

    if (!updatedPanduan) {
      return res.status(404).json({ error: 'Panduan tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Ubah Panduan',
      entitas_terkait: 'tb_panduan',
      id_entitas_terkait: id,
      detail_perubahan: `Mengubah panduan ID #${id}: "${judul}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true, panduan: updatedPanduan });
  } catch (error) {
    console.error('Error updating Panduan:', error);
    return res.status(500).json({ error: 'Gagal memperbarui Panduan' });
  }
});

// DELETE Panduan
app.delete('/api/backoffice/panduan/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db
      .delete(tbPanduan)
      .where(eq(tbPanduan.id_panduan, id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Panduan tidak ditemukan' });
    }

    // Log Activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Hapus Panduan',
      entitas_terkait: 'tb_panduan',
      id_entitas_terkait: id,
      detail_perubahan: `Menghapus panduan ID #${id}: "${deleted.judul}"`,
      tanggal_waktu: new Date(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Error deleting Panduan:', error);
    return res.status(500).json({ error: 'Gagal menghapus Panduan' });
  }
});

// --- 4. SEED CONTENT DATA ENDPOINT ---
app.post('/api/backoffice/content/seed', requireAdminPusat, async (req: any, res) => {
  try {
    // 1. Seed Berita
    const existingBerita = await db.select().from(tbBerita).limit(1);
    let seededBeritaCount = 0;
    if (existingBerita.length === 0) {
      const dummyBerita = [
        {
          judul: 'Pembukaan Pendaftaran Beasiswa Peduli Negeri Periode 2026',
          isi_konten: 'Kabar gembira untuk seluruh siswa berprestasi di seluruh penjuru negeri! Program Beasiswa Peduli Negeri Periode 2026 telah resmi dibuka. Kami mengundang seluruh calon pendaftar berpotensi baik jalur kemitraan sekolah maupun jalur mandiri/pusat untuk segera mengajukan dokumen persyaratan digital terbaiknya.',
          gambar_sampul: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800',
          status_publikasi: 'Dipublikasikan',
          dibuat_oleh: req.user.id,
          tanggal_publikasi: new Date(),
        },
        {
          judul: 'Sosialisasi Program Beasiswa Utusan Daerah Unggulan 3T',
          isi_konten: 'Dalam rangka meningkatkan pemerataan kualitas pendidikan nasional, beasiswa peduli negeri meluncurkan program perluasan alokasi wilayah Terluar, Terdepan, dan Tertinggal (3T). Sosialisasi intensif dilakukan bersama dinas pendidikan daerah setempat guna memastikan kuota tersalurkan dengan tepat sasaran.',
          gambar_sampul: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800',
          status_publikasi: 'Dipublikasikan',
          dibuat_oleh: req.user.id,
          tanggal_publikasi: new Date(),
        },
        {
          judul: 'Tips Lolos Seleksi Wawancara dan Esai Portofolio',
          isi_konten: 'Menghadapi tahapan verifikasi berkas dan wawancara akhir, para pendaftar sering kali merasa gugup. Berikut adalah rangkuman tips penting langsung dari dewan komite seleksi pusat, termasuk cara menulis esai motivasi yang orisinal dan menunjukkan dedikasi sosial tinggi.',
          gambar_sampul: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800',
          status_publikasi: 'Draf',
          dibuat_oleh: req.user.id,
          tanggal_publikasi: new Date(),
        }
      ];

      for (const item of dummyBerita) {
        await db.insert(tbBerita).values(item);
        seededBeritaCount++;
      }
    }

    // 2. Seed FAQ
    const existingFaq = await db.select().from(tbFaq).limit(1);
    let seededFaqCount = 0;
    if (existingFaq.length === 0) {
      const dummyFaq = [
        {
          kategori: 'Pendaftaran',
          pertanyaan: 'Apakah saya bisa mendaftar secara mandiri jika sekolah saya belum menjadi mitra?',
          jawaban: 'Bisa. Beasiswa Peduli Negeri memiliki kuota jalur umum/pusat yang diperuntukkan bagi pelamar mandiri tanpa melalui koordinasi sekolah asal.',
          urutan_tampil: 1,
          status_publikasi: 'Dipublikasikan',
        },
        {
          kategori: 'Pendaftaran',
          pertanyaan: 'Bagaimana jika dokumen NIK atau KK saya masih dalam proses pembaruan?',
          jawaban: 'Anda dapat mengunggah surat keterangan resmi dari dinas kependudukan setempat sebagai pengganti sementara dokumen digital yang sah.',
          urutan_tampil: 2,
          status_publikasi: 'Dipublikasikan',
        },
        {
          kategori: 'Syarat & Ketentuan',
          pertanyaan: 'Berapa batas usia maksimal pendaftar beasiswa?',
          jawaban: 'Batas usia maksimal untuk beasiswa kategori SMA/Sederajat adalah 18 tahun, sedangkan untuk kategori Diploma/Sarjana adalah 22 tahun.',
          urutan_tampil: 1,
          status_publikasi: 'Dipublikasikan',
        },
        {
          kategori: 'Bantuan Biaya',
          pertanyaan: 'Komponen biaya apa saja yang ditanggung oleh program Beasiswa Peduli Negeri?',
          jawaban: 'Beasiswa mencakup biaya sumbangan pembinaan pendidikan (SPP) penuh, tunjangan buku berkala, serta subsidi biaya hidup bulanan.',
          urutan_tampil: 1,
          status_publikasi: 'Dipublikasikan',
        }
      ];

      for (const item of dummyFaq) {
        await db.insert(tbFaq).values(item);
        seededFaqCount++;
      }
    }

    // 3. Seed Panduan
    const existingPanduan = await db.select().from(tbPanduan).limit(1);
    let seededPanduanCount = 0;
    if (existingPanduan.length === 0) {
      const dummyPanduan = [
        {
          judul: 'Panduan Registrasi Akun Pendaftar Baru',
          isi_konten: 'Langkah pertama pendaftaran adalah dengan membuat akun pada portal publik. Pastikan NIK yang Anda masukkan valid dan sesuai dengan yang terdaftar di Dukcapil. Sediakan alamat email aktif dan buatlah sandi yang aman.',
          lampiran: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          status_publikasi: 'Dipublikasikan',
          tanggal_diperbarui: new Date(),
        },
        {
          judul: 'Langkah Unggah Berkas & Portofolio Digital',
          isi_konten: 'Seluruh berkas persyaratan wajib dipindai dengan format PDF atau JPG yang terbaca jelas dengan ukuran maksimal 2MB per berkas. Ketidakjelasan tulisan atau kesalahan tipe dokumen dapat menggugurkan verifikasi administrasi Anda.',
          lampiran: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          status_publikasi: 'Dipublikasikan',
          tanggal_diperbarui: new Date(),
        },
        {
          judul: 'Prosedur Verifikasi Tingkat Sekolah Mitra',
          isi_konten: 'Bagi pendaftar jalur kemitraan, setelah menekan tombol kirim usulan, berkas Anda akan diperiksa secara bertahap oleh Tim Penilai Sekolah Mitra Anda sebelum diserahkan kelayakan usulannya kepada Komite Beasiswa Pusat.',
          lampiran: null,
          status_publikasi: 'Draf',
          tanggal_diperbarui: new Date(),
        }
      ];

      for (const item of dummyPanduan) {
        await db.insert(tbPanduan).values(item);
        seededPanduanCount++;
      }
    }

    return res.json({
      success: true,
      message: 'Berhasil melakukan seed konten!',
      seededBeritaCount,
      seededFaqCount,
      seededPanduanCount
    });
  } catch (error) {
    console.error('Error seeding content:', error);
    return res.status(500).json({ error: 'Gagal melakukan seed data konten' });
  }
});

// GET quota details for a specific school
app.get('/api/backoffice/school-quota', requireBackOfficeUser, async (req: any, res) => {
  try {
    const id_sekolah = req.user.id_sekolah;
    if (!id_sekolah) {
      return res.status(403).json({ error: 'Hanya dapat diakses oleh Admin Mitra Sekolah' });
    }

    const quotas = await db
      .select({
        id_kuota: tbKuotaSekolah.id_kuota,
        id_program: tbKuotaSekolah.id_program,
        id_sekolah: tbKuotaSekolah.id_sekolah,
        jumlah_kuota: tbKuotaSekolah.jumlah_kuota,
        kuota_terpakai: tbKuotaSekolah.kuota_terpakai,
        tanggal_diperbarui: tbKuotaSekolah.tanggal_diperbarui,
        nama_program: tbProgramBeasiswa.nama_program,
        kategori_program: tbProgramBeasiswa.kategori,
        total_kuota_program: tbProgramBeasiswa.kuota,
      })
      .from(tbKuotaSekolah)
      .innerJoin(tbProgramBeasiswa, eq(tbKuotaSekolah.id_program, tbProgramBeasiswa.id_program))
      .where(eq(tbKuotaSekolah.id_sekolah, id_sekolah));

    return res.json({
      success: true,
      quotas
    });
  } catch (error) {
    console.error('Error fetching school quotas:', error);
    return res.status(500).json({ error: 'Gagal mengambil data kuota sekolah' });
  }
});

// Helper to update school quota usage automatically based on Penerima Beasiswa count
async function updateKuotaSekolah(id_program: number, id_sekolah: number) {
  try {
    const activeCountResult = await db
      .select({ count: sql`count(*)` })
      .from(tbPendaftaran)
      .where(
        and(
          eq(tbPendaftaran.id_program, id_program),
          eq(tbPendaftaran.id_sekolah, id_sekolah),
          eq(tbPendaftaran.status_saat_ini, 'Penerima Beasiswa')
        )
      );
    
    const count = parseInt(activeCountResult[0]?.count?.toString() || '0');
    
    await db
      .update(tbKuotaSekolah)
      .set({ kuota_terpakai: count, tanggal_diperbarui: new Date() })
      .where(
        and(
          eq(tbKuotaSekolah.id_program, id_program),
          eq(tbKuotaSekolah.id_sekolah, id_sekolah)
        )
      );
    console.log(`Updated kuota_terpakai for program #${id_program} school #${id_sekolah} to ${count}`);
  } catch (err) {
    console.error('Error updating kuota sekolah:', err);
  }
}

// 1. GET all applicants with filters
app.get('/api/backoffice/applicants', requireAdminPusat, async (req: any, res) => {
  try {
    let data = await db
      .select({
        id_pendaftaran: tbPendaftaran.id_pendaftaran,
        nomor_pendaftaran: tbPendaftaran.nomor_pendaftaran,
        status_saat_ini: tbPendaftaran.status_saat_ini,
        tanggal_daftar: tbPendaftaran.tanggal_daftar,
        tanggal_diperbarui: tbPendaftaran.tanggal_diperbarui,
        adalah_data_simulasi: tbPendaftaran.adalah_data_simulasi,
        catatan_terbaru: tbPendaftaran.catatan_terbaru,
        id_pendaftar: tbPendaftar.id_pendaftar,
        nama_lengkap: tbPendaftar.nama_lengkap,
        nik: tbPendaftar.nik,
        email: tbPendaftar.email,
        id_program: tbProgramBeasiswa.id_program,
        nama_program: tbProgramBeasiswa.nama_program,
        kategori_program: tbProgramBeasiswa.kategori,
        id_sekolah: tbSekolahMitra.id_sekolah,
        nama_sekolah: tbSekolahMitra.nama_sekolah,
      })
      .from(tbPendaftaran)
      .innerJoin(tbPendaftar, eq(tbPendaftaran.id_pendaftar, tbPendaftar.id_pendaftar))
      .innerJoin(tbProgramBeasiswa, eq(tbPendaftaran.id_program, tbProgramBeasiswa.id_program))
      .leftJoin(tbSekolahMitra, eq(tbPendaftaran.id_sekolah, tbSekolahMitra.id_sekolah));

    const { program, school, status, period, search } = req.query;
    
    if (program && program !== 'Semua') {
      data = data.filter(item => item.id_program.toString() === program.toString());
    }
    if (school && school !== 'Semua') {
      if (school === 'TanpaMitra') {
        data = data.filter(item => !item.id_sekolah);
      } else {
        data = data.filter(item => item.id_sekolah?.toString() === school.toString());
      }
    }
    if (status && status !== 'Semua') {
      data = data.filter(item => item.status_saat_ini === status);
    }
    if (period && period !== 'Semua') {
      data = data.filter(item => {
        const year = new Date(item.tanggal_daftar).getFullYear().toString();
        return year === period;
      });
    }
    if (search) {
      const q = search.toString().toLowerCase();
      data = data.filter(item => 
        item.nama_lengkap.toLowerCase().includes(q) ||
        item.nomor_pendaftaran.toLowerCase().includes(q) ||
        item.nik.toLowerCase().includes(q) ||
        (item.nama_sekolah && item.nama_sekolah.toLowerCase().includes(q))
      );
    }

    return res.json({
      success: true,
      applicants: data
    });
  } catch (error) {
    console.error('Error fetching applicants:', error);
    return res.status(500).json({ error: 'Gagal mengambil data pendaftar' });
  }
});

// 2. GET detailed applicant
app.get('/api/backoffice/applicants/:id', requireAdminPusat, async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const appList = await db
      .select({
        id_pendaftaran: tbPendaftaran.id_pendaftaran,
        nomor_pendaftaran: tbPendaftaran.nomor_pendaftaran,
        status_saat_ini: tbPendaftaran.status_saat_ini,
        tanggal_daftar: tbPendaftaran.tanggal_daftar,
        tanggal_diperbarui: tbPendaftaran.tanggal_diperbarui,
        adalah_data_simulasi: tbPendaftaran.adalah_data_simulasi,
        catatan_terbaru: tbPendaftaran.catatan_terbaru,
        id_pendaftar: tbPendaftar.id_pendaftar,
        nama_lengkap: tbPendaftar.nama_lengkap,
        nik: tbPendaftar.nik,
        tanggal_lahir: tbPendaftar.tanggal_lahir,
        jenis_kelamin: tbPendaftar.jenis_kelamin,
        alamat: tbPendaftar.alamat,
        email: tbPendaftar.email,
        nomor_telepon: tbPendaftar.nomor_telepon,
        id_program: tbProgramBeasiswa.id_program,
        nama_program: tbProgramBeasiswa.nama_program,
        kategori_program: tbProgramBeasiswa.kategori,
        id_sekolah: tbSekolahMitra.id_sekolah,
        nama_sekolah: tbSekolahMitra.nama_sekolah,
      })
      .from(tbPendaftaran)
      .innerJoin(tbPendaftar, eq(tbPendaftaran.id_pendaftar, tbPendaftar.id_pendaftar))
      .innerJoin(tbProgramBeasiswa, eq(tbPendaftaran.id_program, tbProgramBeasiswa.id_program))
      .leftJoin(tbSekolahMitra, eq(tbPendaftaran.id_sekolah, tbSekolahMitra.id_sekolah))
      .where(eq(tbPendaftaran.id_pendaftaran, id))
      .limit(1);

    if (appList.length === 0) {
      return res.status(404).json({ error: 'Data pendaftaran tidak ditemukan' });
    }

    const applicant = appList[0];

    // Fetch documents
    const documents = await db
      .select()
      .from(tbDokumenPendaftaran)
      .where(eq(tbDokumenPendaftaran.id_pendaftaran, id));

    // Fetch status history
    const rawHistory = await db
      .select()
      .from(tbRiwayatStatusPendaftaran)
      .where(eq(tbRiwayatStatusPendaftaran.id_pendaftaran, id));
    
    const history = rawHistory.sort((a, b) => new Date(b.tanggal_perubahan).getTime() - new Date(a.tanggal_perubahan).getTime());

    return res.json({
      success: true,
      applicant,
      documents,
      history
    });
  } catch (error) {
    console.error('Error fetching applicant details:', error);
    return res.status(500).json({ error: 'Gagal mengambil rincian pendaftar' });
  }
});

// 3. POST verify single document status
app.post('/api/backoffice/applicants/verify-document', requireAdminPusat, async (req: any, res) => {
  try {
    const { id_dokumen, status_verifikasi } = req.body;
    if (!id_dokumen || !status_verifikasi) {
      return res.status(400).json({ error: 'ID Dokumen dan Status Verifikasi wajib ditentukan' });
    }

    await db
      .update(tbDokumenPendaftaran)
      .set({ status_verifikasi })
      .where(eq(tbDokumenPendaftaran.id_dokumen, id_dokumen));

    // Get the pendaftaran ID to log the activity
    const doc = await db.select().from(tbDokumenPendaftaran).where(eq(tbDokumenPendaftaran.id_dokumen, id_dokumen)).limit(1);
    if (doc.length > 0) {
      await db.insert(tbLogAktivitas).values({
        tipe_pelaku: 'Admin Pusat',
        id_pelaku: req.user.id,
        jenis_aktivitas: 'Verifikasi Dokumen',
        entitas_terkait: 'tb_dokumen_pendaftaran',
        id_entitas_terkait: id_dokumen,
        detail_perubahan: `Mengubah status verifikasi berkas "${doc[0].jenis_dokumen}" menjadi ${status_verifikasi}`,
        tanggal_waktu: new Date()
      });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Error verifying document:', error);
    return res.status(500).json({ error: 'Gagal memverifikasi dokumen' });
  }
});

// 4. POST update status (supports single & bulk update)
app.post('/api/backoffice/applicants/update-status', requireAdminPusat, async (req: any, res) => {
  try {
    const { ids, status_baru, catatan } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0 || !status_baru) {
      return res.status(400).json({ error: 'IDs pendaftaran dan status baru wajib ditentukan' });
    }

    const updatedIds = [];
    const affectedSchoolPrograms = new Set<string>();

    for (const id of ids) {
      const existing = await db
        .select()
        .from(tbPendaftaran)
        .where(eq(tbPendaftaran.id_pendaftaran, id))
        .limit(1);

      if (existing.length > 0) {
        const oldStatus = existing[0].status_saat_ini;
        const id_program = existing[0].id_program;
        const id_sekolah = existing[0].id_sekolah;

        // Update status
        await db
          .update(tbPendaftaran)
          .set({
            status_saat_ini: status_baru,
            catatan_terbaru: catatan || null,
            tanggal_diperbarui: new Date(),
          })
          .where(eq(tbPendaftaran.id_pendaftaran, id));

        // Record history
        await db.insert(tbRiwayatStatusPendaftaran).values({
          id_pendaftaran: id,
          status_sebelumnya: oldStatus,
          status_baru: status_baru,
          diubah_oleh_tipe: 'Admin Pusat',
          diubah_oleh_id: req.user.id,
          catatan: catatan || `Perubahan status menjadi ${status_baru} oleh Admin Pusat`,
          tanggal_perubahan: new Date(),
        });

        // Add to list of affected school-program keys to update quotas
        if (id_sekolah) {
          affectedSchoolPrograms.add(`${id_program}_${id_sekolah}`);
        }

        updatedIds.push(id);
      }
    }

    // Process all affected quotas
    for (const key of affectedSchoolPrograms) {
      const [progId, schId] = key.split('_').map(Number);
      await updateKuotaSekolah(progId, schId);
    }

    // Log batch activity
    await db.insert(tbLogAktivitas).values({
      tipe_pelaku: 'Admin Pusat',
      id_pelaku: req.user.id,
      jenis_aktivitas: 'Pembaruan Status Pendaftaran',
      entitas_terkait: 'tb_pendaftaran',
      id_entitas_terkait: ids[0],
      detail_perubahan: `Mengubah status ${updatedIds.length} pendaftaran menjadi "${status_baru}". Catatan: "${catatan || '-'}"`,
      tanggal_waktu: new Date()
    });

    return res.json({
      success: true,
      updatedCount: updatedIds.length
    });
  } catch (error) {
    console.error('Error updating status:', error);
    return res.status(500).json({ error: 'Gagal memperbarui status pendaftaran' });
  }
});

// 5. POST seed test applicants data
app.post('/api/backoffice/applicants/seed', requireAdminPusat, async (req: any, res) => {
  try {
    // Ensure programs exist
    let programsList = await db.select().from(tbProgramBeasiswa);
    if (programsList.length === 0) {
      const seededProgs = await db.insert(tbProgramBeasiswa).values([
        {
          nama_program: 'Beasiswa Berprestasi Harapan Bangsa',
          kategori: 'Pelajar',
          kuota: 40,
          deskripsi: 'Beasiswa prestasi akademik untuk siswa tingkat SMA/SMK sederajat berprestasi tinggi.',
          status: 'OPEN',
          jenjang: 'SMA/SMK',
          durasi: '1 Tahun',
          lokasi: 'Nasional',
          persyaratan: '["Rapor rata-rata 8.5", "KTP Orang Tua", "Kartu Keluarga"]'
        },
        {
          nama_program: 'Beasiswa Hafidz Quran Peduli Negeri',
          kategori: 'Beasiswa Hafidz',
          kuota: 25,
          deskripsi: 'Program bantuan pendidikan khusus untuk para penghafal Al-Quran minimal 5 Juz.',
          status: 'OPEN',
          jenjang: 'SMP/SMA/Sederajat',
          durasi: '3 Tahun',
          lokasi: 'Jawa Barat',
          persyaratan: '["Sertifikat Tahfidz minimal 5 Juz", "Rekomendasi Pondok/Sekolah", "Kartu Keluarga"]'
        },
        {
          nama_program: 'Beasiswa Kuliah Unggul Nusantara',
          kategori: 'Mahasiswa',
          kuota: 30,
          deskripsi: 'Beasiswa bagi mahasiswa aktif jenjang D3/S1 semester 1-4 berprestasi non-akademik.',
          status: 'OPEN',
          jenjang: 'D3/S1',
          durasi: '2 Tahun',
          lokasi: 'Nasional',
          persyaratan: '["IPK minimal 3.25", "Surat Keterangan Aktif Kuliah", "Piagam Penghargaan"]'
        }
      ]).returning();
      programsList = seededProgs;
    }

    // Ensure quotas exist for all schools
    const schoolsList = await db.select().from(tbSekolahMitra);
    if (schoolsList.length > 0) {
      for (const prog of programsList) {
        for (const sch of schoolsList) {
          const existQ = await db
            .select()
            .from(tbKuotaSekolah)
            .where(
              and(
                eq(tbKuotaSekolah.id_program, prog.id_program),
                eq(tbKuotaSekolah.id_sekolah, sch.id_sekolah)
              )
            );
          if (existQ.length === 0) {
            await db.insert(tbKuotaSekolah).values({
              id_program: prog.id_program,
              id_sekolah: sch.id_sekolah,
              jumlah_kuota: 15,
              kuota_terpakai: 0,
              tanggal_diperbarui: new Date(),
            });
          }
        }
      }
    }

    // Candidate list
    const candidates = [
      { nama_lengkap: 'Ahmad Fauzi', nik: '3273011210040003', tanggal_lahir: '2008-10-12', jenis_kelamin: 'Laki-laki', alamat: 'Jl. Dago No. 12, Bandung', email: 'ahmadfauzi@gmail.com', nomor_telepon: '081234567890' },
      { nama_lengkap: 'Siti Aminah', nik: '3273014502050002', tanggal_lahir: '2009-02-15', jenis_kelamin: 'Perempuan', alamat: 'Gg. Masjid II No. 4, Cimahi', email: 'sitiaminah@gmail.com', nomor_telepon: '081398765432' },
      { nama_lengkap: 'Rian Hidayat', nik: '3273022108040001', tanggal_lahir: '2008-08-21', jenis_kelamin: 'Laki-laki', alamat: 'Jl. Gegerkalong Hilir No. 84, Bandung', email: 'rianhidayat@gmail.com', nomor_telepon: '081555544433' },
      { nama_lengkap: 'Laras Ayu Kartika', nik: '3273016405050004', tanggal_lahir: '2009-05-24', jenis_kelamin: 'Perempuan', alamat: 'Komp. Sarijadi Blok 8 No. 15, Bandung', email: 'larasayu@gmail.com', nomor_telepon: '081822334455' },
      { nama_lengkap: 'Diki Kurniawan', nik: '3273011911030007', tanggal_lahir: '2007-11-19', jenis_kelamin: 'Laki-laki', alamat: 'Jl. Pasirkoja No. 102, Bandung', email: 'dikikurnia@gmail.com', nomor_telepon: '087811223344' },
      { nama_lengkap: 'Yusuf Al-Farabi', nik: '3273051403040005', tanggal_lahir: '2008-03-14', jenis_kelamin: 'Laki-laki', alamat: 'Komp. Margahayu Raya Timur No. 32, Bandung', email: 'yusufalfarabi@gmail.com', nomor_telepon: '081122339900' },
    ];

    let seededCount = 0;
    const schIds = schoolsList.map(s => s.id_sekolah);

    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      const prog = programsList[i % programsList.length];
      const schId = schIds.length > 0 ? schIds[i % schIds.length] : null;

      // Check duplicate pendaftar
      const existPendaftar = await db.select().from(tbPendaftar).where(eq(tbPendaftar.nik, cand.nik)).limit(1);
      let pendaftarId;
      
      if (existPendaftar.length > 0) {
        pendaftarId = existPendaftar[0].id_pendaftar;
      } else {
        const newP = await db.insert(tbPendaftar).values({
          nama_lengkap: cand.nama_lengkap,
          nik: cand.nik,
          tanggal_lahir: cand.tanggal_lahir,
          jenis_kelamin: cand.jenis_kelamin,
          alamat: cand.alamat,
          email: cand.email,
          nomor_telepon: cand.nomor_telepon,
          id_sekolah: schId,
          adalah_data_simulasi: 'Ya',
        }).returning();
        pendaftarId = newP[0].id_pendaftar;
      }

      // Check duplicate pendaftaran
      const regNo = `BPN-${prog.id_program}-${new Date().getFullYear()}-${1000 + i}`;
      const existReg = await db
        .select()
        .from(tbPendaftaran)
        .where(
          and(
            eq(tbPendaftaran.id_pendaftar, pendaftarId),
            eq(tbPendaftaran.id_program, prog.id_program)
          )
        )
        .limit(1);

      if (existReg.length === 0) {
        // Initial statuses
        let initStatus = 'Terkirim';
        if (i % 3 === 1) {
          initStatus = 'Diverifikasi Sekolah';
        } else if (i % 3 === 2) {
          initStatus = 'Lolos Verifikasi';
        }

        const newReg = await db.insert(tbPendaftaran).values({
          nomor_pendaftaran: regNo,
          id_pendaftar: pendaftarId,
          id_program: prog.id_program,
          id_sekolah: schId,
          status_saat_ini: initStatus,
          catatan_terbaru: 'Data pendaftaran simulasi hasil seeder back office',
          adalah_data_simulasi: 'Ya',
        }).returning();

        const id_pendaftaran = newReg[0].id_pendaftaran;

        // Insert documents
        const docs = [
          { jenis_dokumen: 'Kartu Keluarga', nama_berkas: 'kk_legalisir.pdf', tautan_berkas: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
          { jenis_dokumen: 'Rapor Terakhir', nama_berkas: 'rapor_semester_5.pdf', tautan_berkas: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
          { jenis_dokumen: 'Surat Keterangan Tidak Mampu (SKTM)', nama_berkas: 'sktm_kelurahan.pdf', tautan_berkas: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
        ];

        if (prog.kategori === 'Beasiswa Hafidz') {
          docs.push({ jenis_dokumen: 'Sertifikat Hafalan Quran', nama_berkas: 'syahadah_tahfidz_5_juz.pdf', tautan_berkas: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' });
        }

        for (const doc of docs) {
          await db.insert(tbDokumenPendaftaran).values({
            id_pendaftaran,
            jenis_dokumen: doc.jenis_dokumen,
            nama_berkas: doc.nama_berkas,
            tautan_berkas: doc.tautan_berkas,
            status_verifikasi: 'Belum Diperiksa',
          });
        }

        // Insert history log
        await db.insert(tbRiwayatStatusPendaftaran).values({
          id_pendaftaran,
          status_sebelumnya: null,
          status_baru: initStatus,
          diubah_oleh_tipe: 'Sistem',
          diubah_oleh_id: 1,
          catatan: 'Pendaftaran pertama kali dibuat via Seeder',
        });

        if (schId) {
          await updateKuotaSekolah(prog.id_program, schId);
        }

        seededCount++;
      }
    }

    return res.json({ success: true, seededCount });
  } catch (error) {
    console.error('Error seeding test applicants:', error);
    return res.status(500).json({ error: 'Gagal menjalankan seed data pendaftar' });
  }
});

// --- LAPORAN & REKAPITULASI ENDPOINTS ---
app.get('/api/backoffice/laporan', requireBackOfficeUser, async (req: any, res) => {
  try {
    const isMitra = req.user.peran_sesi === 'Admin Mitra Sekolah';
    const filterSekolahId = req.user.id_sekolah;

    // 1. Fetch Registrations (Data Produksi Saja, NO SIMULASI!)
    let registrations;
    if (isMitra && filterSekolahId) {
      registrations = await db
        .select({
          id_pendaftaran: tbPendaftaran.id_pendaftaran,
          nomor_pendaftaran: tbPendaftaran.nomor_pendaftaran,
          status_saat_ini: tbPendaftaran.status_saat_ini,
          tanggal_daftar: tbPendaftaran.tanggal_daftar,
          id_program: tbPendaftaran.id_program,
          nama_program: tbProgramBeasiswa.nama_program,
          kategori_program: tbProgramBeasiswa.kategori,
          id_sekolah: tbPendaftaran.id_sekolah,
          nama_sekolah: tbSekolahMitra.nama_sekolah,
          id_pendaftar: tbPendaftaran.id_pendaftar,
          nama_pendaftar: tbPendaftar.nama_lengkap,
        })
        .from(tbPendaftaran)
        .innerJoin(tbPendaftar, eq(tbPendaftaran.id_pendaftar, tbPendaftar.id_pendaftar))
        .innerJoin(tbProgramBeasiswa, eq(tbPendaftaran.id_program, tbProgramBeasiswa.id_program))
        .leftJoin(tbSekolahMitra, eq(tbPendaftaran.id_sekolah, tbSekolahMitra.id_sekolah))
        .where(
          and(
            eq(tbPendaftaran.adalah_data_simulasi, 'Tidak'),
            eq(tbPendaftaran.id_sekolah, filterSekolahId)
          )
        )
        .orderBy(sql`${tbPendaftaran.tanggal_daftar} desc`);
    } else {
      registrations = await db
        .select({
          id_pendaftaran: tbPendaftaran.id_pendaftaran,
          nomor_pendaftaran: tbPendaftaran.nomor_pendaftaran,
          status_saat_ini: tbPendaftaran.status_saat_ini,
          tanggal_daftar: tbPendaftaran.tanggal_daftar,
          id_program: tbPendaftaran.id_program,
          nama_program: tbProgramBeasiswa.nama_program,
          kategori_program: tbProgramBeasiswa.kategori,
          id_sekolah: tbPendaftaran.id_sekolah,
          nama_sekolah: tbSekolahMitra.nama_sekolah,
          id_pendaftar: tbPendaftaran.id_pendaftar,
          nama_pendaftar: tbPendaftar.nama_lengkap,
        })
        .from(tbPendaftaran)
        .innerJoin(tbPendaftar, eq(tbPendaftaran.id_pendaftar, tbPendaftar.id_pendaftar))
        .innerJoin(tbProgramBeasiswa, eq(tbPendaftaran.id_program, tbProgramBeasiswa.id_program))
        .leftJoin(tbSekolahMitra, eq(tbPendaftaran.id_sekolah, tbSekolahMitra.id_sekolah))
        .where(eq(tbPendaftaran.adalah_data_simulasi, 'Tidak'))
        .orderBy(sql`${tbPendaftaran.tanggal_daftar} desc`);
    }

    // 2. Fetch Quotas
    let quotas;
    if (isMitra && filterSekolahId) {
      quotas = await db
        .select({
          id_kuota: tbKuotaSekolah.id_kuota,
          id_program: tbKuotaSekolah.id_program,
          nama_program: tbProgramBeasiswa.nama_program,
          id_sekolah: tbKuotaSekolah.id_sekolah,
          nama_sekolah: tbSekolahMitra.nama_sekolah,
          jumlah_kuota: tbKuotaSekolah.jumlah_kuota,
          kuota_terpakai: tbKuotaSekolah.kuota_terpakai,
        })
        .from(tbKuotaSekolah)
        .innerJoin(tbProgramBeasiswa, eq(tbKuotaSekolah.id_program, tbProgramBeasiswa.id_program))
        .innerJoin(tbSekolahMitra, eq(tbKuotaSekolah.id_sekolah, tbSekolahMitra.id_sekolah))
        .where(eq(tbKuotaSekolah.id_sekolah, filterSekolahId))
        .orderBy(tbSekolahMitra.nama_sekolah);
    } else {
      quotas = await db
        .select({
          id_kuota: tbKuotaSekolah.id_kuota,
          id_program: tbKuotaSekolah.id_program,
          nama_program: tbProgramBeasiswa.nama_program,
          id_sekolah: tbKuotaSekolah.id_sekolah,
          nama_sekolah: tbSekolahMitra.nama_sekolah,
          jumlah_kuota: tbKuotaSekolah.jumlah_kuota,
          kuota_terpakai: tbKuotaSekolah.kuota_terpakai,
        })
        .from(tbKuotaSekolah)
        .innerJoin(tbProgramBeasiswa, eq(tbKuotaSekolah.id_program, tbProgramBeasiswa.id_program))
        .innerJoin(tbSekolahMitra, eq(tbKuotaSekolah.id_sekolah, tbSekolahMitra.id_sekolah))
        .orderBy(tbSekolahMitra.nama_sekolah);
    }

    return res.json({
      success: true,
      registrations,
      quotas,
    });
  } catch (error) {
    console.error('Error generating laporan:', error);
    return res.status(500).json({ error: 'Gagal menghasilkan data laporan rekapitulasi' });
  }
});

// --- LOG AKTIVITAS ENDPOINT ---
app.get('/api/backoffice/logs', requireBackOfficeUser, async (req: any, res) => {
  try {
    const isMitra = req.user.peran_sesi === 'Admin Mitra Sekolah';
    const idPelaku = req.user.id;

    let logs;
    if (isMitra) {
      logs = await db
        .select({
          id_log: tbLogAktivitas.id_log,
          tipe_pelaku: tbLogAktivitas.tipe_pelaku,
          id_pelaku: tbLogAktivitas.id_pelaku,
          jenis_aktivitas: tbLogAktivitas.jenis_aktivitas,
          entitas_terkait: tbLogAktivitas.entitas_terkait,
          id_entitas_terkait: tbLogAktivitas.id_entitas_terkait,
          detail_perubahan: tbLogAktivitas.detail_perubahan,
          tanggal_waktu: tbLogAktivitas.tanggal_waktu,
        })
        .from(tbLogAktivitas)
        .where(
          and(
            eq(tbLogAktivitas.tipe_pelaku, 'Admin Mitra Sekolah'),
            eq(tbLogAktivitas.id_pelaku, idPelaku)
          )
        );
    } else {
      logs = await db
        .select({
          id_log: tbLogAktivitas.id_log,
          tipe_pelaku: tbLogAktivitas.tipe_pelaku,
          id_pelaku: tbLogAktivitas.id_pelaku,
          jenis_aktivitas: tbLogAktivitas.jenis_aktivitas,
          entitas_terkait: tbLogAktivitas.entitas_terkait,
          id_entitas_terkait: tbLogAktivitas.id_entitas_terkait,
          detail_perubahan: tbLogAktivitas.detail_perubahan,
          tanggal_waktu: tbLogAktivitas.tanggal_waktu,
        })
        .from(tbLogAktivitas);
    }

    // Fetch mappings for displaying user names
    const adminPusatRecords = await db
      .select({ id: tbAdminPusat.id_admin_pusat, nama: tbAdminPusat.nama_lengkap })
      .from(tbAdminPusat);

    const adminMitraRecords = await db
      .select({ id: tbAdminMitraSekolah.id_admin_mitra, nama: tbAdminMitraSekolah.nama_lengkap, id_sekolah: tbAdminMitraSekolah.id_sekolah })
      .from(tbAdminMitraSekolah);

    const sekolahRecords = await db
      .select({ id: tbSekolahMitra.id_sekolah, nama: tbSekolahMitra.nama_sekolah })
      .from(tbSekolahMitra);

    const mapPusat: Record<number, string> = {};
    adminPusatRecords.forEach(a => {
      mapPusat[a.id] = a.nama;
    });

    const mapMitra: Record<number, { nama: string; sekolah: string }> = {};
    const mapSekolah: Record<number, string> = {};
    sekolahRecords.forEach(s => {
      mapSekolah[s.id] = s.nama;
    });

    adminMitraRecords.forEach(m => {
      mapMitra[m.id] = {
        nama: m.nama,
        sekolah: mapSekolah[m.id_sekolah] || `Sekolah ID #${m.id_sekolah}`
      };
    });

    const formattedLogs = logs.map(l => {
      let nama_pelaku = 'Sistem';
      let sekolah_pelaku = '';

      if (l.tipe_pelaku === 'Admin Pusat' && l.id_pelaku) {
        nama_pelaku = mapPusat[l.id_pelaku] || `Admin Pusat #${l.id_pelaku}`;
      } else if (l.tipe_pelaku === 'Admin Mitra Sekolah' && l.id_pelaku) {
        const info = mapMitra[l.id_pelaku];
        if (info) {
          nama_pelaku = info.nama;
          sekolah_pelaku = info.sekolah;
        } else {
          nama_pelaku = `Admin Mitra #${l.id_pelaku}`;
        }
      }

      return {
        ...l,
        nama_pelaku,
        sekolah_pelaku
      };
    });

    // Sort descending by date in memory
    const sortedLogs = formattedLogs.sort((a, b) => {
      return new Date(b.tanggal_waktu).getTime() - new Date(a.tanggal_waktu).getTime();
    });

    return res.json({
      success: true,
      logs: sortedLogs
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    return res.status(500).json({ error: 'Gagal memuat log aktivitas' });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error('Error launching server:', err);
});
