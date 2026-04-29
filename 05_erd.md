# Entity Relationship Diagram (ERD)
## Smart POS & Customer Engagement System

> **Versi**: 1.0.0  
> **Tanggal**: 2026-03-10  
> **Status**: Draft  

> [!NOTE]
> ERD ini mencerminkan skema MVP. Perluasan post-MVP (multi-outlet, poin loyalitas, inventori) akan memerlukan migrasi skema yang bersifat tambahan (additive).

---

## Diagram ERD (Mermaid)

```mermaid
erDiagram
    MERCHANTS {
        uuid id PK
        string name
        string slug UK
        string legal_name
        string logo_url
        string address
        string phone
        string email
        string brand_color
        string timezone
        enum status "active|inactive|trial"
        timestamp created_at
        timestamp updated_at
    }

    SUBSCRIPTION_PLANS {
        uuid id PK
        string name
        enum billing_cycle "monthly|quarterly|annual"
        decimal price
        json features
        boolean is_active
        timestamp created_at
    }

    MERCHANT_SUBSCRIPTIONS {
        uuid id PK
        uuid merchant_id FK
        uuid plan_id FK
        enum status "trial|active|expired|cancelled"
        timestamp starts_at
        timestamp expires_at
        timestamp cancelled_at
        string payment_reference
        timestamp created_at
    }

    OUTLETS {
        uuid id PK
        uuid merchant_id FK
        string name
        string address
        string phone
        boolean is_primary
        enum status "active|inactive"
        timestamp activated_at
        timestamp deactivated_at
        timestamp created_at
        timestamp updated_at
    }

    OUTLET_ADDONS {
        uuid id PK
        uuid merchant_id FK
        uuid outlet_id FK
        uuid subscription_id FK
        decimal monthly_fee
        enum status "active|cancelled"
        timestamp starts_at
        timestamp ends_at
        timestamp created_at
    }

    PLATFORM_PRICING {
        uuid id PK
        string key
        string label
        decimal value
        string currency
        string notes
        uuid updated_by FK
        timestamp updated_at
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid merchant_id FK
        string name
        string email UK
        string password_hash
        enum role "super_admin|owner|kasir"
        boolean is_active
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMERS {
        uuid id PK
        uuid merchant_id FK
        string phone_number
        string name
        string email
        timestamp last_visit_at
        int total_orders
        decimal total_spend
        timestamp created_at
        timestamp updated_at
    }

    TABLES {
        uuid id PK
        uuid merchant_id FK
        string table_number
        int capacity
        string qr_code_url
        string qr_token UK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        uuid id PK
        uuid merchant_id FK
        string name
        string icon
        string color
        int sort_order
        boolean is_active
        timestamp created_at
    }

    MENU_ITEMS {
        uuid id PK
        uuid merchant_id FK
        uuid category_id FK
        string name
        text description
        decimal price
        string photo_url
        json labels
        boolean is_available
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    ORDERS {
        uuid id PK
        uuid merchant_id FK
        uuid table_id FK
        uuid customer_id FK
        uuid kasir_id FK
        string order_number UK
        enum order_type "dine_in|takeaway"
        enum status "created|confirmed|preparing|ready|completed|cancelled"
        decimal subtotal
        decimal discount_amount
        decimal tax_amount
        decimal grand_total
        uuid promotion_id FK
        string notes
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid menu_item_id FK
        string item_name_snapshot
        decimal item_price_snapshot
        int quantity
        string notes
        decimal subtotal
        timestamp created_at
    }

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        enum method "cash|qris|bank_transfer"
        enum status "pending|completed|expired|failed"
        decimal amount
        decimal cash_received
        decimal change_amount
        string gateway_reference
        string gateway_qr_url
        timestamp paid_at
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    OTP_SESSIONS {
        uuid id PK
        string phone_number
        uuid merchant_id FK
        string otp_code
        int attempt_count
        boolean is_verified
        timestamp expires_at
        timestamp created_at
    }

    PROMOTIONS {
        uuid id PK
        uuid merchant_id FK
        string name
        text description
        enum type "percentage|fixed_amount|bundle"
        decimal discount_value
        decimal minimum_order_amount
        int max_total_uses
        int max_per_customer
        json applicable_item_ids
        boolean apply_to_all_items
        enum target "all|segment"
        enum status "active|inactive|expired"
        timestamp starts_at
        timestamp ends_at
        timestamp created_at
        timestamp updated_at
    }

    CUSTOMER_SEGMENTS {
        uuid id PK
        uuid merchant_id FK
        string name
        json conditions
        int matched_customer_count
        timestamp last_calculated_at
        timestamp created_at
    }

    SEGMENT_PROMOTIONS {
        uuid segment_id FK
        uuid promotion_id FK
        timestamp created_at
    }

    SEGMENT_CUSTOMERS {
        uuid segment_id FK
        uuid customer_id FK
        timestamp added_at
    }

    PROMOTION_USAGES {
        uuid id PK
        uuid promotion_id FK
        uuid order_id FK
        uuid customer_id FK
        decimal discount_applied
        timestamp used_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        uuid merchant_id FK
        string action
        string entity_type
        uuid entity_id
        json old_values
        json new_values
        string ip_address
        timestamp created_at
    }

    MERCHANTS ||--o{ USERS : "memiliki"
    MERCHANTS ||--o{ CUSTOMERS : "memiliki"
    MERCHANTS ||--o{ OUTLETS : "memiliki"
    MERCHANTS ||--o{ TABLES : "memiliki"
    MERCHANTS ||--o{ CATEGORIES : "memiliki"
    MERCHANTS ||--o{ MENU_ITEMS : "memiliki"
    MERCHANTS ||--o{ ORDERS : "memiliki"
    MERCHANTS ||--o{ PROMOTIONS : "memiliki"
    MERCHANTS ||--o{ CUSTOMER_SEGMENTS : "memiliki"
    MERCHANTS ||--|| MERCHANT_SUBSCRIPTIONS : "berlangganan"
    SUBSCRIPTION_PLANS ||--o{ MERCHANT_SUBSCRIPTIONS : "mendefinisikan"
    OUTLETS ||--o{ OUTLET_ADDONS : "dikenai biaya via"
    MERCHANT_SUBSCRIPTIONS ||--o{ OUTLET_ADDONS : "terhubung ke"
    TABLES ||--o{ ORDERS : "terhubung dengan"
    CUSTOMERS ||--o{ ORDERS : "membuat"
    USERS ||--o{ ORDERS : "memproses sebagai kasir"
    ORDERS ||--o{ ORDER_ITEMS : "berisi"
    ORDERS ||--|| PAYMENTS : "memiliki"
    ORDERS }o--|| PROMOTIONS : "menerapkan"
    MENU_ITEMS ||--o{ ORDER_ITEMS : "direferensikan dalam"
    CATEGORIES ||--o{ MENU_ITEMS : "mengelompokkan"
    PROMOTIONS ||--o{ PROMOTION_USAGES : "dilacak via"
    CUSTOMER_SEGMENTS ||--o{ SEGMENT_PROMOTIONS : "terhubung dengan"
    PROMOTIONS ||--o{ SEGMENT_PROMOTIONS : "ditargetkan oleh"
    CUSTOMER_SEGMENTS ||--o{ SEGMENT_CUSTOMERS : "berisi"
    CUSTOMERS ||--o{ SEGMENT_CUSTOMERS : "anggota dari"
    CUSTOMERS ||--o{ PROMOTION_USAGES : "menggunakan"
    USERS ||--o{ AUDIT_LOGS : "menghasilkan"
    USERS ||--o{ PLATFORM_PRICING : "mengubah (super admin)"
```

