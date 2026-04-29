# User Stories
## Smart POS & Customer Engagement System

> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: Draft  
> **Format**: `Sebagai [peran], saya ingin [aksi], agar [manfaat].`  
> **Tag Prioritas**: 🔴 Must Have · 🟡 Should Have · 🟢 Could Have

---

## Epic 1: Administrasi Platform (Super Admin)

---

### US-SA-01 — Monitoring Merchant 🔴
**Sebagai** Super Admin,  
**Saya ingin** melihat daftar semua merchant terdaftar beserta status subscription mereka,  
**Agar** saya dapat memantau adopsi platform dan mengidentifikasi merchant yang tidak aktif atau berpotensi churn.

**Acceptance Criteria:**
- [ ] Dashboard menampilkan tabel merchant dengan paginasi: nama, paket, status, tanggal bergabung, tanggal transaksi terakhir
- [ ] Dapat filter berdasarkan: status (aktif/trial/kedaluwarsa), jenis paket
- [ ] Dapat mencari merchant berdasarkan nama atau email
- [ ] Klik merchant menuju halaman detail merchant

---

### US-SA-02 — Manajemen Subscription 🔴
**Sebagai** Super Admin,  
**Saya ingin** mengaktifkan, menonaktifkan, atau memperpanjang subscription merchant,  
**Agar** saya dapat menangani sengketa tagihan dan onboarding secara manual saat diperlukan.

**Acceptance Criteria:**
- [ ] Dapat mengubah paket merchant (upgrade/downgrade)
- [ ] Dapat menetapkan tanggal kedaluwarsa kustom
- [ ] Dapat menonaktifkan merchant (menempatkan akun mereka dalam mode read-only)
- [ ] Semua perubahan dicatat dengan timestamp dan ID pengguna Super Admin

---

### US-SA-03 — Analytics Platform 🔴
**Sebagai** Super Admin,  
**Saya ingin** melihat metrik platform yang teragregasi (MRR, total pesanan, merchant aktif),  
**Agar** saya dapat melacak pertumbuhan bisnis dan mengambil keputusan strategis.

**Acceptance Criteria:**
- [ ] Dashboard menampilkan: Merchant Aktif, Total Transaksi (MTD), Total Pendapatan (MTD), MRR
- [ ] Grafik: pertumbuhan merchant dari waktu ke waktu, volume transaksi dari waktu ke waktu
- [ ] Data diperbarui minimal setiap 1 jam

---

## Epic 2: Onboarding & Konfigurasi Merchant (Owner)

---

### US-OW-01 — Registrasi Tenant 🔴
**Sebagai** Owner Merchant,  
**Saya ingin** mendaftarkan kafe saya di platform,  
**Agar** saya dapat mulai menggunakan sistem POS.

**Acceptance Criteria:**
- [ ] Form registrasi: nama bisnis, nama pemilik, email, password, nomor HP
- [ ] Setelah registrasi, diarahkan ke wizard onboarding
- [ ] Onboarding: upload logo, atur nama outlet, tambah meja pertama, tambah item menu pertama
- [ ] Free trial 14 hari dimulai secara otomatis

---

### US-OW-02 — Manajemen Menu 🔴
**Sebagai** Owner Merchant,  
**Saya ingin** menambahkan, mengedit, dan mengorganisir item menu serta kategori saya,  
**Agar** pelanggan dan kasir melihat menu yang terbaru dan akurat.

**Acceptance Criteria:**
- [ ] Dapat membuat kategori (nama, warna/ikon opsional)
- [ ] Dapat menambah item menu: nama, harga, foto (upload), deskripsi, kategori, ketersediaan
- [ ] Dapat menandai item sebagai tidak tersedia tanpa menghapusnya
- [ ] Dapat menambah label pada item (Best Seller, New, dll.)
- [ ] Perubahan langsung tercermin di halaman pemesanan customer

---

### US-OW-03 — Manajemen Meja & QR 🔴
**Sebagai** Owner Merchant,  
**Saya ingin** mendaftarkan meja-meja saya dan membuat QR code unik untuk setiap meja,  
**Agar** pelanggan dapat scan dan memesan langsung dari kursi mereka.

