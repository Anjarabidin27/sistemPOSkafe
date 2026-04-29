# Product Requirements Document (PRD)
## Smart POS & Customer Engagement System

> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: Draft  
> **Product Owner**: [Nama]  
> **Tech Lead**: [Nama]  
> **Designer**: [Nama]

---

## 1. Visi Produk

> *"Memberdayakan setiap kafe dan warung makan untuk beroperasi seperti bisnis pintar — dengan alat yang sebelumnya hanya tersedia bagi jaringan restoran besar."*

Smart POS & Customer Engagement System mendemokratisasi pemesanan digital, analytics cerdas, dan pemasaran berbasis data bagi merchant makanan & minuman skala kecil-menengah di Indonesia melalui platform SaaS yang terjangkau.

---

## 2. Pernyataan Masalah

| Masalah | Dampak |
|---|---|
| Pencatatan pesanan manual lambat dan rawan kesalahan | Antrian panjang, pesanan terlewat, pelanggan tidak puas |
| Tidak ada visibilitas atas apa yang terjual dan mengapa | Owner membuat keputusan menu secara buta |
| Promosi generik (brosur cetak) | Tingkat redemption rendah, anggaran marketing terbuang |
| Tidak mengenal pelanggan yang kembali | Tidak bisa memberi reward pelanggan loyal |
| Operasi tunai saja, kehilangan pelanggan digital | Kehilangan pelanggan milenial/Gen-Z yang lebih suka QRIS |

---

## 3. Pengguna Target & Persona

### Persona 1: Budi — Pemilik Kafe
- 32 tahun, memiliki 1 kafe di Yogyakarta, ~80 transaksi/hari
- Tidak terlalu teknis tapi menggunakan smartphone setiap hari
- Tujuan: Tahu apa yang terjual, kurangi kesalahan staf, tingkatkan pendapatan
- Masalah: Tidak tahu pelanggan mana yang kembali, rekap penjualan manual di Excel

### Persona 2: Siti — Kasir
- 22 tahun, mahasiswi paruh waktu, mengoperasikan POS
- Butuh antarmuka yang sangat sederhana — tap, tap, selesai
- Masalah: POS saat ini lambat, sering crash, tidak mendukung QRIS

### Persona 3: Andi — Pelanggan
- 25 tahun, datang ke kafe untuk kerja dengan laptop
- Tidak mau antri, lebih suka pesan dari meja
- Selalu bayar via QRIS

---

## 4. Modul Fitur

---

### Modul 1: Autentikasi & Onboarding

**Registrasi Merchant**
- Owner mendaftar via web: email, password, nama tenant, slug
- Wizard onboarding: tambah logo, alamat, nama outlet, mata uang (IDR)
- Pilih paket subscription saat registrasi (dengan free trial 14 hari)

**Login Kasir**
- Owner membuat akun kasir dengan username/password
- Kasir login ke POS via URL terpisah: `app.domain.com/pos`

**Login Customer (OTP)**
- Customer buka QR → lihat menu (browsing, tanpa login)
- Klik "Pesan" → diminta input nomor HP
- OTP dikirim via SMS → diverifikasi → sesi dibuat
- Nomor HP menjadi identitas customer untuk pelacakan perilaku

---

### Modul 2: Manajemen Menu

**Kategori**
- Buat/edit/hapus kategori (nama + ikon/warna opsional)
- Urutkan kategori (drag-and-drop)

**Item Menu**
- Field: nama, deskripsi, harga (IDR), foto (upload), kategori, toggle ketersediaan, label (Best Seller, New, Recommended, dll.)
- Toggle ketersediaan massal (misal: tandai semua "Minuman Panas" sebagai tidak tersedia)
- Pencarian/filter item di dashboard admin

**Logika Tampilan (Tampilan Customer)**
- Item yang tidak tersedia ditampilkan berwarna abu-abu (tidak disembunyikan) — mencegah kebingungan
- Foto wajib untuk produk yang menghadap customer (panduan UX)

---

### Modul 3: Manajemen Meja & QR

- Owner menambah meja: nomor/nama meja, kapasitas (opsional)
- Sistem membuat QR per meja dengan URL statis
- QR dapat diunduh (PNG) untuk dicetak
- Regenerasi QR: membatalkan link lama, membuat QR baru (untuk keamanan)
- Preview QR di layar untuk pengujian sebelum dicetak

---

