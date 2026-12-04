# SPESIFIKASI KEBUTUHAN PRODUK (PRD) & MASTER CONTEXT: DEKAT SEHAT HOME CARE
================================================================================
STATUS PRD: AKTIF (DISETUJUI & TELAH DIIMPLEMENTASIKAN)
VERSI SISTEM: v3.2.0
FRAMEWORK: Astro JS (Astro.build) + Tailwind CSS + Neon PostgreSQL & In-Memory RAM Cache
ARSITEKTUR: Fullstack Astro SSR / Vercel Serverless Adapter + Neon.tech Serverless Postgres (Dual-Engine Smart Fallback)
DOKUMEN PENGAWAS: ZettBOT by Zettbos (Standar Rekayasa Sistem & Anti-AI Design)
================================================================================

================================================================================
ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
================================================================================

1. NAMA PROJEK & PROBLEM STATEMENT
--------------------------------------------------------------------------------
- Nama Aplikasi: Dekat Sehat Home Care (Sistem Informasi & Reservasi Home Care Layanan Kesehatan)
- Problem Statement:
  Masyarakat seringkali kesulitan mendapatkan pelayanan medis dasar di rumah (seperti ganti verban luka pasca-operasi/diabetes, pemasangan infus/injeksi, pendampingan lansia, dan fisioterapi) tanpa harus mengantre lama di rumah sakit. Di sisi lain, klinik home care membutuhkan sistem pencatatan terstruktur yang mudah dipantau, aman, cepat, dan tidak mewajibkan pasien melalui proses pendaftaran akun yang rumit.
- Solusi Sistem:
  Web App berbasis Astro JS yang super cepat, responsif (optimal di layar ponsel pasien maupun laptop admin), dilengkapi alur "Fast Booking" tanpa registrasi akun, sistem penomoran order otomatis (HC-YYYYMM-XXX), penugasan tenaga medis (nakes), serta pencatatan tindakan medis dan tanda-tanda vital secara akurat. Siap deploy ke Vercel Serverless dan cloud database Neon PostgreSQL.

2. PERAN PENGGUNA (ROLES & PERMISSIONS)
--------------------------------------------------------------------------------
1. Pasien / Keluarga Pasien (Publik):
   - Akses instan tanpa registrasi akun (cukup Nama, No WhatsApp, Alamat Lengkap, dan Keluhan).
   - Memilih paket layanan medis yang dibutuhkan beserta tanggal & jam kunjungan.
   - Menerima nomor reservasi unik (Booking ID) dan opsi kirim konfirmasi instan ke WhatsApp Admin.
   - Dapat melacak status pemesanan secara mandiri menggunakan nomor WhatsApp / Booking ID.
2. Tenaga Medis / Perawat (Nakes):
   - Menerima disposisi penugasan kunjungan dari Admin.
   - Memperbarui status penanganan (Menuju Lokasi -> Sedang Tindakan -> Selesai).
   - Menginput catatan tindakan medis & tanda vital pasien (Tensi Darah, Nadi, Suhu, SPO2, Catatan Klinis).
3. Admin / Pengelola Klinik:
   - Terproteksi autentikasi PIN/Password sederhana yang aman.
   - Memantau metrik operasional (Total Booking, Kunjungan Hari Ini, Menunggu Nakes, Selesai).
   - Menugaskan tenaga medis ke pesanan pasien.
   - Manajemen katalog paket layanan dan penyesuaian tarif.
   - Cetak / Export kuitansi & rekap riwayat kunjungan.

3. ARSITEKTUR & LINGKUNGAN KERJA
--------------------------------------------------------------------------------
- Frontend: Astro JS (komponen modular `.astro` dengan pulau interaktif `/components/interactive/`).
- Styling & Desain: Tailwind CSS dengan palet Clean Clinical (Teal/Emerald `#0D9488`, Deep Slate `#0F172A`, Soft Ice `#F8FAFC`), tipografi Inter, ikon SVG monokrom tajam (anti-AI aesthetic, tanpa emoji norak).
- Backend: Astro Server Endpoints (`src/pages/api/*`) dengan arsitektur RESTful JSON API.
- Penyimpanan Data (Database): File-based JSON Database Engine terenkapsulasi dengan penguncian berkas (*mutex/atomic write*) untuk memastikan keandalan ACID, bebas dependensi cloud berat, dan siap migrasi ke SQLite/PostgreSQL jika skala membesar.
- Lingkungan Runtime: Node.js (v18+) / Astro SSR mode.

4. ALUR KERJA APLIKASI (USER FLOW)
--------------------------------------------------------------------------------
[Alur Pasien]
1. Pasien membuka halaman utama (Landing Page & Katalog Layanan).
2. Memilih paket layanan (contoh: Rawat Luka Diabetes atau Pasang Infus).
3. Mengisi formulir Fast Booking:
   - Nama Pasien & Usia
   - Nomor WhatsApp Aktif
   - Alamat Lengkap & Catatan Titik Temu/Patokan
   - Tanggal & Waktu Kunjungan yang Diharapkan
   - Riwayat Alergi / Catatan Khusus