---

## Deskripsi Entitas

### `merchants`
Entitas root untuk multi-tenancy. Setiap entitas lain (kecuali `subscription_plans`, pengguna `super_admin`) di-scope kepada `merchant_id`.

---

### `subscription_plans`
Paket yang didefinisikan oleh platform (misal: Starter, Growth, Pro). Dibuat oleh Super Admin. Tidak spesifik per tenant.

---

### `merchant_subscriptions`
Melacak siklus hidup subscription per merchant: trial → active → expired. Satu subscription aktif per merchant pada satu waktu.

---

### `outlets`
Mewakili setiap lokasi fisik (outlet/cabang) milik merchant. Setiap merchant secara default memiliki **1 outlet primary** yang dibuat saat onboarding. Outlet tambahan dibuat saat merchant mengajukan pembukaan cabang baru. `is_primary = true` menandai outlet utama.

---

### `outlet_addons`
Mencatat tagihan biaya tambahan per outlet non-primary. Setiap outlet ke-2, ke-3, dst. menghasilkan satu record `outlet_addons` yang aktif. `monthly_fee` di-snapshot dari `PLATFORM_PRICING` saat outlet diaktifkan (mengunci harga agar tidak berubah di tengah siklus). Record ini dinonaktifkan saat outlet ditutup.