**Acceptance Criteria:**
- [ ] Dapat menambah meja: nomor/nama meja
- [ ] Sistem membuat QR unik per meja
- [ ] Dapat mengunduh QR sebagai PNG untuk dicetak
- [ ] Dapat regenerasi QR jika diperlukan (QR lama menjadi tidak valid)
- [ ] Dapat menonaktifkan meja

---

### US-OW-04 — Manajemen Akun Kasir 🔴
**Sebagai** Owner Merchant,  
**Saya ingin** membuat dan mengelola akun kasir,  
**Agar** staf saya dapat menggunakan sistem POS dengan kredensial mereka sendiri.

**Acceptance Criteria:**
- [ ] Dapat membuat akun kasir: nama, username, password
- [ ] Dapat menonaktifkan akun kasir
- [ ] Akun kasir hanya dapat mengakses fitur yang berhubungan dengan POS
- [ ] Dapat reset password kasir

---

### US-OW-05 — Dashboard Penjualan 🔴
**Sebagai** Owner Merchant,  
**Saya ingin** melihat gambaran penjualan hari ini dan bulan ini,  
**Agar** saya dapat memantau performa bisnis dengan cepat.

**Acceptance Criteria:**
- [ ] Dashboard menampilkan: pendapatan hari ini, pesanan hari ini, AOV, customer baru hari ini
- [ ] Grafik tren pendapatan (toggle 7 hari atau 30 hari terakhir)
- [ ] Top 5 item terlaris hari ini
- [ ] Breakdown metode pembayaran (pie chart)

---

### US-OW-06 — Laporan Item Terlaris 🟡
**Sebagai** Owner Merchant,  
**Saya ingin** melihat item mana yang paling banyak terjual dalam periode tertentu,  
**Agar** saya dapat membuat keputusan yang tepat tentang promosi menu dan prioritas stok.

**Acceptance Criteria:**
- [ ] Daftar item yang diurutkan berdasarkan jumlah terjual dan berdasarkan pendapatan
- [ ] Dapat difilter berdasarkan rentang tanggal (hari ini / minggu ini / bulan ini / kustom)
- [ ] Dapat diekspor sebagai CSV

---

### US-OW-07 — Insight Perilaku Pelanggan 🟡
**Sebagai** Owner Merchant,  
**Saya ingin** melihat data tentang pelanggan saya (frekuensi kunjungan, pembeli teratas, item favorit),  
**Agar** saya dapat mempersonalisasi promosi untuk pelanggan loyal dan berisiko churn.

**Acceptance Criteria:**
- [ ] Jumlah total customer yang terdaftar
- [ ] Breakdown customer baru vs. kembali (bulan ini)
- [ ] Top 10 customer berdasarkan frekuensi kunjungan
- [ ] Detail per customer: total pesanan, total belanja, kunjungan terakhir, item yang sering dipesan

---

## Epic 3: Operasi POS Kasir

---

### US-KS-01 — Buat Pesanan 🔴
**Sebagai** Kasir,  
**Saya ingin** membuat pesanan baru dengan cepat menggunakan pilihan item menu,  
**Agar** saya dapat melayani pelanggan walk-in dengan efisien.

**Acceptance Criteria:**
- [ ] Item menu ditampilkan dalam grid dengan foto, nama, harga
- [ ] Tap item untuk menambah ke pesanan; tap lagi untuk menambah jumlah
- [ ] Dapat menghapus item atau set jumlah ke 0
- [ ] Dapat menambah catatan per item (misal: "tanpa gula")
- [ ] Total pesanan ditampilkan secara real-time

---

### US-KS-02 — Proses Pembayaran Tunai 🔴
**Sebagai** Kasir,  
**Saya ingin** memproses pembayaran tunai dan menghitung kembalian secara otomatis,  
**Agar** saya tidak membuat kesalahan perhitungan dan transaksi tercatat.

**Acceptance Criteria:**
- [ ] Saya memilih "Tunai" sebagai metode pembayaran
- [ ] Saya memasukkan jumlah uang yang diterima
- [ ] Sistem menampilkan kembalian yang harus diberikan
- [ ] Klik "Konfirmasi Pembayaran" menyelesaikan pesanan dan memicu cetak struk
- [ ] Transaksi dicatat dengan ID kasir, timestamp, jumlah uang tunai

---

