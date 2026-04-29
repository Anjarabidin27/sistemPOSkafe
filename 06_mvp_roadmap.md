# Ruang Lingkup & Roadmap MVP
## Smart POS & Customer Engagement System

> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: Draft — Perlu Review Tim  
> **Target Launch MVP**: 6 bulan dari kickoff

---

## 1. Filosofi MVP

> *"Lakukan lebih sedikit hal, tapi lakukan dengan sangat baik."*

MVP harus menjawab satu pertanyaan inti: **Bisakah owner kafe dan stafnya memproses pesanan & pembayaran menggunakan sistem ini dalam 30 menit onboarding?**

Pertanyaan sekunder: **Apakah setidaknya 40% pelanggan lebih memilih pesan via QR daripada datang ke kasir?**

Semua hal lain adalah Post-MVP.

---

## 2. Ruang Lingkup Fitur MVP

### ✅ TERMASUK dalam MVP

| Fitur | Modul |
|---|---|
| Registrasi merchant & wizard onboarding | Auth & Tenant |
| Manajemen menu & kategori | Menu |
| Pendaftaran meja + pembuatan QR code | Meja |
| Antarmuka POS kasir (berbasis web, dioptimalkan untuk tablet) | POS |
| Pembayaran: Tunai + QRIS dinamis + Transfer Bank | Pembayaran |
| Cetak struk thermal (ESC/POS) | POS |
| Pemesanan QR customer (web app, tanpa install) | Aplikasi Customer |
| Login OTP customer (HP + SMS) | Auth |
| Manajemen antrean pesanan real-time | Pesanan |
| Dashboard penjualan owner (pendapatan hari ini, item teratas) | Analytics |
| Manajemen akun kasir oleh owner | RBAC |
| Manajemen subscription (3 paket) | Penagihan |
| Dashboard Super Admin (daftar merchant, manajemen paket) | Platform |
| Free trial 14 hari saat registrasi | Penagihan |

### ❌ DI LUAR MVP (Direncanakan untuk nanti)

| Fitur | Target Rilis |
|---|---|
| Promosi personal / mesin segmentasi | v1.1 |
| Penagihan PAYG / berbasis transaksi | v1.2 |
| Analytics perilaku customer lanjutan | v1.1 |
| Dukungan multi-outlet | v1.2 |
| Aplikasi mobile native (kasir / owner) | v2.0 |
| Kitchen Display System (KDS) | v2.0 |
| Manajemen inventori / stok | v2.0 |
| Sistem loyalitas / poin | v2.0 |
| Integrasi GoFood / GrabFood | v2.0 |
| Mode POS offline | v1.2 |

---

## 3. Rekomendasi Tech Stack

> [!IMPORTANT]
> Keputusan akhir tech stack harus dikonfirmasi oleh Tech Lead sebelum development dimulai. Saran di bawah ini adalah rekomendasi berdasarkan kapasitas tim dan kecepatan go-to-market.

| Layer | Rekomendasi | Alternatif |
|---|---|---|
| **Backend API** | Laravel 11 (PHP) | NestJS (TypeScript) |
| **Frontend Dashboard** | React + Vite + TypeScript | Next.js |
| **Aplikasi Pemesanan Customer** | React + Vite (PWA) | Next.js |
| **Database** | PostgreSQL | MySQL 8 |
| **Cache / Queue** | Redis + Laravel Queue | Redis + BullMQ |
| **Real-time** | Laravel Reverb / Pusher | Socket.io |
| **Object Storage** | Cloudflare R2 / AWS S3 | DigitalOcean Spaces |
| **Payment Gateway** | Midtrans atau Xendit | — |
| **SMS OTP** | Zenziva (IDR ~Rp 200/SMS) | Twilio |
| **Hosting** | DigitalOcean Managed Apps | AWS / GCP |
| **CI/CD** | GitHub Actions | GitLab CI |
| **Monitoring** | Sentry + UptimeRobot | Datadog |
| **Protokol Print** | ESC/POS (node-escpos atau TCPDF) | QZ Tray |

---