---

### `platform_pricing`
Tabel konfigurasi harga platform yang **hanya dapat diubah oleh Super Admin**. Menyimpan semua variabel harga sebagai key-value, contoh:
- `subscription_starter_monthly` = Rp 150.000
- `outlet_addon_monthly` = Rp 75.000
- `payg_fee_percentage` = 1.0

Semua pembayaran merchant mengalir ke platform (Super Admin/developer). Merchant hanya bisa melihat harga, tidak bisa mengubahnya.

---

### `users`
Semua login manusia: Super Admin, Owner, Kasir. `merchant_id` bernilai NULL untuk Super Admin. Penegakan role via kolom enum `role`.

---

### `customers`
Profil customer terdaftar per merchant. Diidentifikasi dengan nomor HP + scope merchant. Satu customer dapat ada di beberapa merchant (record `customer_id` berbeda per merchant, nomor HP sama).

---

### `tables`
Meja fisik di restoran. Setiap meja memiliki QR token unik yang digunakan dalam URL QR code.

---

### `categories` & `menu_items`
Struktur menu. Item di-scope ke merchant. `labels` adalah array JSON (misal: `["best_seller", "new"]`). `item_name_snapshot` dan `item_price_snapshot` di `order_items` menyimpan harga/nama historis pada saat pemesanan.

---

### `orders` & `order_items`
Pesanan dengan item baris. `kasir_id` dapat bernilai null (untuk pesanan yang dibuat oleh customer via QR tanpa keterlibatan kasir). `customer_id` dapat bernilai null untuk customer walk-in tunai yang tidak login.

---

### `payments`
Satu record pembayaran per pesanan. Mendukung field payment gateway QRIS (`gateway_reference`, `gateway_qr_url`). `cash_received` dan `change_amount` hanya relevan untuk metode tunai.

---

### `promotions`
Aturan promosi. `applicable_item_ids` adalah array JSON dari `menu_item_id`; jika `apply_to_all_items = true`, field ini diabaikan.

---

### `customer_segments` & `segment_customers`
Definisi segmen dengan aturan kondisi JSON. `segment_customers` adalah tabel keanggotaan yang telah dihitung sebelumnya, diperbarui nightly oleh background job.

---

### `segment_promotions`
Many-to-many: satu promosi dapat menargetkan beberapa segmen; satu segmen dapat memiliki beberapa promosi.

---

### `promotion_usages`
Melacak setiap kali promosi digunakan (tingkat pesanan), memungkinkan batas penggunaan per customer.

---

### `audit_logs`
Catatan permanen dari semua mutasi data untuk kepatuhan dan debugging.

---

## Keputusan Desain Utama

| Keputusan | Alasan |
|---|---|
| UUID (bukan integer) sebagai primary key | Aman untuk sistem multi-tenant terdistribusi; mencegah serangan enumerasi ID |
| `merchant_id` pada setiap entitas | Menegakkan isolasi tenant di tingkat query database |
| Snapshot harga pada item pesanan | Menjaga harga saat pesanan dibuat meskipun harga menu berubah |
| JSON untuk `labels`, `conditions`, `features` | Metadata fleksibel tanpa perubahan skema; dapat diterima untuk field yang tidak diindeks |
| Tabel `payments` terpisah | Memisahkan siklus hidup pembayaran dari siklus hidup pesanan; lebih mudah menambah metode pembayaran |
| `otp_sessions` terpisah dari `customers` | OTP bersifat ephemeral/sensitif keamanan; jauhkan dari profil customer yang berumur panjang |

---

*— Akhir ERD —*