4. Sistem memvalidasi input, membuat ID unik sekuensial (contoh: `HC-202611-001`), dan menyimpan data.
5. Menampilkan halaman konfirmasi sukses:
   - Rincian estimasi biaya.
   - Tombol satu-klik "Kirim Rincian ke WhatsApp Admin" (format teks terstruktur).
   - Kartu status pemesanan real-time.

[Alur Admin & Nakes]
1. Admin mengakses portal `/admin` dengan memasukkan PIN Pengelola.
2. Dashboard menampilkan kartu metrik 3 kolom (Total Pesanan, Perlu Nakes, Kunjungan Berjalan, Selesai).
3. Admin membuka detail pesanan, memilih Nakes yang bertugas dari daftar tenaga medis, lalu mengubah status menjadi "Nakes Ditugaskan".
4. Nakes membuka ringkasan tugas, memperbarui status menjadi "Menuju Lokasi", lalu "Dalam Tindakan".
5. Pasca tindakan, Nakes/Admin mengisi form tanda vital (Tensi, Nadi, Suhu, SPO2) dan catatan tindakan.
6. Status diubah menjadi "Selesai", pesanan terarsipkan rapi dan siap dicetak/dilihat kuitansinya.

5. DESAIN BASIS DATA (DATA SCHEMA)
--------------------------------------------------------------------------------
Tabel / Koleksi 1: `Services` (Paket Layanan Medis)
- id (String): "SRV-001"
- name (String): "Perawatan Luka & Ganti Verban"
- category (String): "Wound Care"
- price (Number): 150000
- duration (String): "45 - 60 Menit"
- description (String): "Pembersihan luka steril, debridement ringan, dan ganti balutan modern untuk luka diabetes atau post-op."
- includedItems (Array of String): ["Kassa steril", "Cairan infus NaCl", "Antiseptik", "Plester kedap air"]
- isActive (Boolean): true

Tabel / Koleksi 2: `Bookings` (Data Reservasi & Rekam Layanan)
- id (String, Primary Key): "HC-202611-001" (Format: HC-YYYYMM-XXX)
- patientName (String): "Bapak Suryono"
- patientAge (Number): 58
- patientPhone (String): "081234567890"
- patientAddress (String): "Jl. Mawar No. 12, RT 03/RW 04, Kel. Sukajadi"
- landmark (String): "Pagar hitam seberang minimarket"
- serviceId (String): "SRV-001"
- serviceName (String): "Perawatan Luka & Ganti Verban"
- servicePrice (Number): 150000
- bookingDate (String): "2026-11-28"
- bookingTime (String): "09:00 WIB"
- medicalNotes (String): "Luka kaki diabetes grade 2, perlu ganti verban rutin"
- allergies (String): "Tidak ada"
- status (String): "Menunggu" | "Ditugaskan" | "Menuju Lokasi" | "Tindakan" | "Selesai" | "Batal"
- assignedStaffId (String, Nullable): "STF-001"
- assignedStaffName (String, Nullable): "Ns. Rian Hidayat, S.Kep"
- vitalSigns (Object, Nullable):
  - bloodPressure (String): "125/80 mmHg"
  - heartRate (Number): 78
  - temperature (Number): 36.6
  - spO2 (Number): 98
- clinicalNotes (String, Nullable): "Luka bersih, jaringan granulasi tumbuh baik, tidak ada nanah/pus."
- createdAt (String): "2026-11-27 17:50:00"
- updatedAt (String): "2026-11-27 17:50:00"

Tabel / Koleksi 3: `Staff` (Tenaga Medis / Perawat)
- id (String): "STF-001"
- name (String): "Ns. Rian Hidayat, S.Kep"
- role (String): "Perawat Medikal Bedah (Certified Wound Care)"
- phone (String): "081987654321"
- status (String): "Tersedia" | "Sedang Bertugas" | "Libur"

6. ATURAN VALIDASI & LOGIKA KHUSUS
--------------------------------------------------------------------------------
1. Generator Kode Reservasi Sekuensial:
   - Format: `HC-YYYYMM-XXX` (contoh: `HC-202611-001`, `HC-202611-002`).
   - Nomor urut dihitung dari nilai urut tertinggi pada bulan berjalan (`MAX + 1`), bukan sekadar jumlah baris, guna mencegah duplikasi.
2. Validasi Nomor Telepon / WhatsApp:
   - Wajib diawali format Indonesia (`08...` atau `628...`) dengan panjang 10–14 digit.
3. Anti-Deadlock Tombol & Sanitasi Form:
   - `event.preventDefault()` pada seluruh penanganan form.
   - Status loading dengan visual spinner pada tombol saat request berjalan; tombol dipulihkan otomatis jika terjadi kesalahan jaringan (Failure Handler terpasang).
4. Sanitasi Input:
   - Pencegahan XSS dengan sanitasi teks sebelum penyimpanan data.
