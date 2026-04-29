# Dokumen Business Logic
## Smart POS & Customer Engagement System

> **Versi Dokumen**: 1.0.0  
> **Terakhir Diperbarui**: 2026-03-10  
> **Status**: Draft — Terbuka untuk Review Tim  
> **Pengelola**: [Nama Anda / Tim]

---

## 1. Gambaran Umum

Dokumen ini mendefinisikan aturan bisnis inti, logika domain, dan alur keputusan yang mengatur Smart POS & Customer Engagement System. Dokumen ini menjadi referensi utama bagi developer, QA, dan tim produk untuk memastikan perilaku sistem yang konsisten di seluruh platform.

---

## 2. Model Multi-Tenancy

- Platform ini adalah sistem **multi-tenant SaaS** di mana setiap **Merchant** (kafe/restoran) beroperasi sebagai tenant yang terisolasi.
- Setiap tenant memiliki data sendiri: pengguna, menu, meja, pesanan, pelanggan, promosi, dan data analitik.
- Data antar tenant **sepenuhnya terisolasi** — satu merchant tidak dapat mengakses data merchant lain.
- **Super Admin** (pemilik platform) memiliki akses monitoring read-only lintas semua tenant.
- Isolasi tenant diterapkan di lapisan aplikasi melalui scoping `merchant_id` pada semua query.

---

## 3. Role-Based Access Control (RBAC)

| Role | Konteks | Izin |
|---|---|---|
| **Super Admin** | Seluruh platform | Monitoring semua merchant, kelola subscription, lihat analytics platform |
| **Owner / Admin** | Per Merchant | Akses penuh: menu, promo, laporan, data pelanggan, manajemen staf |
| **Kasir** | Per Merchant | Operasi POS: buat pesanan, proses pembayaran, cetak struk |
| **Customer** | Per Merchant | Lihat menu (publik), buat pesanan (setelah login OTP), bayar via QRIS |

**Aturan:**
- Seorang `Owner` dapat membuat dan menonaktifkan akun `Kasir` dalam merchant-nya.
- `Kasir` tidak dapat mengakses analytics, promosi, atau data pelanggan.
- `Customer` dibatasi pada merchant tempat mereka memesan (melalui link QR code).
- Pengguna tidak dapat memiliki beberapa role sekaligus (kecuali `Owner` yang juga bisa bertindak sebagai `Kasir`).

---

## 4. Manajemen Menu

- Menu milik `Merchant` dan dikelompokkan berdasarkan `Category` (misal: Minuman, Makanan, Snack).
- Setiap item menu memiliki: nama, deskripsi, harga, foto, status ketersediaan, dan kategori.
- Item menu dapat diatur sebagai **tersedia** atau **tidak tersedia** (misal: habis terjual).
- **Perubahan harga** berlaku langsung untuk pesanan baru; pesanan yang sudah ada (status pending) tetap menggunakan harga asli saat pesanan dibuat.
- Item menu dapat diberi **label** (misal: Best Seller, New, Spicy) untuk keperluan tampilan.

---

## 5. Sistem QR Code & Meja

- Setiap meja fisik didaftarkan dalam sistem dengan `table_id` yang unik.
- **QR Code** dibuat per meja, mengandung URL: `https://app.domain.com/{merchant_slug}/table/{table_id}`.
- Scan QR code membuka **Customer Ordering Web App** di browser — tanpa perlu install aplikasi.
- QR code bersifat statis per meja secara default; bisa di-regenerate jika dikompromikan.
- Beberapa pelanggan di meja yang sama dapat scan dan memesan dari sesi yang sama (multi-device per meja).

---

## 6. Autentikasi Customer

- Pelanggan autentikasi via **Nomor HP + OTP** (One-Time Password via SMS).
- OTP berlaku selama **5 menit** dan dapat dikirim ulang setelah **60 detik**.
- Setelah verifikasi OTP berhasil, session token diterbitkan (berlaku selama kunjungan / TTL yang dapat dikonfigurasi).
- Melihat-lihat menu (browsing) tanpa login diperbolehkan, namun **memesan memerlukan login**.
- Jika nomor HP yang sama digunakan di merchant berbeda, sistem membuat **profil Customer per-merchant** yang terhubung ke identitas nomor HP yang sama.

---

## 7. Siklus Hidup Pesanan (Order Lifecycle)

```
CREATED → CONFIRMED → PREPARING → READY → COMPLETED
                                         ↘ CANCELLED
```