### US-KS-03 — Proses Pembayaran QRIS 🔴
**Sebagai** Kasir,  
**Saya ingin** menampilkan QRIS dinamis untuk customer scan,  
**Agar** mereka dapat membayar secara digital tanpa saya menangani uang tunai.

**Acceptance Criteria:**
- [ ] Memilih QRIS menghasilkan QR dinamis dengan jumlah yang tepat
- [ ] QR ditampilkan di layar (atau dapat ditampilkan di layar kedua)
- [ ] Halaman status polling setiap 3 detik untuk konfirmasi pembayaran
- [ ] Pembayaran dikonfirmasi: pesanan ditandai selesai, struk dapat dicetak
- [ ] Jika tidak dibayar dalam 15 menit: tampilkan status kedaluwarsa dengan tombol coba lagi

---

### US-KS-04 — Cetak Struk 🔴
**Sebagai** Kasir,  
**Saya ingin** mencetak struk secara otomatis setelah pembayaran,  
**Agar** pelanggan memiliki bukti pembelian fisik.

**Acceptance Criteria:**
- [ ] Struk dicetak via printer thermal yang terhubung ke perangkat POS
- [ ] Struk mencakup: nama merchant, meja, item, subtotal, diskon, pajak, grand total, metode pembayaran, nama kasir, timestamp
- [ ] Dapat mencetak ulang struk terbaru jika cetak gagal
- [ ] Pesan footer kustom (dikonfigurasi oleh owner)

---

### US-KS-05 — Kelola Antrean Pesanan 🔴
**Sebagai** Kasir,  
**Saya ingin** melihat semua pesanan aktif dan memperbarui statusnya,  
**Agar** saya dapat berkoordinasi dengan dapur dan melayani pelanggan tepat waktu.

**Acceptance Criteria:**
- [ ] Antrean pesanan menampilkan semua pesanan aktif: meja, item, waktu berlalu, status
- [ ] Dapat memperbarui status: Confirmed → Preparing → Ready → Completed
- [ ] Pesanan diurutkan berdasarkan waktu (yang terlama duluan)
- [ ] Pesanan yang selesai dihapus dari antrean (diarsipkan)

---

### US-KS-06 — Batalkan Pesanan 🟡
**Sebagai** Kasir,  
**Saya ingin** membatalkan pesanan yang dibuat karena kesalahan,  
**Agar** catatan transaksi tetap akurat.

**Acceptance Criteria:**
- [ ] Dapat membatalkan pesanan dalam status CREATED atau CONFIRMED
- [ ] Harus memasukkan alasan pembatalan
- [ ] Tidak dapat membatalkan status PREPARING atau lebih lanjut tanpa persetujuan Owner

---

## Epic 4: Pemesanan Self-Service Customer (QR Web App)

---

### US-CU-01 — Lihat Menu via QR 🔴
**Sebagai** Customer,  
**Saya ingin** scan QR code di meja saya dan melihat menu di ponsel saya,  
**Agar** saya bisa melihat apa yang tersedia tanpa harus memanggil pelayan.

**Acceptance Criteria:**
- [ ] Scan QR membuka halaman web (tidak perlu install app)
- [ ] Halaman menampilkan nama merchant, logo, nomor meja
- [ ] Menu ditampilkan dengan kategori, foto, nama, harga, deskripsi
- [ ] Item yang tidak tersedia ditampilkan berwarna abu-abu (tidak disembunyikan)
- [ ] Halaman responsif di mobile (375px+)

---

### US-CU-02 — Pesan dari Meja 🔴
**Sebagai** Customer,  
**Saya ingin** menambahkan item ke keranjang dan memesan langsung dari ponsel saya,  
**Agar** saya tidak perlu antri di kasir.

**Acceptance Criteria:**
- [ ] Dapat menambah item ke keranjang dari halaman menu
- [ ] Keranjang menampilkan: item, jumlah, subtotal, promo yang berlaku, grand total
- [ ] Saya harus login via OTP sebelum mengkonfirmasi pesanan
- [ ] Setelah konfirmasi: pesanan dibuat dan kasir melihatnya di antrean pesanan

---

### US-CU-03 — Login via OTP 🔴
**Sebagai** Customer,  
**Saya ingin** login dengan cepat menggunakan nomor HP dan OTP,  
**Agar** riwayat pembelian saya terlacak dan saya mendapat promo yang dipersonalisasi.

