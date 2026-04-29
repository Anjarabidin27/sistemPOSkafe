# Business Requirements Document (BRD)
## Smart POS & Customer Engagement System

> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: Draft  
> **Pemilik**: [Nama Product Owner]  
> **Reviewer**: [Tech Lead], [Business Analyst], [Designer]

---

## 1. Ringkasan Eksekutif

Smart POS & Customer Engagement System adalah platform SaaS berbasis cloud yang dirancang untuk kafe dan restoran independen di Indonesia. Platform ini menggantikan alur kerja POS yang manual atau terpisah-pisah dengan ekosistem digital terintegrasi yang mencakup: operasi point-of-sale, pemesanan self-service via QR, analytics real-time, dan promosi pelanggan berbasis data. Tujuan bisnis utamanya adalah membantu merchant meningkatkan pendapatan sekaligus mengurangi hambatan operasional, serta menghasilkan pendapatan berulang bagi platform melalui harga berbasis subscription dan/atau per transaksi.

---

## 2. Tujuan Bisnis

| # | Tujuan | KPI |
|---|---|---|
| BO-1 | Membantu merchant meningkatkan pendapatan melalui promosi yang terarah | Tingkat redemption promo ≥ 15% |
| BO-2 | Mengurangi waktu pemrosesan pesanan di kasir | Waktu input pesanan < 2 menit |
| BO-3 | Memungkinkan pemesanan self-service contactless dari meja | Persentase pesanan via QR ≥ 40% dari total pesanan |
| BO-4 | Menumbuhkan basis subscriber platform | 50 merchant aktif di Tahun 1 |
| BO-5 | Menghasilkan pendapatan berulang yang berkelanjutan | Target MRR: IDR 50 juta (Tahun 1) |
| BO-6 | Memberikan insight bisnis yang dapat ditindaklanjuti bagi merchant | Dashboard digunakan owner ≥ 3x/minggu |

---

## 3. Pemangku Kepentingan (Stakeholder)

| Pemangku Kepentingan | Peran | Kepentingan |
|---|---|---|
| Pemilik Platform (Startup) | Produk & Bisnis | Pendapatan, pertumbuhan platform, kepuasan merchant |
| Owner / Admin Merchant | Pengguna Akhir | Insight bisnis, pertumbuhan pendapatan, kemudahan manajemen |
| Kasir | Pengguna Akhir | POS yang cepat & andal, pemrosesan pembayaran mudah |
| Customer | Pengguna Akhir | Pemesanan cepat, tidak perlu install app |
| Payment Gateway (Midtrans / Xendit) | Mitra Integrasi | Pemrosesan transaksi |
| Vendor Hardware | Mitra Integrasi | Kompatibilitas printer thermal, cash drawer |

---

## 4. Ruang Lingkup

### Termasuk dalam Scope (MVP)
- Manajemen merchant multi-tenant
- Manajemen menu & kategori
- Pemesanan via QR code per meja (berbasis web, tanpa perlu install app)
- Antarmuka POS kasir (berbasis web)
- Pemrosesan pembayaran: QRIS dinamis, Tunai, Transfer Bank
- Login customer via OTP
- Dashboard analytics owner
- Campaign promosi (dasar)
- Integrasi cetak struk thermal printer
- Manajemen subscription & penagihan
- Dashboard monitoring Super Admin

### Di Luar Scope (Post-MVP)
- Aplikasi mobile native (iOS/Android)
- Sistem loyalitas/poin
- Manajemen multi-outlet
- Kitchen Display System (KDS)
- Manajemen inventori/stok
- Integrasi penggajian
- BI / data warehouse lanjutan
- Mesin penagihan Pay-As-You-Go (Fase 2)
- Integrasi platform delivery pihak ketiga (GoFood, GrabFood)

---

## 5. Kebutuhan Fungsional