### Modul 4: Pemesanan Customer (QR Web App)

**Halaman Landing** (diakses via scan QR)
- Tampilkan nama merchant, logo, nomor meja
- Grid/daftar menu dengan tab kategori
- Search bar
- Setiap kartu item: foto, nama, harga, deskripsi singkat, tombol "+" tambah

**Keranjang & Checkout**
- Ikon keranjang mengambang dengan jumlah item & subtotal
- Halaman keranjang: daftar item, jumlah (sesuaikan), subtotal, promo yang berlaku, grand total
- Opsi checkout:
  1. Bayar via QRIS (lanjut ke halaman pembayaran QRIS)
  2. Bayar di Kasir (submit pesanan, bayar nanti di kasir)

**Alur Pembayaran QRIS**
- Sistem membuat QRIS dinamis dengan jumlah yang tepat
- Customer scan QRIS dengan aplikasi perbankan
- Halaman status polling setiap 3 detik untuk konfirmasi pembayaran
- Berhasil → tampilkan layar "Pesanan Dikonfirmasi!" dengan ringkasan pesanan
- Timeout (15 menit) → tampilkan opsi coba lagi

**Pelacakan Pesanan**
- Setelah submit pesanan, customer melihat status pesanan: Confirmed → Preparing → Ready
- Opsional: notifikasi suara/getar saat pesanan Ready

---

### Modul 5: Antarmuka POS Kasir

**Tata Letak**
- Panel kiri: kategori menu + grid item
- Panel kanan: pesanan aktif (keranjang)
- Bar bawah: tombol pembayaran + total pesanan

**Pembuatan Pesanan**
- Tap item untuk tambah ke keranjang
- Tekan lama atau swipe untuk sesuaikan jumlah
- Tambah catatan pesanan per item (misal: "tanpa gula")
- Tetapkan ke meja atau tandai sebagai take-away

**Pemrosesan Pembayaran**
- Pilih metode: QRIS / Tunai / Transfer Bank
- Tunai: input uang diterima → sistem tampilkan kembalian
- QRIS: tampilkan QR dinamis di layar atau kirim ke customer
- Transfer Bank: input nomor referensi
- Pembayaran selesai → trigger cetak struk

**Cetak Struk**
- Format ESC/POS
- Isi: nama merchant, meja, item, subtotal, diskon, pajak, grand total, metode pembayaran, tanggal/waktu, nama kasir
- Pesan footer yang dapat dikonfigurasi (misal: "Terima kasih sudah berkunjung!")

**Antrean Pesanan**
- Tampilan daftar pesanan aktif diurutkan berdasarkan waktu
- Tombol update status per baris pesanan

---

### Modul 6: Dashboard Analytics (Owner)

**Kartu Overview** (snapshot hari ini)
- Total Pendapatan
- Total Pesanan
- Rata-rata Nilai Pesanan (AOV)
- Customer Baru Hari Ini

**Grafik**
- Tren pendapatan: per hari/minggu/bulan (line chart)
- Tren volume pesanan (bar chart)
- Breakdown metode pembayaran (pie chart)

**Item Terlaris**
- Top 10 item berdasarkan jumlah terjual (dengan foto)
- Top 10 item berdasarkan kontribusi pendapatan

**Insight Pelanggan**
- Total customer unik (yang terdaftar via OTP)
- Rasio customer baru vs. kembali
- Top 10 customer berdasarkan frekuensi kunjungan
- Detail per customer: total pesanan, total belanja, kunjungan terakhir, item yang sering dipesan

**Laporan**
- Filter rentang tanggal
- Ekspor sebagai CSV / PDF

---

### Modul 7: Mesin Promosi

**Buat Promosi**
- Nama, deskripsi
- Jenis: Diskon % / Nominal Tetap / Bundling
- Berlaku untuk: Semua item / Kategori terpilih / Item terpilih
- Nilai diskon
- Minimum pesanan (opsional)
- Berlaku dari / sampai tanggal
- Maks total penggunaan (opsional) / Maks per customer (opsional)
- Target: Semua customer / Segmen customer tertentu

**Segmen Customer**
- Nama segmen + aturan kondisi:
  - "Memesan item X setidaknya N kali dalam D hari terakhir"
  - "Total belanja ≥ Rp X dalam D hari terakhir"
  - "Tidak berkunjung dalam D hari terakhir" (re-engagement)
- Segmen diperbarui otomatis setiap malam