**Acceptance Criteria:**
- [ ] Masukkan nomor HP → SMS OTP diterima dalam 30 detik
- [ ] Masukkan OTP → sesi dibuat (berlaku hingga browser ditutup atau TTL 24 jam)
- [ ] OTP kedaluwarsa setelah 5 menit
- [ ] Dapat kirim ulang OTP setelah 60 detik
- [ ] Terkunci setelah 3 percobaan OTP gagal (coba lagi setelah 5 menit)

---

### US-CU-04 — Bayar via QRIS dari Meja 🔴
**Sebagai** Customer,  
**Saya ingin** membayar pesanan saya via QRIS langsung dari halaman pemesanan,  
**Agar** saya tidak perlu pergi ke kasir.

**Acceptance Criteria:**
- [ ] Saat checkout, dapat memilih "Bayar QRIS" atau "Bayar di Kasir"
- [ ] Halaman QRIS menampilkan QR code dengan jumlah pesanan yang tepat
- [ ] Saya scan dengan aplikasi perbankan dan bayar
- [ ] Halaman status berubah menjadi "Pembayaran Berhasil!" dalam 30 detik setelah pembayaran
- [ ] Jika QR kedaluwarsa, tampilkan opsi untuk regenerasi

---

### US-CU-05 — Lihat Status Pesanan 🟡
**Sebagai** Customer,  
**Saya ingin** melihat status real-time pesanan saya setelah memesan,  
**Agar** saya tahu kapan makanan/minuman saya sedang dipersiapkan dan kapan sudah siap.

**Acceptance Criteria:**
- [ ] Setelah memesan, halaman status menampilkan: item pesanan, status saat ini, indikator estimasi tunggu
- [ ] Halaman auto-refresh (polling setiap 5 detik atau WebSocket)
- [ ] Tahapan status: Confirmed → Preparing → Ready
- [ ] Notifikasi visual/suara saat status berubah menjadi "Ready"

---

## Epic 5: Promosi & Keterlibatan Pelanggan

---

### US-PR-01 — Buat Promosi 🟡
**Sebagai** Owner Merchant,  
**Saya ingin** membuat promosi diskon untuk item menu tertentu atau seluruh pesanan,  
**Agar** saya dapat mendorong penjualan saat sepi atau untuk item menu tertentu.

**Acceptance Criteria:**
- [ ] Buat promo: nama, jenis (% atau nominal), nilai, item yang berlaku, rentang tanggal
- [ ] Opsional: minimum pesanan, batas penggunaan
- [ ] Promo hanya aktif selama rentang tanggal yang ditentukan
- [ ] Promo aktif terdaftar di dashboard owner

---

### US-PR-02 — Promosi Bertarget per Segmen 🟡
**Sebagai** Owner Merchant,  
**Saya ingin** mengirim promosi hanya ke pelanggan yang sering membeli item tertentu,  
**Agar** saya dapat meningkatkan pembelian berulang dari pelanggan paling loyal untuk item tersebut.

**Acceptance Criteria:**
- [ ] Dapat mendefinisikan segmen: "Pelanggan yang memesan [Item X] ≥ [N] kali dalam [D] hari terakhir"
- [ ] Dapat menetapkan promo ke satu atau lebih segmen
- [ ] Saat pelanggan dari segmen tersebut login via QR, promo yang berlaku ditampilkan di halaman checkout mereka
- [ ] Penggunaan promo dilacak per customer

---

### US-PR-03 — Terapkan Promo saat Checkout 🟡
**Sebagai** Customer,  
**Saya ingin** melihat promosi yang berlaku diterapkan secara otomatis atau memasukkan kode promo saat checkout,  
**Agar** saya mendapatkan diskon yang menjadi hak saya tanpa langkah tambahan.

**Acceptance Criteria:**
- [ ] Promo personal (berdasarkan segmen saya) ditampilkan otomatis saat checkout
- [ ] Dapat memasukkan kode promo secara manual
- [ ] Hanya satu promo berlaku per pesanan (yang terbaik dipilih secara otomatis)
- [ ] Diskon promo ditampilkan dengan jelas di keranjang sebelum konfirmasi pesanan

---

*— Akhir User Stories —*