### 5.1 Super Admin

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-SA-01 | Lihat daftar semua merchant terdaftar beserta status (aktif/tidak aktif/trial) | Must Have |
| FR-SA-02 | Lihat detail dan riwayat subscription merchant | Must Have |
| FR-SA-03 | Aktifkan atau nonaktifkan akun merchant | Must Have |
| FR-SA-04 | Lihat metrik tingkat platform (total transaksi, MRR, merchant aktif) | Must Have |
| FR-SA-05 | Kelola paket subscription (buat, edit, nonaktifkan) | Must Have |
| FR-SA-06 | **Atur harga paket subscription, biaya add-on outlet, dan tarif PAYG** | Must Have |
| FR-SA-07 | Lihat log transaksi per merchant | Should Have |
| FR-SA-08 | Kirim pengumuman/notifikasi ke merchant | Could Have |
| FR-SA-09 | Berikan harga kustom (custom deal) kepada merchant tertentu | Should Have |

### 5.2 Owner / Admin Merchant

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-OW-01 | Daftar tenant (profil merchant: nama, logo, alamat, kontak) | Must Have |
| FR-OW-02 | Kelola item menu: buat, edit, hapus, toggle ketersediaan | Must Have |
| FR-OW-03 | Kelola kategori menu | Must Have |
| FR-OW-04 | Kelola daftar meja dan buat QR code per meja | Must Have |
| FR-OW-05 | Buat dan kelola akun Kasir | Must Have |
| FR-OW-06 | Lihat dashboard penjualan: pendapatan, pesanan, item terlaris | Must Have |
| FR-OW-07 | Lihat perilaku pelanggan: frekuensi kunjungan, pelanggan teratas, item teratas | Should Have |
| FR-OW-08 | Buat promosi (jenis, nilai diskon, rentang tanggal, item yang berlaku) | Must Have |
| FR-OW-09 | Tetapkan promosi ke segmen pelanggan | Should Have |
| FR-OW-10 | Definisikan segmen pelanggan berbasis perilaku pembelian | Should Have |
| FR-OW-11 | Ekspor laporan penjualan (CSV/PDF) | Should Have |
| FR-OW-12 | Lihat status subscription dan tanggal pembaruan | Must Have |
| FR-OW-13 | **Tambah outlet/cabang baru** (dikenakan biaya add-on, disetujui Super Admin) | Should Have |
| FR-OW-14 | Lihat rincian tagihan: biaya subscription + biaya add-on per cabang | Must Have |

### 5.3 Kasir

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-KS-01 | Login dengan kredensial yang diberikan Owner | Must Have |
| FR-KS-02 | Lihat daftar menu yang dikelompokkan berdasarkan kategori | Must Have |
| FR-KS-03 | Buat pesanan baru: tambah/hapus item, atur jumlah | Must Have |
| FR-KS-04 | Tetapkan pesanan ke meja (walk-in) | Must Have |
| FR-KS-05 | Proses pembayaran: Tunai (dengan perhitungan kembalian), QRIS, Transfer Bank | Must Have |
| FR-KS-06 | Cetak struk via printer thermal | Must Have |
| FR-KS-07 | Lihat dan kelola pesanan aktif (antrean pesanan) | Must Have |
| FR-KS-08 | Tandai pesanan: Preparing → Ready → Completed | Must Have |
| FR-KS-09 | Terapkan diskon manual atau kode promo pada pesanan | Should Have |
| FR-KS-10 | Batalkan pesanan dengan alasan | Should Have |

### 5.4 Customer

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-CU-01 | Scan QR code di meja → buka halaman pemesanan web (tanpa install app) | Must Have |
| FR-CU-02 | Lihat menu dengan foto, harga, dan deskripsi | Must Have |
| FR-CU-03 | Filter/cari item menu | Should Have |
| FR-CU-04 | Tambah item ke keranjang | Must Have |
| FR-CU-05 | Login via nomor HP + OTP sebelum memesan | Must Have |
| FR-CU-06 | Buat pesanan dari meja | Must Have |
| FR-CU-07 | Bayar via QRIS dari ponsel | Must Have |
| FR-CU-08 | Lihat status pesanan secara real-time | Should Have |
| FR-CU-09 | Lihat promosi personal yang berlaku saat checkout | Should Have |

---