**Tampilan Promosi**
- Promo aktif ditampilkan di halaman checkout customer
- Kasir dapat melihat dan menerapkan promo secara manual via kode promo

---

### Modul 8: Dashboard Super Admin

- Daftar merchant: nama, paket, status, tanggal bergabung, transaksi terakhir
- Detail merchant: info subscription, pendapatan (total transaksi), kontak
- Manajemen subscription: perpanjang, nonaktifkan, ganti paket
- Metrik platform:
  - Total merchant aktif
  - Total transaksi (seluruh platform)
  - MRR / ARR
  - Tingkat churn

---

### Modul 9: Subscription & Penagihan

- Paket ditampilkan di halaman registrasi dan pengaturan akun
- Integrasi penagihan Stripe/Midtrans untuk pembayaran subscription
- Status subscription: TRIAL / ACTIVE / EXPIRED / CANCELLED
- Email pengingat otomatis: 7 hari sebelum kedaluwarsa, pada tanggal kedaluwarsa
- Download invoice per periode tagihan
- **Model biaya add-on outlet**: Setiap cabang tambahan (di luar 1 outlet default) dikenakan biaya bulanan tambahan
- Tagihan merchant mencakup: biaya subscription dasar + biaya add-on (jumlah outlet aktif × harga per outlet)
- **Semua harga dikontrol oleh Super Admin** melalui dashboard manajemen harga platform
- Merchant dapat melihat rincian tagihan (breakdown biaya) namun tidak dapat mengubah harga

---

## 5. Panduan UI/UX

- **Framework**: React.js (web app) dengan desain responsif mobile-first
- **Bahasa**: Bahasa Indonesia (utama), Inggris (sekunder/admin)
- **Sistem Warna**: Merchant dapat mengatur warna brand (primary) — ditampilkan di halaman pemesanan customer; dashboard admin menggunakan tema netral platform
- **Tipografi**: Inter / Poppins (Google Fonts)
- **Aksesibilitas**: Kepatuhan WCAG 2.1 AA (rasio kontras, target sentuh ≥ 44px)
- **Antarmuka POS**: Dirancang untuk tablet landscape (1024×768 baseline), touch-first
- **Halaman Customer**: Dirancang untuk mobile portrait (baseline 375px)
- **Mode Gelap**: Opsional (Post-MVP)

---

## 6. Metrik Sukses

| Metrik | Target (3 bulan setelah launch) |
|---|---|
| Jumlah merchant aktif | ≥ 20 |
| Pesanan diproses/bulan | ≥ 5.000 |
| Persentase pesanan via QR | ≥ 40% dari total pesanan |
| Tingkat registrasi OTP customer | ≥ 60% dari pengunjung unik |
| Tingkat redemption promo | ≥ 15% |
| Rata-rata waktu sesi kasir | < 2 menit per transaksi |
| Uptime platform | ≥ 99,5% |

---

## 7. Rencana Rilis

| Rilis | Target Tanggal | Fitur Utama |
|---|---|---|
| **Alpha (Internal)** | Bulan 3 | Core POS, Menu, QR Ordering, pembayaran Tunai |
| **Beta (Merchant Pilot)** | Bulan 5 | QRIS, Analytics Dasar, Dashboard Owner |
| **MVP GA** | Bulan 6 | Fitur MVP lengkap, penagihan Subscription |
| **v1.1** | Bulan 8 | Promo Engine, Segmen Customer |
| **v1.2** | Bulan 10 | Penagihan PAYG, Multi-outlet, Laporan Lanjutan |
| **v2.0** | Bulan 14 | Aplikasi Mobile Native, Poin Loyalitas, KDS |

---

## 8. Pertanyaan Terbuka

> Perbarui bagian ini saat keputusan sudah diambil.

- [ ] Payment gateway mana? Midtrans vs Xendit — perlu perbandingan komersial
- [ ] Penyedia SMS OTP — biaya per SMS di Indonesia? (Zenziva ~Rp 200/SMS)
- [ ] Database self-hosted atau managed? → Sementara: managed PlanetScale / Supabase
- [ ] Protokol print: direct USB-ESC/POS vs layanan cloud print?
- [ ] Apakah kita mendukung tablet POS Windows atau Android saja untuk kasir?
- [ ] Persentase harga PAYG: perlu pemodelan P&L sebelum implementasi

---

*— Akhir PRD —*