## 4. Gambaran Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────────┐
│                         Internet                             │
└────────────────┬─────────────────┬───────────────────────────┘
                 │                 │
    ┌────────────▼───────┐  ┌──────▼──────────────────┐
    │  Dashboard Owner/  │  │  Aplikasi Pemesanan QR  │
    │  Kasir (React)     │  │  Customer (React/PWA)   │
    └────────────┬───────┘  └──────┬──────────────────┘
                 │                 │
         ┌───────▼─────────────────▼──────┐
         │      API Gateway / CDN          │
         │     (Cloudflare / Nginx)        │
         └────────────────┬───────────────┘
                          │
              ┌───────────▼──────────────┐
              │       Backend API        │
              │   (Laravel REST API)     │
              │  Multi-tenant, RBAC      │
              └──┬──────────┬───────────┘
                 │          │
        ┌────────▼──┐  ┌────▼───────────┐
        │ PostgreSQL│  │ Redis (Cache/  │
        │ (Utama)   │  │ Queue/Session) │
        └───────────┘  └────────────────┘
                 │
        ┌────────▼──────────────┐
        │   Background Jobs     │
        │  (Queue Workers)      │
        │  - Pengiriman OTP     │
        │  - Refresh segmen     │
        │  - Pembuatan laporan  │
        └───────────────────────┘