| Status | Keterangan | Yang Memicu |
|---|---|---|
| `CREATED` | Pesanan dibuat oleh pelanggan atau kasir | Customer / Kasir |
| `CONFIRMED` | Pesanan diterima oleh dapur/kasir | Kasir (manual atau otomatis) |
| `PREPARING` | Dapur sedang menyiapkan pesanan | Kasir / Staf Dapur |
| `READY` | Pesanan siap diambil/disajikan | Kasir / Staf Dapur |
| `COMPLETED` | Pesanan diantar & pembayaran selesai | Kasir |
| `CANCELLED` | Pesanan dibatalkan sebelum selesai | Owner / Kasir |

**Aturan:**
- Pesanan hanya dapat dibatalkan jika statusnya `CREATED` atau `CONFIRMED`.
- Setelah `PREPARING`, pembatalan memerlukan persetujuan Owner/Admin.
- Pesanan yang sudah `COMPLETED` tidak dapat dimodifikasi; pesanan baru harus dibuat untuk koreksi.
- Setiap pesanan mencatat: `merchant_id`, `table_id` (jika via QR), `customer_id`, `kasir_id`, daftar item, subtotal, diskon, pajak, grand total, metode pembayaran, status pembayaran.

---

## 8. Alur Pembayaran

### 8.1 QRIS (Dinamis)
- Sistem membuat **QRIS dinamis** per transaksi dengan jumlah yang tepat tertanam di dalamnya.
- Pelanggan scan QRIS dengan ponsel, jumlah sudah terisi otomatis.
- Konfirmasi pembayaran diterima via **webhook callback** dari payment gateway.
- Status pesanan berubah ke `COMPLETED` setelah pembayaran dikonfirmasi.
- Batas waktu: jika tidak dibayar dalam **15 menit**, QRIS kedaluwarsa dan pesanan berubah ke `PAYMENT_EXPIRED`.

### 8.2 Tunai (Cash)
- Kasir memasukkan jumlah uang tunai yang diterima.
- Sistem menghitung kembalian.
- Pembayaran langsung ditandai selesai oleh tindakan kasir.

### 8.3 Transfer Bank
- Kasir mencatat nomor referensi transfer sebagai bukti.
- Pembayaran ditandai `PENDING_VERIFICATION` sampai kasir mengkonfirmasi penerimaan.

### 8.4 Aturan Umum
- Sebuah pesanan harus memiliki tepat **satu metode pembayaran**.
- Pembayaran sebagian (partial payment) **tidak didukung** di MVP.
- Refund ditangani secara manual di luar sistem pada MVP (dicatat sebagai catatan pada pesanan).

---

## 9. Logika Promosi & Diskon

### 9.1 Jenis Promosi

| Jenis | Keterangan |
|---|---|
| **Diskon Persentase** | Diskon X% dari total pesanan atau item tertentu |
| **Diskon Nominal Tetap** | Potongan nominal Rp tetap |
| **Promo Bundling** | Beli item A + B = harga spesial |
| **Targeted (Personal)** | Promo hanya terlihat oleh segmen pelanggan tertentu |

### 9.2 Aturan Promo
- Promo memiliki: tanggal mulai, tanggal berakhir, item yang berlaku atau semua item, jenis diskon, nilai diskon, minimum pesanan (opsional), batas penggunaan (opsional per pelanggan).
- Promosi dapat **ditargetkan**: ditetapkan untuk segmen pelanggan tertentu berdasarkan perilaku pembelian.
- Saat checkout, sistem otomatis menerapkan **promo terbaik yang berlaku** untuk pelanggan, atau memperbolehkan input kode promo manual.
- Beberapa promo **tidak dapat digabungkan** di MVP (hanya satu promo per pesanan).
- Kedaluwarsa promo diterapkan pada saat pembuatan pesanan.

### 9.3 Targeting Berbasis Perilaku
- Sistem melacak riwayat pembelian setiap pelanggan per merchant.
- Owner dapat mendefinisikan **Segmen Pelanggan** (misal: "Pembeli Latte Setia" = pelanggan yang memesan latte ≥ 3 kali dalam 30 hari terakhir).
- Promosi dapat ditetapkan ke segmen tertentu.
- Saat pelanggan dari segmen tersebut login, promo yang berlaku ditampilkan di halaman pemesanan.

---

## 10. Analytics & Pelaporan