## 6. Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Performa | Halaman terbuka < 3 detik pada koneksi 4G untuk halaman pemesanan customer |
| NFR-02 | Ketersediaan | Uptime platform ≥ 99,5% |
| NFR-03 | Skalabilitas | Mendukung 1.000 sesi aktif bersamaan lintas tenant (baseline MVP) |
| NFR-04 | Keamanan | Semua komunikasi API melalui HTTPS/TLS 1.2+ |
| NFR-05 | Keamanan | OTP kedaluwarsa dalam 5 menit; rate-limited (maks 3 percobaan) |
| NFR-06 | Keamanan | RBAC diterapkan di sisi server pada semua endpoint |
| NFR-07 | Keamanan | Pertimbangan PCI-DSS untuk data pembayaran (tidak menyimpan data kartu mentah) |
| NFR-08 | Kemudahan Penggunaan | Antarmuka POS dapat digunakan dengan layar sentuh (ramah tablet) |
| NFR-09 | Kemudahan Penggunaan | Halaman pemesanan customer harus berjalan di browser mobile (Chrome, Safari) |
| NFR-10 | Kompatibilitas | Dukungan printer thermal via protokol ESC/POS (USB/WiFi) |
| NFR-11 | Lokalisasi | Bahasa Indonesia sebagai bahasa UI utama |
| NFR-12 | Privasi Data | Mematuhi UU PDP (Undang-Undang Perlindungan Data Pribadi) Indonesia |

---

## 7. Asumsi

1. Merchant memiliki koneksi internet yang stabil (≥ 10 Mbps direkomendasikan).
2. Customer memiliki smartphone yang dapat melakukan scan QR code.
3. Pengiriman OTP via SMS ditangani oleh penyedia pihak ketiga (misal: Twilio, Zenziva).
4. Integrasi QRIS dilakukan via payment gateway berlisensi (Midtrans/Xendit).
5. Printer thermal terhubung ke perangkat kasir via USB atau WiFi.
6. Platform awalnya hanya menargetkan pasar Indonesia.
7. MVP mendukung single-outlet per merchant.

---

## 8. Batasan (Constraints)

1. **Anggaran**: Pengembangan MVP harus diselesaikan dengan tim yang lean (3–5 engineer).
2. **Timeline**: Target go-live MVP = 6 bulan dari kickoff proyek.
3. **Teknologi**: Berbasis web (tidak ada native app untuk MVP); POS harus bisa bekerja dalam mode offline-capable untuk gangguan konektivitas singkat.
4. **Regulasi**: Harus mematuhi regulasi QRIS Bank Indonesia.
5. **Hardware**: Platform tidak boleh memerlukan hardware proprietary; tablet Android apapun harus bisa digunakan sebagai POS.
6. **Harga**: Semua harga (subscription, add-on outlet, tarif PAYG) hanya dapat diubah oleh Super Admin — merchant tidak dapat mengatur harga sendiri.

---

## 9. Dependensi

| Dependensi | Jenis | Dampak |
|---|---|---|
| Payment Gateway (Midtrans atau Xendit) | API Eksternal | Pembuatan QRIS & webhook pembayaran |
| Penyedia SMS OTP (Zenziva / Twilio) | API Eksternal | Autentikasi customer |
| Cloud Provider (AWS / GCP / DigitalOcean) | Infrastruktur | Hosting, database, storage |
| Library ESC/POS Printer | Library/SDK | Cetak struk |
| Library Pembuatan QR Code | Library | QR code meja |

---

## 10. Kriteria Penerimaan (High-Level)

- [ ] Merchant dapat onboarding dan mulai menerima pesanan dalam 30 menit.
- [ ] Customer dapat scan QR, lihat menu, login, dan memesan dalam kurang dari 5 menit.
- [ ] Kasir dapat memproses pembayaran tunai atau QRIS dalam kurang dari 2 menit.
- [ ] Dashboard owner menampilkan pendapatan hari ini dan 5 item teratas saat pertama login.
- [ ] Super Admin dapat melihat status subscription semua merchant dalam satu layar.
- [ ] Pembayaran QRIS dikonfirmasi dalam 30 detik setelah pembayaran customer berhasil.

---

*— Akhir BRD —*