```

---

## 5. Rencana Sprint (6 Bulan)

> Setiap sprint = 2 minggu. Tim 3–5 engineer.

### Sprint 1–2 (Minggu 1–4): Fondasi
- [ ] Setup proyek: monorepo atau repo terpisah, pipeline CI/CD
- [ ] Migrasi database: semua tabel MVP (dari ERD)
- [ ] Sistem auth: login Super Admin, registrasi Owner Merchant, login Kasir
- [ ] Middleware RBAC
- [ ] API onboarding merchant + UI wizard (dasar)
- [ ] CRUD menu & kategori (API + UI)

### Sprint 3–4 (Minggu 5–8): Core POS
- [ ] Manajemen meja + pembuatan QR
- [ ] Antarmuka POS kasir (grid menu + keranjang)
- [ ] API pembuatan pesanan
- [ ] Alur pembayaran tunai
- [ ] UI manajemen antrean pesanan
- [ ] Cetak struk ESC/POS (dasar)

### Sprint 5–6 (Minggu 9–12): Aplikasi QR Customer
- [ ] Web app pemesanan customer (masuk QR → menu → keranjang)
- [ ] Login OTP nomor HP (integrasi SMS)
- [ ] Pengiriman pesanan customer ke sistem pesanan yang ada
- [ ] Pembayaran QRIS dinamis (integrasi payment gateway)
- [ ] Opsi pembayaran transfer bank
- [ ] Halaman status pesanan real-time (fallback polling)

### Sprint 7–8 (Minggu 13–16): Analytics & Dashboard
- [ ] Dashboard penjualan owner: kartu pendapatan, grafik tren
- [ ] Laporan item terlaris
- [ ] Breakdown metode pembayaran
- [ ] Hitungan customer (baru vs. kembali)
- [ ] Ekspor laporan (CSV)

### Sprint 9–10 (Minggu 17–20): Subscription & Super Admin
- [ ] Manajemen paket subscription (Super Admin)
- [ ] Penegakan status subscription (read-only jika kedaluwarsa)
- [ ] Integrasi penagihan (Midtrans recurring atau manual)
- [ ] Daftar merchant Super Admin + dashboard monitoring
- [ ] Notifikasi email: trial hampir habis, subscription kedaluwarsa

### Sprint 11–12 (Minggu 21–24): Penyempurnaan, Pengujian & Launch
- [ ] QA end-to-end (semua alur pengguna)
- [ ] Pengujian hardware (printer, QRIS)
- [ ] Performance testing (load test API pesanan)
- [ ] Security audit (OTP, RBAC, pembayaran)
- [ ] Dokumentasi / pusat bantuan untuk onboarding merchant
- [ ] Deployment pilot dengan 1–2 merchant beta
- [ ] Perbaikan bug dari feedback beta
- [ ] **MVP Go-Live 🚀**

---

## 6. Struktur Tim

| Peran | Jumlah | Tanggung Jawab |
|---|---|---|
| Product Owner / Project Lead | 1 | Kebutuhan, prioritisasi, komunikasi stakeholder |
| Backend Engineer | 1–2 | API, database, queue, integrasi pembayaran |
| Frontend Engineer | 1–2 | Dashboard, antarmuka POS, aplikasi pemesanan customer |
| UI/UX Designer | 1 (paruh waktu) | Wireframe, design system, review UX |
| QA Engineer | 1 (paruh waktu) | Test case, regresi, UAT |

> [!TIP]
> Untuk tim yang lean, engineer Backend dan Frontend masing-masing dapat menangani tugas full-stack untuk modul yang menjadi tanggung jawab mereka, menggunakan kontrak API yang telah didefinisikan sebagai batas antarmuka.

---

## 7. Strategi Go-to-Market (GTM)

### Fase 1: Pilot (Bulan 6–7)
- Target: 2–3 kafe di kota yang sama (jaringan personal)
- Gratis (sebagai ganti feedback dan testimoni)
- Setup dan pelatihan langsung di tempat oleh founder

### Fase 2: Early Adopters (Bulan 8–10)
- Target: 20 kafe via referral + konten marketing Instagram/TikTok
- Tawarkan paket diskon 3 bulan (IDR 99K/bulan)
- Buat konten: "Cara digitalisasi warung kamu dalam 30 menit"

### Fase 3: Skala (Bulan 11+)
- Iklan berbayar (Google & Meta) yang menargetkan pemilik kafe/resto di kota Tier 1–2
- Program reseller: tawarkan bagi hasil kepada freelancer IT lokal yang onboarding merchant
- Kemitraan dengan distributor peralatan kafe (vendor printer, distributor tablet)

---

## 8. Register Risiko

| # | Risiko | Probabilitas | Dampak | Mitigasi |
|---|---|---|---|---|
| R-01 | Keterlambatan persetujuan payment gateway | Sedang | Tinggi | Daftar ke Midtrans/Xendit lebih awal (proses 2–4 minggu) |
| R-02 | Kegagalan pengiriman OTP di sebagian area | Sedang | Sedang | Tambahkan fallback: OTP via WhatsApp (Fonnte/WABLAS) |
| R-03 | Kompatibilitas ESC/POS bervariasi per merek printer | Tinggi | Sedang | Uji dengan 3 printer populer di Indonesia |
| R-04 | Adopsi merchant lebih lambat dari perkiraan | Sedang | Tinggi | Tawarkan free trial yang diperpanjang; tambahkan mode demo |
| R-05 | Keterlambatan webhook QRIS menyebabkan masalah UX | Rendah | Tinggi | Implementasi polling status pembayaran + fallback konfirmasi manual |
| R-06 | Engineer kunci meninggalkan proyek di tengah jalan | Rendah | Tinggi | Dokumentasikan semua keputusan arsitektur; pair programming |
| R-07 | Scope creep dari stakeholder | Sedang | Sedang | MVP freeze ketat setelah Sprint 4; backlog untuk fitur masa depan |

---

## 9. Metrik Sukses (6 Bulan Setelah Launch)

| Metrik | Target |
|---|---|
| Merchant berbayar aktif | ≥ 20 |
| Tingkat konversi free trial | ≥ 30% |
| Pesanan yang diproses via platform | ≥ 5.000/bulan |
| % pesanan via QR self-ordering | ≥ 40% |
| Tingkat registrasi OTP customer | ≥ 60% |
| Uptime platform | ≥ 99,5% |
| MRR (Monthly Recurring Revenue) | ≥ IDR 10 juta |
| NPS (Net Promoter Score) | ≥ 40 |

---

## 10. Keputusan Terbuka (Diselesaikan oleh Tim)

> Perbarui bagian ini saat keputusan sudah diambil.

| # | Keputusan | Pilihan | Deadline |
|---|---|---|---|
| D-01 | Framework backend: Laravel vs NestJS | Laravel (dev lebih cepat) / NestJS (type safety TS) | Sprint 1 Hari 1 |
| D-02 | Payment gateway: Midtrans vs Xendit | Perlu perbandingan biaya | Sebelum Sprint 5 |
| D-03 | Real-time pesanan: Pusher vs Reverb vs polling | Polling (MVP lebih simpel) / WS (UX lebih baik) | Sprint 3 |
| D-04 | Hosting: DigitalOcean vs AWS vs GCP | Biaya + keakraban tim | Sprint 1 |
| D-05 | Solusi print: USB langsung vs QZ Tray vs cloud print | Uji di Sprint 3 | Sprint 4 |
| D-06 | Persentase PAYG: 0,5%, 1%, 1,5% per transaksi | Perlu pemodelan P&L | Bulan 8 |

---

*— Akhir Ruang Lingkup & Roadmap MVP —*
