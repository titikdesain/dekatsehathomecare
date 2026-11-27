# RENCANA IMPLEMENTASI: REBRANDING "DEKAT SEHAT HOME CARE" & ADAPTASI CLOUD VERCEL + NEON.TECH
================================================================================
STATUS: SELESAI DITERAPKAN & TERVERIFIKASI (PRODUCTION-READY)
TANGGAL: 2026-11-27
PERAN: Senior System Architect & Lead Cloud Engineer (ZettBOT)
TARGET: Rebranding Nama Aplikasi, Astro Vercel Serverless Adapter, Neon Serverless Postgres Engine
================================================================================

1. LATAR BELAKANG & TUJUAN
--------------------------------------------------------------------------------
Pengguna meminta dua hal esensial:
1. Mengubah nama identitas aplikasi menjadi "Dekat Sehat Home Care" secara menyeluruh (Frontend, Database, Metadata, Admin Portal, dan PRD).
2. Mengadaptasi arsitektur sistem dari hosting lokal mandiri (@astrojs/node) ke arsitektur Cloud Modern Tier-1:
   - Git Repository & Version Control: GitHub
   - Hosting & Serverless Edge Platform: Vercel (Domain gratis *.vercel.app + SSL resmi)
   - Cloud Serverless PostgreSQL Database: Neon.tech (Kapasitas gratis 0.5 GB, persistent storage bebas risiko serverless restart)

--------------------------------------------------------------------------------
2. ANALISIS TEKNIS & SOLUSI ARSITEKTUR HYBRID DUAL-ENGINE
--------------------------------------------------------------------------------
Masalah Utama Serverless:
Di Vercel, filesystem bersifat read-only dan ephemeral (file db.json lokal akan ter-reset saat serverless function cold-restart). Oleh karena itu, penyimpanan harus dialihkan ke Neon.tech PostgreSQL.

Solusi Terbaik ZettBOT (Smart Hybrid Fallback):
Agar aplikasi fleksibel, kita buat lapisan database "Dual-Engine":
1. Mode Cloud (Jika ada env DATABASE_URL dari Neon.tech):
   - Sistem otomatis menggunakan driver '@neondatabase/serverless' via HTTP/WebSocket.
   - Auto-Migration & Auto-Seed: Saat pertama kali dijalankan dengan Neon baru, sistem otomatis membuat tabel (bookings, services, staff, settings) dan menyalin data default/layanan/nakes ke Neon tanpa pengguna perlu mengetik perintah SQL manual!
2. Mode Lokal Offline (Jika DATABASE_URL belum diisi):
   - Sistem secara cerdas tetap membaca/menulis ke 'src/data/db.json' lokal.
   - Hasilnya: Kode tetap bisa dites di komputer lokal tanpa internet, dan langsung aktif ke Neon saat dideploy ke Vercel.

--------------------------------------------------------------------------------
3. DAFTAR PERUBAHAN BERKAS
--------------------------------------------------------------------------------
1. `src/data/db.json` & `package.json`:
   - Mengubah nama siteName menjadi "Dekat Sehat Home Care".
   - Memperbarui tagline, hero headline, dan identitas brand.
2. `package.json`:
   - Menambahkan dependensi: `@astrojs/vercel` (Adapter Astro untuk Vercel Serverless) dan `@neondatabase/serverless` (Driver Postgres resmi Neon).
3. `astro.config.mjs`:
   - Mengganti adapter `@astrojs/node` menjadi `@astrojs/vercel/serverless`.
4. `src/lib/neon.ts` (File Baru):
   - Modul koneksi Neon PostgreSQL menggunakan `@neondatabase/serverless`.
   - Fungsi inisialisasi skema tabel otomatis (`initNeonSchema`).
   - Fungsi auto-seeder awal dari data lokal ke Neon.
5. `src/lib/db.ts`:
   - Mengintegrasikan deteksi pintar: jika `process.env.DATABASE_URL` terdeteksi, delegasikan operasi CRUD (bookings, services, staff, settings) ke Neon Postgres.
   - Jika tidak ada, gunakan in-memory cache & `db.json` lokal.
6. `.gitignore` (File Baru):
   - Melindungi repository GitHub dari file sensitif (.env, node_modules, dist, .vercel).
7. `.env.example` (File Baru):
   - Template variabel lingkungan yang siap di-copy ke Vercel (DATABASE_URL, ADMIN_PIN).
8. `prd.md`:
   - Sinkronisasi master context ke versi v1.8.0 dengan nama baru "Dekat Sehat Home Care" dan arsitektur Vercel + Neon.tech.

--------------------------------------------------------------------------------
4. JAMINAN KEAMANAN & INTEGRITAS SISTEM
--------------------------------------------------------------------------------
- 100% Fitur Inti Tetap Utuh: Booking flow cepat, WhatsApp text generator, penomoran sekuensial HC-YYYYMM-XXX, pelacakan mandiri, rekam medis TTV, cetak kuitansi, token session auth, dan Google Maps akurat.
- Zero Downtime: Kode lokal tetap 100% berjalan normal saat dijalankan via `npm run dev`.
- Kompilasi build Astro diuji lolos 0 error sebelum siap di-push ke GitHub.

--------------------------------------------------------------------------------
5. LOG PERBAIKAN STABILITAS & FITUR UPLOAD (v1.8.2)
--------------------------------------------------------------------------------
1. Perbaikan Upload Logo & Foto:
   - Akar masalah: Di Vercel Serverless, filesystem bersifat read-only sehingga penulisan ke /public/uploads gagal (EROFS). Selain itu, perubahan belum tersimpan jika tombol simpan di bawah belum diklik.
   - Solusi: Menggunakan FileReader API berbasis browser untuk mengonversi gambar ke Base64 Data URL secara instan, melakukan optimasi/kompresi kanvas, dan auto-save seketika via PATCH /api/settings.
   - Fallback tangguh: /api/upload kini aman dari crash pada lingkungan serverless.
2. Token Autentikasi Stateless HMAC-SHA256:
   - Sesi admin menggunakan cryptographic signed token mandiri sehingga tidak terputus saat request berpindah antar instans lambda Vercel.
3. Kebijakan PIN Tunggal:
   - PIN aktif tunggal: 748596, dapat diperbarui kapan saja melalui Dashboard Admin.
4. Kompatibilitas Node.js 26 Vercel:
   - Script patch runtime otomatis (scripts/patch-vercel.js) memastikan build di Vercel selalu sukses.