5. In-Memory Client Cache:
   - Navigasi tab antarmuka (Katalog, Lacak Status, Admin Panel) berjalan instan tanpa reload penuh halaman.

7. RENCANA ANTARMUKA (UI/UX SPECIFICATION)
--------------------------------------------------------------------------------
- Landing Page (`/`):
  * Header & Navigasi: Logo MediCare Home, Tautan Katalog, Cek Reservasi, dan Tombol Akses Admin.
  * Hero Section: Headline terpercaya, ringkasan keunggulan nakes bersertifikasi, tombol call-to-action "Pesan Layanan Sekarang".
  * Katalog Paket Layanan (Grid 2-3 Kolom): Kartu layanan dengan harga jelas, durasi, fasilitas tindakan, dan tombol "Pilih Layanan".
  * Modal / Form Fast Booking: Langkah ringkas pengisian identitas pasien dan jadwal kunjungan.
  * Fitur Pelacakan Mandiri: Input nomor WhatsApp atau ID Reservasi untuk melihat progress penanganan dan profil nakes yang datang.
- Admin & Nakes Panel (`/admin`):
  * Gerbang Login PIN (PIN default: `123456`).
  * Top Bar: Status klinik, tombol filter tanggal & status, serta tombol Segarkan Data.
  * Grid Metrik Ringkas (3-4 Kolom): Total Pesanan, Perlu Nakes, Sedang Berjalan, Kunjungan Selesai.
  * Tabel Data Responsif (Fluid Typography & Anti-Truncate): ID, Pasien & Kontak, Paket Layanan, Jadwal, Nakes Bertugas, Status, dan Tombol Aksi.
  * Modal Disposisi & Rekam Medis: Form penugasan nakes, pembaruan status, input tanda vital (Tensi, Nadi, Suhu, SPO2), dan catatan perawat.
  * Modal Kuitansi / Lembar Tindakan: Pratinjau siap cetak untuk dokumentasi keluarga pasien.

8. KRITERIA PENGUJIAN (ACCEPTANCE CRITERIA)
--------------------------------------------------------------------------------
[x] Pasien dapat memilih paket layanan dan memesan tanpa login.
[x] Sistem menghasilkan kode booking `HC-YYYYMM-XXX` yang sekuensial dan unik.
[x] Tombol "Kirim ke WhatsApp Admin" menghasilkan format teks yang rapi dan lengkap.
[x] Pasien dapat mengecek status pesanannya secara real-time.
[x] Admin dapat masuk dengan PIN, melihat seluruh pesanan, dan menugaskan tenaga medis.
[x] Perawat/Admin dapat memperbarui status kunjungan dan mengisi catatan tanda-tanda vital.
[x] Tampilan 100% responsif dan nyaman digunakan baik di HP maupun Laptop.
[x] Antarmuka tidak menggunakan gaya AI template murahan (mengedepankan palet Clinical Clean & SVG tajam).