- **Laporan Penjualan**: harian, mingguan, bulanan, rentang tanggal kustom.
- **Item Terlaris**: diurutkan berdasarkan jumlah terjual dan berdasarkan pendapatan.
- **Ringkasan Pendapatan**: pendapatan kotor, pendapatan bersih (setelah diskon), pajak yang dikumpulkan.
- **Insight Pelanggan**: pelanggan baru vs. kembali, frekuensi kunjungan, rata-rata nilai pesanan (AOV).
- **Efektivitas Promosi**: tingkat penggunaan, dampak pendapatan per promo.
- Semua analytics **di-scope per merchant** dan diperbarui secara near real-time (polling atau event-driven).

---

## 11. Subscription & Penagihan (Model SaaS)

### 11.1 Paket Subscription
| Paket | Siklus Tagihan | Keterangan |
|---|---|---|
| Starter | Bulanan | Terbatas **1 outlet**, maks 50 meja, analytics dasar |
| Growth | Bulanan/Triwulan | Hingga **3 outlet**, analytics lengkap, promo engine |
| Pro | Bulanan/Tahunan | Outlet tak terbatas, prioritas support, akses API |

### 11.2 Biaya Tambahan per Cabang (Add-on Outlet)
- **Setiap subscription dasar mencakup 1 outlet** (lokasi utama).
- Jika merchant ingin membuka **cabang ke-2, ke-3, dst.**, dikenakan **biaya add-on per outlet per bulan** (nominal ditentukan oleh Super Admin).
- Biaya add-on outlet ditagih bersamaan dengan siklus tagihan subscription utama.
- Merchant yang menutup cabang dapat menonaktifkan outlet tersebut; biaya add-on berhenti di siklus tagihan berikutnya.
- Jumlah outlet yang dapat ditambahkan dibatasi oleh paket subscription aktif (misal: Starter tidak dapat menambah cabang).

### 11.3 Aturan Umum Subscription
- Merchant harus memiliki **subscription aktif** untuk memproses transaksi.
- Jika subscription kedaluwarsa, dashboard masuk mode **read-only** (pesanan baru tidak dapat diproses).
- Grace period 7 hari diberikan setelah kedaluwarsa sebelum lockout penuh.
- Upgrade paket berlaku segera; downgrade berlaku pada siklus tagihan berikutnya.

### 11.4 Pay-As-You-Go (Model Biaya per Transaksi)
- Sebagai alternatif subscription, merchant dapat memilih model **PAYG**.
- **Biaya layanan % per transaksi** dipotong/ditagih (misal: 0,5%–1,5% per pesanan).
- Penagihan dilakukan bulanan berdasarkan total volume transaksi.
- Merchant dapat beralih antara subscription dan PAYG di batas siklus tagihan.

### 11.5 Kontrol Harga oleh Super Admin
- **Semua harga platform** (paket subscription, biaya add-on outlet, tarif PAYG) **dikontrol sepenuhnya oleh Super Admin**.
- Super Admin dapat mengubah harga paket, biaya per cabang, dan tarif transaksi kapan saja melalui dashboard Super Admin.
- Perubahan harga berlaku untuk tagihan baru; merchant yang sudah aktif tidak dikenakan harga baru hingga siklus perpanjangan berikutnya (kecuali ada pemberitahuan khusus).
- **Seluruh uang pembayaran subscription dan add-on masuk ke rekening/akun platform (Super Admin/Developer)** — merchant tidak membayar satu sama lain.
- Super Admin dapat memberikan harga kustom (custom deal) ke merchant tertentu (misal: diskon khusus untuk merchant pilot).

---

## 12. Aturan Super Admin

- Super Admin dapat melihat namun **tidak memodifikasi** data operasional merchant (menu, pesanan, pelanggan).
- Super Admin dapat: mengaktifkan/menonaktifkan akun merchant, menyesuaikan tanggal subscription secara manual, melihat KPI platform.
- Super Admin tidak dapat memproses transaksi atas nama merchant.

---

## 13. Retensi Data

- Data pesanan disimpan tanpa batas waktu untuk kepatuhan.
- PII pelanggan (nomor HP) disimpan selama profil pelanggan aktif.
- Pelanggan dapat meminta penghapusan (right to be forgotten); sistem menganonimkan PII sambil menjaga catatan transaksi yang teragregasi.
- Data analytics teragregasi disimpan hingga 3 tahun.

---

*— Akhir Dokumen Business Logic —*
