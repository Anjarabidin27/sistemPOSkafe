# 📋 Smart POS & Customer Engagement System
## Master Capstone Index

> **Proyek**: Smart POS & Customer Engagement System (SaaS untuk Kafe/Restoran)  
> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: 🟡 Fase Perencanaan  

---

## 🗂️ Daftar Dokumen

| # | Dokumen | Keterangan | Status |
|---|---|---|---|
| 0 | [task.md](./task.md) | Master task tracker & progress checklist | 🟡 Aktif |
| 1 | [01_business_logic.md](./01_business_logic.md) | Aturan domain: order lifecycle, payment flow, RBAC, logika promo | ✅ Draft Siap |
| 2 | [02_business_requirements.md](./02_business_requirements.md) | BRD: Stakeholder, kebutuhan fungsional & non-fungsional, batasan | ✅ Draft Siap |
| 3 | [03_prd.md](./03_prd.md) | PRD: Spesifikasi fitur per modul, persona, panduan UX, rencana rilis | ✅ Draft Siap |
| 4 | [04_user_stories.md](./04_user_stories.md) | User stories per epic dengan acceptance criteria | ✅ Draft Siap |
| 5 | [05_erd.md](./05_erd.md) | Entity Relationship Diagram (Mermaid + deskripsi entitas) | ✅ Draft Siap |
| 6 | [06_mvp_roadmap.md](./06_mvp_roadmap.md) | Ruang lingkup MVP, sprint plan, tech stack, strategi GTM, risk register | ✅ Draft Siap |

---

## 🔑 Ringkasan Proyek

**Apa yang kita bangun:**  
Platform POS SaaS berbasis cloud untuk kafe dan restoran di Indonesia yang menggabungkan:
1. **Sistem POS** — Antarmuka kasir untuk input pesanan & pemrosesan pembayaran
2. **QR Ordering** — Pelanggan scan, lihat menu, dan pesan dari meja (tanpa install app)
3. **Analytics** — Dashboard owner: penjualan, menu terlaris, data pelanggan
4. **Promo Engine** — Promosi personal berbasis perilaku pelanggan
5. **Super Admin** — Monitoring platform & manajemen subscription

**Model Bisnis:** Subscription SaaS (Bulanan / Triwulan / Tahunan) + opsi Pay-As-You-Go per transaksi

**Target MVP:** 6 bulan dari kickoff · Go-live dengan 2–3 merchant pilot

---

## 📝 Cara Mengupdate Dokumen

Semua dokumen ini adalah **living documents** — bisa diedit bebas oleh tim.

### Konvensi Pengeditan
- Tambahkan callout `> [!NOTE]` atau `> [!IMPORTANT]` saat ada perubahan signifikan
- Update nomor **Versi** di header dokumen (patch: `1.0.0 → 1.0.1` untuk edit kecil; minor: `1.0 → 1.1` untuk fitur baru)
- Tambahkan nama/inisial dan tanggal di samping perubahan besar: *(diedit oleh: [Nama], 2026-03-XX)*
- Saat keputusan di "Pertanyaan Terbuka" atau "Keputusan Terbuka" sudah ditetapkan, tandai `[x]` dengan hasil keputusannya

### Kepemilikan Dokumen
| Dokumen | Penanggung Jawab |
|---|---|
| Business Logic | Tech Lead + Product Owner |
| BRD | Product Owner + Business Analyst |
| PRD | Product Owner + Designer |
| User Stories | Product Owner + Tim Developer |
| ERD | Tech Lead + Backend Engineer |
| MVP Roadmap | Project Lead + Tech Lead |
| task.md | Project Lead (diupdate oleh seluruh tim) |

---

## 🚀 Langkah Selanjutnya (Aksi Segera)

1. **Tech Lead**: Review ERD dan konfirmasi keputusan tech stack dari `06_mvp_roadmap.md`
2. **Product Owner**: Isi pertanyaan terbuka di PRD (`03_prd.md` Bagian 8)
3. **Designer**: Mulai wireframe untuk Kasir POS, Customer Ordering App, Owner Dashboard
4. **Tim**: Jadwalkan rapat kickoff untuk menyepakati tujuan Sprint 1
5. **Founder**: Daftar akun merchant ke payment gateway (Midtrans atau Xendit) — proses 2–4 minggu
6. **Founder**: Daftar penyedia SMS OTP (Zenziva direkomendasikan untuk Indonesia)

---

## ⚠️ Keputusan Kritis yang Masih Perlu Ditentukan

> Selesaikan keputusan ini di `06_mvp_roadmap.md` sebelum development dimulai:

- [ ] **D-01** Framework backend: Laravel vs NestJS
- [ ] **D-02** Payment gateway: Midtrans vs Xendit
- [ ] **D-03** Real-time order updates: WebSocket vs polling
- [ ] **D-04** Hosting: DigitalOcean vs AWS vs GCP
- [ ] **D-05** Solusi cetak struk: Direct USB-ESC/POS vs QZ Tray

---

*Dokumen ini dibuat oleh Antigravity AI sebagai fondasi perencanaan awal. Update bebas — dokumen ini milik tim Anda.*