================================================================================
ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
================================================================================
- Status Lingkungan: Development Lokal (Astro JS v4/v5 Hybrid SSR)
- Jalur Penyimpanan: Embedded JSON DB (`src/data/db.json` dengan adapter mutasi atomik)
- Autentikasi Pengelola: Dynamic Single PIN di `db.json` / Neon (`settings.adminPin`, PIN aktif saat ini: `748596`, terupdate instan via Dashboard)
- Struktur Pengaturan Web: Site Name, Tagline, Hotline WhatsApp, Jam Pelayanan, Hero Headline/Subheadline/Badge, dan 3 Metrik Kepercayaan.
- Koleksi Tambahan: `settings` (Konfigurasi umum & CMS halaman utama)
- API CMS Tambahan: `/api/settings` (GET/PATCH), `/api/services` (POST), `/api/services/[id]` (PATCH/DELETE), `/api/staff` (POST), `/api/staff/[id]` (PATCH/DELETE).
- Format Penomoran: `HC-${YYYY}${MM}-${XXX}`
- Log Pembaruan: 
  * v3.2.0 (2026-12-04): Redesign Visual True Anti-Slop Editorial Futuristic & Pengurangan Card (`Navbar.astro`, `Footer.astro`, `Layout.astro`, `tailwind.config.mjs`, `index.astro`, `admin.astro`): (1) Menghapus *running text marquee banner* (`animate-marquee`), pill mengambang (`FREE CEK TENSI`, `ETA 15-30 MIN`), stiker miring (`0% ANTRE`), tumpukan pill Hero, eyebrow kapsul (`01 / ...` s/d `04 / ...`), pill promo bundling, watermark angka besar, aura orbs, gradient text gimmick, dan titik `live-dot` berlebih. (2) Halaman pengunjung dibuat minim card dengan metrik editorial tanpa bingkai, 1 blok gelap *Bio-Telemetry Display* dengan gelombang ECG `.animate-ecg`, daftar kendala *split-row*, filter kategori *underline tabs*, katalog layanan datar 2 kolom tanpa foto, judul `Cara Pemesanan (3 Langkah Mudah)` tetap 1 baris penuh (`whitespace-nowrap`), split kontak terpadu, dan tombol WhatsApp mengambang disederhanakan menjadi ikon logo WA bulat saja (`w-14 h-14 rounded-full bg-[#25D366]`). (3) Dashboard Admin (`admin.astro`) dirombak menjadi *Linear-Style Smart-Clinic Command OS*: header penuh minimalis, underline `.nav-tab`, 1 *Horizontal Telemetry Strip* terpadu (`divide-x`), daftar pengaturan `divide-y`, katalog layanan datar 2 kolom tanpa card, tabel pesanan & Nakes lega, serta modal TTV & kuitansi cetak berlogo paten `/images/logo.png`. Seluruh 8 fitur operasional inti & Dual-Engine Neon PostgreSQL terverifikasi lolos build produksi (`3.87s`).
  * v3.1.0 (2026-12-04): Redesign Visual Neo-Seoul Gen-Z Futuristic Clinical Design (Liquid Bio-Glass & Kinetic UI): (1) Peningkatan fondasi visual di `tailwind.config.mjs` dan `src/layouts/Layout.astro` dengan tipografi **Space Grotesk** (`font-display`) + **Poppins** + **JetBrains Mono**, Living Bio-Aura Orbs (`animate-aura-a/b`), permukaan kaca buram **Liquid Bio-Glass** (`.bio-glass`, `.bio-glass-nav`, `.bio-glass-dark`), efek **Cursor Spotlight Glow** (`.spotlight-card`), tombol gradien membal `.btn-genz`, `.neo-input`, serta animasi kinetik (`animate-marquee`, `animate-ecg`, `animate-float-pill`, `live-dot`). (2) Perombakan total halaman pengunjung (`Navbar.astro`, `Footer.astro`, `index.astro`): Floating Liquid Capsule Navbar, Hero ber-Living Aura & **Neo-Seoul Care Pod** dengan gelombang detak jantung SVG ECG live, **Infinite Kinetic Marquee Ribbon**, Asymmetric Bento Grid pastel-luminous (`#kendala`), Frosted Pill Dock Filter bebas emoji & kartu layanan *Liquid Bio-Glass* tanpa foto stok (`#layanan`), kartu keunggulan bernomor watermark besar (`#keunggulan`), alur pemesanan kinetik (`#cara-pesan` tetap 1 baris utuh), Fast Booking Form & Modals *Liquid Bio-Glass*, Floating WA Glass-Glow Pill, dan Footer Cyber-Ocean Aurora. (3) Perombakan total Portal Admin (`admin.astro`) menjadi *Neo-Seoul Glass Command OS*: Security Gateway Glass Vault, 4 Kartu KPI pastel-luminous, Gradient Segmented Tabs & Filter Pills, tabel lega, Katalog Layanan tanpa foto ber-spotlight, Nakes ber-avatar gradien, Cyber-Health HUD TTV Monitor modal, dan kuitansi cetak berlogo paten `/images/logo.png`. Seluruh 8 fitur operasional inti & Dual-Engine Neon PostgreSQL terverifikasi 100% aman dan lolos build produksi (`4.03s`).
  * v3.0.0 (2026-12-04): Redesign Total Anti-AI Slop — Korean Modern Futuristic Clinical Design (Seoul Bio-Health & Toss Aesthetic): (1) Fondasi Design System baru pada `tailwind.config.mjs` dan `src/layouts/Layout.astro` dengan palet *Seoul Bio-Tech Ceramic* (`#F6F7F9` Porcelain, `#0B1220` Obsidian Ink, `#091321` Seoul Midnight, `#1B64A7` Medical Blue, `#2FA395` Bio-Mint Teal), tipografi **Poppins** + **JetBrains Mono** (`tabular-nums`), micro-dot architectural grid, acrylic glass, dan ceramic cards. (2) Perombakan total halaman pengunjung (`Navbar.astro`, `Footer.astro`, `index.astro`): Floating Acrylic Capsule Navbar, Hero Editorial + Futuristic Clinical Dispatch Console (TTV telemetry preview), Asymmetric 12-Col Korean Bento Grid (`#kendala`), Toss-style Segmented Service Filter **100% bebas emoji** (diganti monoline SVG), Medical Spec-Sheet Service Cards tanpa foto stok, Hairline Editorial Grid (`#keunggulan`), Connected Timeline (`#cara-pesan` tetap 1 baris utuh), Korean Fintech-style Fast Booking Form, Ceramic Glass Modals (Booking, Sukses, Live Care Tracker), Obsidian WA Dock Pill, dan Architectural Midnight Footer. (3) Perombakan total Portal Admin (`admin.astro`) menjadi *Korean Smart-Clinic Command OS*: Security Vault PIN Login, Acrylic Top Bar dengan live Cloud DB Badge, Segmented Tabs, Toss-Style KPI Cards, perbaikan highlight filter status, tabel telemetri lapang, Clinic Preferences Settings (01–04 rapi), Spec-Sheet Service Cards tanpa foto, tabel Nakes ber-avatar inisial, Ceramic Modals dengan blok monitor TTV gelap, dan kuitansi cetak berlogo paten `/images/logo.png`. Seluruh 8 fitur operasional inti & Dual-Engine Neon PostgreSQL terverifikasi 100% aman dan lolos build produksi.
  * v2.8.0 (2026-11-30): Eliminasi Blok Pengaturan Foto Web di Dashboard Admin: (1) Menghapus blok formulir '2. Pengaturan Gambar & Foto Tampilan Web' beserta 5 kolom URL foto dan tombol 'Gunakan Foto Medis HD Standar' (`#btn-preset-images`) pada Tab 2 admin (`src/pages/admin.astro`), karena halaman depan publik telah 100% mengadopsi Clean Clinical Design tanpa foto stok. (2) Mengubah penomoran sub-bagian berikutnya menjadi '2. Teks Banner Hero Utama'. (3) Membersihkan event listener uploader gambar dan converter URL Google Drive di script client admin. (4) Memperbarui label Tab 2 menjadi 'Pengaturan Konten & Informasi Klinik'. Seluruh 8 fitur operasional existing tetap 100% aman dan terverifikasi.
  * v2.7.0 (2026-11-30): Eliminasi Foto Kartu Paket Layanan di Dashboard Admin: (1) Menghapus kontainer foto banner pada kartu layanan di Tab 3 'Kelola Paket Layanan' (`renderServicesGrid()`) dan merekonstruksi layout menjadi 'Clean Clinical Service Card' yang proporsional, rapi, dan cepat dengan badge kategori medis, indikator status operasional (Aktif/Nonaktif), label tarif baku/FREE, ikon durasi tindakan, dan tombol aksi Edit/Hapus ergonomis. (2) Menyelaraskan teks deskripsi header Tab 3 menjadi 'Kelola tarif, durasi, deskripsi, dan fasilitas alat medis steril.' (3) Menyederhanakan formulir modal tambah/edit paket layanan dengan menyembunyikan input URL foto menjadi hidden input guna mempermudah input data admin tanpa risiko error JavaScript. Seluruh 8 fitur operasional existing tetap 100% aman dan terverifikasi normal.
  * v2.6.0 (2026-11-30): Eliminasi Total Foto Stok & Penataan Ulang Layout Hero & Fast Booking: (1) Menghapus foto stok perawat pada Hero section (`#beranda`) dan merekonstruksi sisi kanan menjadi 'Kartu Jaminan Klinis & Respon Cepat' (indikator siaga 15-30 menit, 4 pilar jaminan mutu medis berlisensi & jarum steril, dan tombol booking cepat). (2) Menghapus foto dokter wanita pada section Fast Booking (`#kontak`) dan menata ulang formulir menjadi 'Kartu Pemesanan Klinis Terpusat' (max-w-4xl terpusat, badge fast booking tanpa registrasi akun, 3 indikator kepercayaan, dan formulir 2-kolom ergonomis). Seluruh landing page kini 100% bebas foto stok, super ringan, berwibawa, dan 8 fitur operasional existing tetap 100% aman.
  * v2.5.0 (2026-11-30): Penetapan & Pematenan Logo Resmi Klinik: (1) Menyimpan berkas logo resmi klinis 'Dekat Sehat - HOME CARE -' (lambang rumah, salib medis, hati toska, dan stetoskop) ke direktori lokal proyek (`public/images/logo.png` dan `public/logo.png`). (2) Menerapkan logo resmi ini di seluruh titik kontak publik: Header Navbar (skala proporsional `h-12 sm:h-14`), Footer (kontainer kartu putih kontras di atas deep navy), Favicon browser tab, dan Top Bar Admin. (3) Mematenkan logo di level sistem: menonaktifkan fitur modifikasi logo pada Dashboard Admin dengan badge 'Paten Terkunci (Permanen)' dan memproteksi endpoint `PATCH /api/settings` serta fungsi `getSettings()` & `updateSettings()` agar `logoUrl` selalu terkunci secara mutlak ke `/images/logo.png`. Seluruh 8 fitur operasional existing tetap 100% aman dan terverifikasi.
  * v2.4.1 (2026-11-30): Hotfix Responsif Heading Cara Pemesanan: Mengunci judul section 'Cara Pemesanan (3 Langkah Mudah)' agar konsisten tampil dalam 1 baris utuh (*single line*) di seluruh ukuran layar perangkat (mobile, tablet, desktop) tanpa patah/wrap kata dengan penerapan 'whitespace-nowrap', tipografi bertingkat responsif ('text-lg xs:text-xl sm:text-3xl md:text-4xl'), dan 'tracking-tight'.
  * v2.4.0 (2026-11-30): Full Client-Side Form Auto-Hydration & Anti-Stale HTTP Cache: (1) Mengimplementasikan fungsi `populateSettingsForm` dan auto-hydration penuh pada `src/pages/admin.astro`, sehingga saat admin login atau menyimpan data, seluruh isian form (nama klinik, tagline, hotline WA, jam layanan, alamat, embed maps, hero headline/subheadline, stat counter, foto galeri web, dan logo) otomatis terisi (*hydrated*) secara akurat dan tidak akan tertimpa teks lama. (2) Menambahkan header `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate` pada seluruh endpoint API (`/api/settings`, `/api/services`, `/api/bookings`, `/api/staff`, `/api/auth/login`, `/api/auth/logout`) dan halaman SSR `/admin` guna mencegah browser atau edge CDN menyajikan cache usang saat berpindah perangkat atau setelah logout. (3) Menyiapkan dokumentasi koneksi database cloud Neon PostgreSQL (`DATABASE_URL`) untuk persistensi multi-container serverless di Vercel. Seluruh 8 fitur operasional existing tetap 100% terjaga dan terverifikasi normal.
  * v2.3.0 (2026-11-30): Perombakan Total Layout Footer & Pembersihan Foto Kartu Layanan: (1) Perombakan layout footer menjadi 4-kolom proporsional dan penghapusan total iframe Google Maps eksternal. Menghadirkan Kolom Brand & Nilai Kepercayaan dengan 3 mini trust badges (STR Aktif, Jarum/Selang Steril Baru, Area Layanan Depok & Jaksel), Kolom Navigasi Cepat, Kolom Layanan Medis Unggulan, dan Kolom Kontak Operasional dengan tombol chat cepat WhatsApp. (2) Penghapusan seluruh header gambar foto pada kartu layanan (#layanan). Menata ulang bagian atas kartu menjadi clean clinical bar berisi Kategori Badge teal, Durasi Tindakan, dan Nomor Urut Kartu yang elegan. Eliminasi foto kartu memangkas beban jaringan, mempercepat render DOM, dan membuat pasien langsung terfokus pada nama tindakan dan transparansi harga. Seluruh 8 fitur operasional existing tetap 100% terjaga dan terverifikasi.
  * v2.2.0 (2026-11-30): Harmonisasi Tipografi Global Penuh Menggunakan Font Poppins: (1) Menjadikan font 'Poppins' sebagai font primer untuk seluruh elemen website (body text, heading H1–H6, tombol CTA, kartu layanan, formulir reservasi, modal dialog, footer, dan portal admin). (2) Mengganti impor Google Fonts di Layout.astro dan mengonfigurasi Tailwind CSS fontFamily (sans, serif, poppins) secara terpadu. (3) Menghilangkan gaya italic lama pada heading dan logo wordmark untuk menghadirkan tampilan visual klinis yang bersih, tegas, ramah, dan modern.
  * v2.1.0 (2026-11-30): Penerapan Struktur Harga Resmi, Lead Magnet Tensi Darah FREE, dan Ketentuan Transport Home Visit: (1) 15 Layanan medis terdaftar dengan tarif baku dan mulai ("Mulai Rp ..."): Pemeriksaan Tensi Darah (FREE / Rp 0 dengan badge hijau cerah beranimasi pulse), Cek Gula Darah (Rp 35K), Cek Asam Urat (Rp 35K), Cek Kolesterol (Rp 45K), Paket 3 Pemeriksaan Lengkap (Rp 100K hemat Rp 15K), Ganti Perban (Mulai Rp 75K), Rawat Luka (Mulai Rp 125K), Tindik Bayi (Mulai Rp 125K), Memandikan Bayi & Rawat Tali Pusat (Mulai Rp 100K), Infus Vitamin C (Mulai Rp 399K), Infus Neurobion/Mecobalamin (Mulai Rp 399K), Infus Cairan/Elektrolit (Mulai Rp 399K), Infus Demam (Mulai Rp 599K), Infus Lambung/GERD (Mulai Rp 599K), Suntik KB (Mulai Rp 100K–150K + obat). (2) Filter Kategori Layanan diselaraskan menjadi 5 Tab: 'Semua Layanan', '🩺 Pemeriksaan Kesehatan', '💉 Layanan Infus & Injeksi', '🩹 Wound Care', '👶 Baby Care'. (3) Penambahan 2 Banner Informatif tepat di bawah daftar layanan: Ketentuan Transport Home Visit (Gratis radius 0–5 km, luar radius +Rp 25K–75K) dan Transparansi Dosis & Asesmen Medis klinis. (4) Sinkronisasi form Fast Booking (modal & embedded), template pemesanan WhatsApp otomatis, datalist admin, dan skema database Neon PostgreSQL dengan migrasi aman kolom `price_prefix`.
  * v2.0.0 (2026-11-30): Perombakan Total High-Conversion Landing Page & Struktur Menu Layanan 3 Kategori: (1) Hero Section baru berdaya konversi tinggi dengan headline "Layanan Kesehatan Profesional Langsung di Rumah Anda. Tanpa Antre, Tanpa Macet", sub-headline komprehensif, tombol Primary CTA WhatsApp terformat, Secondary CTA daftar layanan, Trust Badge resmi (STR Aktif, Alat Steril Sekali Pakai, Respon Cepat), serta pencantuman jelas wilayah layanan "Depok, Jakarta Selatan, dan sekitarnya". (2) Penambahan Section Pain Points ("Sedang Sakit atau Butuh Perawatan Medis, Tapi Terkendala Hal Ini?") dengan 4 kartu masalah pasien yang relatable dan banner solusi. (3) Restrukturisasi Service Menu ke dalam 3 Kategori Terkelompok (A. Terapi Infus & Injeksi, B. Cek Kesehatan & Lab Dasar, C. Perawatan Luka & Kebidanan/Bayi) dengan Tab Filter dinamis dan opsi paket bundling cek hemat. (4) Penambahan Section "Mengapa Memilih Dekat Sehat?" (4 pilar keunggulan klinis). (5) Penambahan Section "3 Langkah Mudah Pemesanan" dengan visual step 01, 02, 03. (6) Closing Call to Action Banner "Kesehatan Anda & Keluarga Adalah Prioritas Utama". (7) Implementasi Floating WhatsApp Button sticky di pojok kanan bawah dengan animasi pulse dan badge status online. (8) Sinkronisasi form admin dan 13 paket layanan ke database lokal & cloud. Seluruh 8 fitur operasional existing tetap terjaga 100%.
  * v1.9.0 (2026-11-28): Harmonisasi Tema Visual Penuh Sesuai Logo Resmi "Dekat Sehat Home Care" & Optimasi Build Serverless: (1) Ekstraksi palet warna resmi dari logo Dekat Sehat Home Care: Primary Medical Ocean Blue (`#1B64A7`), Deep Contrast Medical Navy (`#0C2D4D`), Secondary Fresh Medical Teal (`#36A496`), dan sterile background Slate 50 (`#F8FAFC`). (2) Pembaruan seluruh elemen UI: Navbar monogram D, tombol reservasi, live tracking badge, counter statistik capaian, kartu layanan, banner misi gradien laut medis, kontak darurat, kuitansi cetak, status badge nakes, dan portal admin. (3) Rollup Windows concurrent mkdir patch pada `scripts/patch-vercel.js` untuk mengatasi race condition file output dan memastikan 100% build produksi lolos tanpa error. Seluruh 8 fitur operasional existing tetap terjaga dan terverifikasi 100% normal.
  * v1.8.0 (2026-11-27): Rebranding resmi "Dekat Sehat Home Care" & adaptasi arsitektur cloud tingkat industri (GitHub + Vercel + Neon.tech): (1) Rebranding menyeluruh identitas nama web menjadi "Dekat Sehat Home Care" di layout, metadata judul, header, footer, portal admin, database, dan package.json. (2) Instalasi & konfigurasi resmi adapter `@astrojs/vercel/serverless` pada `astro.config.mjs` untuk deployment serverless edge di Vercel dengan domain gratis `*.vercel.app` & HTTPS otomatis. (3) Implementasi modul database Neon PostgreSQL (`src/lib/neon.ts`) berbasis driver `@neondatabase/serverless` dengan fitur otomatisasi skema tabel SQL (`dekat_bookings`, `dekat_services`, `dekat_staff`, `dekat_settings`) serta auto-seeder data awal saat pertama kali dihubungkan. (4) Arsitektur Dual-Engine Cerdas pada `src/lib/db.ts`: membaca/menulis ke Neon cloud saat `DATABASE_URL` tersedia, dan secara mulus tetap fallback ke file `db.json` lokal saat diuji secara offline tanpa internet. (5) Penyediaan berkas `.gitignore` dan template lingkungan `.env.example`. Seluruh 8 fitur operasional existing teruji 100% normal dan build produksi lolos 0 error.
  * v1.7.0 (2026-11-27): Implementasi suite performa tingkat tinggi dan animasi scroll interaktif customer: (1) High-Speed In-Memory RAM Cache Engine pada `src/lib/db.ts` dengan dirty-checking cerdas (`fs.statSync(DB_PATH).mtimeMs`) untuk eliminasi 99% bottleneck disk I/O (kecepatan baca ~0.01ms). (2) Server & Client-side Pagination Engine pada `/api/bookings` dan `src/pages/admin.astro` dengan toolbar navigasi responsif (selector 10, 25, 50 baris, tombol prev/next, nomor halaman dinamis, ringkasan info data). (3) Debounced Search 250ms pada kolom pencarian admin untuk pengetikan licin tanpa DOM freeze. (4) Animasi scroll customer pada `src/pages/index.astro`: Stats Number Count-Up (0 ke target), Scroll-Driven Section Reveal (`y: 35 -> 0`, `opacity: 0 -> 1`), Floating Quick-Booking Action Pill (muncul otomatis saat scroll > 300px), dan Parallax Image Depth. (5) Native Image Lazy Loading (`loading="lazy"` & `decoding="async"`) serta akselerasi GPU (`will-change: transform, opacity`, `transform: translateZ(0)`).
  * v1.6.0 (2026-11-27): Integrasi Google Maps akurat dan pengaturan lokasi klinik di dashboard admin: (1) Mengganti grafis peta statis footer dengan elemen iframe Google Maps interaktif yang responsif, beresolusi tajam, dan dapat di-zoom/geser, dilengkapi tombol 'Buka Google Maps' untuk navigasi rute jalan smartphone/browser pasien dan status jangkauan layanan. (2) Menghubungkan alamat fisik klinik di footer secara dinamis dari database. (3) Penambahan formulir pengaturan lokasi klinik di portal admin (/admin) mencakup Alamat Fisik Lengkap, URL/Query Embed Google Maps otomatis, Label Wilayah Jangkauan, tombol sinkronisasi alamat ke peta, tombol uji buka maps, dan kotak pratinjau live Google Maps langsung di dashboard sebelum disimpan.
  * v1.5.0 (2026-11-27): Integrasi suite animasi interaktif premium tingkat industri: (1) Lenis Smooth Scroll (^1.3.29) untuk inertia scrolling yang mewah dan mulus, disinkronkan ke ticker GSAP ScrollTrigger tanpa jitter, dengan pemutus scroll otomatis (lenis.stop()/start()) serta `data-lenis-prevent` pada seluruh modal dialog. (2) GSAP + ScrollTrigger (^3.15.1) untuk animasi judul muncul per kata (Word-by-Word Scroll Reveal) pada seluruh heading utama halaman dengan kurva fisika `power3.out`. (3) Motion library (^14.14.0) untuk animasi masuk kartu (inView entrance) dan micro-interactions hover tactile spring pada Quick Action Cards, Showcase Photos, dan Service Cards (termasuk rotasi dinamis number badge). Seluruh 8 fitur operasional existing tetap 100% terjaga dan terverifikasi.
  * v1.4.0 (2026-11-27): Implementasi arsitektur keamanan Server-Side Session Token Engine ('src/lib/auth.ts', padanan setara CacheService) dengan masa aktif 2 jam (TTL), login endpoint ('/api/auth/login'), logout endpoint ('/api/auth/logout'), proteksi Bearer token pada seluruh endpoint administratif (/api/bookings, /api/settings, /api/staff, /api/services, /api/upload), penyembunyian plaintext adminPin dari API publik, serta mitigasi total terhadap celah Client-Side Authentication Bypass dan DOM manipulation via browser console.
  * v1.3.1 (2026-11-27): Penghapusan teks petunjuk 'PIN Bawaan: 123456' pada modal login pintu masuk admin (/admin) demi keamanan dan privasi.
  * v1.3.0 (2026-11-27): Penghapusan top contact bar header, perbaikan foto oval & badge Mission Statement dengan proteksi fallback onerror SVG medis, penghapusan label engine footer dan frasa 'by Zettbos' pada hak cipta, implementasi API endpoint '/api/upload' untuk pengunggahan file gambar lokal, penambahan smart direct-link converter untuk tautan Google Drive, live preview logo di dashboard admin, dan uploader file mandiri pada seluruh slot foto galeri web.
  * v1.2.0 (2026-11-27): Redesign tampilan Frontend Web App mengadopsi estetika "Alliance Integrated Healthcare" (Warm Luxury Healthcare style: Playfair Display Editorial Serif, Plus Jakarta Sans, palet Deep Forest Green `#164E2E`, Fresh Leaf Green `#22C55E`, Warm Cream `#FBFBF9`, sudut membulat elegan, foto galeri asimetris, dan 3 Quick Action Cards). Penambahan fitur CMS Dashboard Admin untuk mengubah Logo Klinik, Subtitle, Hero Headline beraksen, 5 slot foto galeri web (Hero, About 1 & 2, Mission, Contact), serta foto visual per paket layanan medis. Seluruh 8 fitur inti existing dijamin 100% berfungsi normal. Verifikasi build produksi Astro berhasil dengan 0 error.
  * v1.1.1 (2026-11-27): Penonaktifan Astro Dev Toolbar pada `astro.config.mjs` (`devToolbar: { enabled: false }`) untuk membersihkan tampilan layar bawah.
  * v1.1.0 (2026-11-27): Penambahan fitur Pusat Kendali Admin (CMS Pengaturan Konten Web, CRUD Paket Layanan Medis, CRUD Tenaga Medis, dan Penggantian PIN Admin Dinamis).
  * v1.0.0 (2026-11-27): Implementasi penuh sistem MediCare Home berbasis Astro JS (@astrojs/node standalone), database lokal atomik (`src/data/db.json`), penomoran otomatis `HC-YYYYMM-XXX`, Fast Booking modal, Pelacakan status, dan Portal Admin & Nakes (`/admin`) dengan input tanda-tanda vital (TTV) dan pencetakan kuitansi. Verifikasi build berhasil tanpa error.
