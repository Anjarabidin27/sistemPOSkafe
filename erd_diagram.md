# ERD — Smart POS & Customer Engagement System
> **Versi:** 2.0 | **Tanggal:** 2026-04-10 | **21 Tabel**

---

## Cara Import ke Draw.io

1. Buka [draw.io](https://app.diagrams.net) atau Draw.io Desktop
2. **Extras → Edit Diagram**
3. Hapus semua isi → Paste XML dari bagian bawah file ini
4. Klik **OK** → diagram muncul dengan color-coded groups

---

## Mermaid ERD (Preview & Dokumentasi)

```mermaid
erDiagram

    %% ─── PLATFORM ─────────────────────────────────────────
    SUBSCRIPTION_PLANS {
        uuid    id              PK
        string  name
        string  slug            UK
        string  billing_cycle   "monthly|annual"
        decimal price
        json    features
        boolean is_active
    }

    PLATFORM_PRICING {
        uuid    id          PK
        string  key         UK
        string  label
        decimal value
        string  currency
        string  notes
        uuid    updated_by  FK
    }

    %% ─── MERCHANT ─────────────────────────────────────────
    MERCHANTS {
        uuid    id                  PK
        string  name
        string  slug                UK
        string  legal_name
        string  logo_url
        string  banner_url
        string  brand_color
        string  theme               "light|dark"
        json    app_customization
        string  timezone
        string  qris_merchant_id
        string  qris_api_key
        decimal tax_rate
        decimal service_rate
        boolean is_tax_enabled
        boolean is_service_enabled
        string  status              "active|inactive|trial"
        timestamp created_at
        timestamp updated_at
    }

    MERCHANT_SUBSCRIPTIONS {
        uuid    id                  PK
        uuid    merchant_id         FK
        uuid    plan_id             FK
        string  status              "trial|active|expired|cancelled"
        timestamp starts_at
        timestamp expires_at
        timestamp cancelled_at
        string  payment_reference
        timestamp created_at
    }

    OUTLETS {
        uuid    id              PK
        uuid    merchant_id     FK
        string  name
        string  address
        string  phone
        boolean is_primary
        string  status          "active|inactive"
        timestamp activated_at
        timestamp deactivated_at
        timestamp created_at
        timestamp updated_at
    }

    OUTLET_ADDONS {
        uuid    id              PK
        uuid    merchant_id     FK
        uuid    outlet_id       FK
        uuid    subscription_id FK
        decimal monthly_fee
        string  status          "active|cancelled"
        timestamp starts_at
        timestamp ends_at
        timestamp created_at
    }

    %% ─── AKSES ────────────────────────────────────────────
    USERS {
        uuid    id          PK
        uuid    merchant_id FK
        uuid    outlet_id   FK
        string  name
        string  email       UK
        string  password
        string  role        "super_admin|owner|kasir"
        boolean is_active
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
    }

    PERSONAL_ACCESS_TOKENS {
        bigint  id              PK
        string  tokenable_type
        uuid    tokenable_id
        string  name
        string  token           UK
        json    abilities
        timestamp last_used_at
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    %% ─── PELANGGAN ────────────────────────────────────────
    CUSTOMERS {
        uuid    id              PK
        uuid    merchant_id     FK
        string  phone_number
        string  name
        string  email
        string  customer_token
        int     loyalty_points
        timestamp last_visit_at
        int     total_orders
        decimal total_spend
        timestamp created_at
        timestamp updated_at
    }

    OTP_SESSIONS {
        uuid    id              PK
        uuid    merchant_id     FK
        string  phone_number
        string  otp_code
        int     attempt_count
        boolean is_verified
        timestamp expires_at
        timestamp created_at
    }

    LOYALTY_LOGS {
        uuid    id          PK
        uuid    customer_id FK
        uuid    merchant_id FK
        uuid    order_id    FK
        string  type        "earn|redeem"
        int     points
        string  description
        timestamp created_at
    }

    %% ─── MENU ─────────────────────────────────────────────
    CATEGORIES {
        uuid    id          PK
        uuid    merchant_id FK
        string  name
        string  icon
        string  color
        int     sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    MENU_ITEMS {
        uuid    id                  PK
        uuid    merchant_id         FK
        uuid    category_id         FK
        string  name
        text    description
        decimal price
        string  photo_url
        json    labels
        boolean is_available
        boolean track_stock
        decimal stock_quantity
        decimal low_stock_threshold
        int     sort_order
        timestamp created_at
        timestamp updated_at
    }

    %% ─── MEJA & QR ────────────────────────────────────────
    TABLES {
        uuid    id              PK
        uuid    merchant_id     FK
        string  table_number
        int     capacity
        string  qr_code_url
        string  qr_token        UK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    %% ─── TRANSAKSI ────────────────────────────────────────
    ORDERS {
        uuid    id              PK
        uuid    merchant_id     FK
        uuid    outlet_id       FK
        uuid    table_id        FK
        uuid    customer_id     FK
        uuid    kasir_id        FK
        uuid    promotion_id    FK
        string  order_number    UK
        string  order_type      "dine_in|takeaway"
        string  status          "created|confirmed|preparing|ready|completed|cancelled"
        decimal subtotal
        decimal discount_amount
        decimal service_charge
        decimal tax_amount
        decimal grand_total
        int     points_redeemed
        string  notes
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid    id                      PK
        uuid    order_id                FK
        uuid    menu_item_id            FK
        string  item_name_snapshot
        decimal item_price_snapshot
        int     quantity
        string  notes
        decimal subtotal
        timestamp created_at
    }

    PAYMENTS {
        uuid    id                  PK
        uuid    order_id            FK
        string  method              "cash|qris|bank_transfer"
        string  status              "pending|completed|expired|failed"
        decimal amount
        decimal cash_received
        decimal change_amount
        string  gateway_reference
        string  gateway_qr_url
        timestamp paid_at
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    %% ─── PROMOSI ──────────────────────────────────────────
    PROMOTIONS {
        uuid    id                      PK
        uuid    merchant_id             FK
        uuid    outlet_id               FK
        string  name
        text    description
        string  code
        string  type                    "percentage|fixed_amount|bundle"
        decimal discount_value
        decimal minimum_order_amount
        decimal max_discount_amount
        int     max_total_uses
        int     max_per_customer
        int     usage_count
        json    applicable_item_ids
        boolean apply_to_all_items
        string  target                  "all|segment"
        string  status                  "active|inactive|expired"
        timestamp starts_at
        timestamp ends_at
        timestamp created_at
        timestamp updated_at
    }

    PROMOTION_USAGES {
        uuid    id              PK
        uuid    promotion_id    FK
        uuid    order_id        FK
        uuid    customer_id     FK
        decimal discount_applied
        timestamp used_at
    }

    CUSTOMER_SEGMENTS {
        uuid    id                      PK
        uuid    merchant_id             FK
        string  name
        json    conditions
        int     matched_customer_count
        timestamp last_calculated_at
        timestamp created_at
        timestamp updated_at
    }

    SEGMENT_PROMOTIONS {
        uuid    segment_id      FK
        uuid    promotion_id    FK
        timestamp created_at
    }

    SEGMENT_CUSTOMERS {
        uuid    segment_id  FK
        uuid    customer_id FK
        timestamp added_at
    }

    %% ─── INVENTORI & KEUANGAN ─────────────────────────────
    INVENTORY_ITEMS {
        uuid    id              PK
        uuid    merchant_id     FK
        string  name
        string  unit
        decimal current_stock
        decimal minimum_stock
        decimal cost_per_unit
        timestamp created_at
        timestamp updated_at
    }

    EXPENSES {
        uuid    id              PK
        uuid    merchant_id     FK
        uuid    recorded_by     FK
        string  category
        string  description
        decimal amount
        string  receipt_url
        timestamp expense_date
        timestamp created_at
        timestamp updated_at
    }

    %% ─── KAS / SHIFT ──────────────────────────────────────
    CASH_REGISTERS {
        uuid    id                  PK
        uuid    merchant_id         FK
        uuid    outlet_id           FK
        uuid    opened_by           FK
        uuid    closed_by           FK
        decimal opening_balance
        decimal closing_balance
        decimal expected_cash
        decimal cash_difference
        string  status              "open|closed"
        timestamp opened_at
        timestamp closed_at
        timestamp created_at
        timestamp updated_at
    }

    CASH_REGISTER_LOGS {
        uuid    id          PK
        uuid    register_id FK
        uuid    user_id     FK
        string  type        "in|out|adjustment"
        decimal amount
        string  description
        timestamp created_at
    }

    %% ─── AUDIT ────────────────────────────────────────────
    AUDIT_LOGS {
        uuid    id              PK
        uuid    user_id         FK
        uuid    merchant_id     FK
        string  action
        string  entity_type
        uuid    entity_id
        json    old_values
        json    new_values
        string  ip_address
        timestamp created_at
    }

    %% ─── RELASI ───────────────────────────────────────────

    SUBSCRIPTION_PLANS      ||--o{ MERCHANT_SUBSCRIPTIONS  : "mendefinisikan"
    MERCHANTS               ||--o{ MERCHANT_SUBSCRIPTIONS  : "berlangganan"
    MERCHANTS               ||--o{ OUTLETS                 : "memiliki"
    MERCHANTS               ||--o{ USERS                   : "memiliki"
    MERCHANTS               ||--o{ CUSTOMERS               : "melayani"
    MERCHANTS               ||--o{ TABLES                  : "memiliki"
    MERCHANTS               ||--o{ CATEGORIES              : "memiliki"
    MERCHANTS               ||--o{ MENU_ITEMS              : "menjual"
    MERCHANTS               ||--o{ ORDERS                  : "menerima"
    MERCHANTS               ||--o{ PROMOTIONS              : "membuat"
    MERCHANTS               ||--o{ CUSTOMER_SEGMENTS       : "mendefinisikan"
    MERCHANTS               ||--o{ INVENTORY_ITEMS         : "mengelola"
    MERCHANTS               ||--o{ EXPENSES                : "mencatat"
    MERCHANTS               ||--o{ CASH_REGISTERS          : "mengoperasikan"

    OUTLETS                 ||--o{ OUTLET_ADDONS           : "ditagih via"
    OUTLETS                 ||--o{ ORDERS                  : "melayani"
    OUTLETS                 ||--o{ CASH_REGISTERS          : "mengoperasikan"
    MERCHANT_SUBSCRIPTIONS  ||--o{ OUTLET_ADDONS           : "terhubung ke"

    CATEGORIES              ||--o{ MENU_ITEMS              : "mengelompokkan"

    CUSTOMERS               ||--o{ OTP_SESSIONS            : "memverifikasi via"
    CUSTOMERS               ||--o{ ORDERS                  : "membuat"
    CUSTOMERS               ||--o{ LOYALTY_LOGS            : "mengumpulkan poin"
    CUSTOMERS               ||--o{ PROMOTION_USAGES        : "menggunakan"
    CUSTOMERS               ||--o{ SEGMENT_CUSTOMERS       : "termasuk dalam"

    TABLES                  ||--o{ ORDERS                  : "digunakan dalam"
    USERS                   ||--o{ ORDERS                  : "memproses (kasir)"
    PROMOTIONS              }o--o{ ORDERS                  : "diterapkan pada"
    ORDERS                  ||--o{ ORDER_ITEMS             : "berisi"
    ORDERS                  ||--o| PAYMENTS                : "dibayar via"
    ORDERS                  ||--o{ LOYALTY_LOGS            : "menghasilkan poin"
    MENU_ITEMS              ||--o{ ORDER_ITEMS             : "direferensikan"

    PROMOTIONS              ||--o{ PROMOTION_USAGES        : "dilacak via"
    PROMOTIONS              ||--o{ SEGMENT_PROMOTIONS      : "ditargetkan ke"
    CUSTOMER_SEGMENTS       ||--o{ SEGMENT_PROMOTIONS      : "menerima"
    CUSTOMER_SEGMENTS       ||--o{ SEGMENT_CUSTOMERS       : "berisi"

    CASH_REGISTERS          ||--o{ CASH_REGISTER_LOGS      : "mencatat transaksi"
    USERS                   ||--o{ CASH_REGISTERS          : "membuka/menutup"
    USERS                   ||--o{ CASH_REGISTER_LOGS      : "melakukan"
    USERS                   ||--o{ EXPENSES                : "mencatat"
    USERS                   ||--o{ AUDIT_LOGS              : "menghasilkan"
```

---

## Referensi Domain Tabel

| Domain | Warna Draw.io | Tabel |
|--------|--------------|-------|
| 🏢 Platform | Biru muda | `subscription_plans`, `platform_pricing` |
| 🏪 Merchant | Hijau muda | `merchants`, `merchant_subscriptions`, `outlets`, `outlet_addons` |
| 👤 Akses | Kuning muda | `users`, `personal_access_tokens` |
| 👥 Pelanggan | Oranye muda | `customers`, `otp_sessions`, `loyalty_logs` |
| 🍽️ Menu | Merah muda | `categories`, `menu_items` |
| 🪑 Meja & QR | Ungu muda | `tables` |
| 🛒 Transaksi | Ungu | `orders`, `order_items`, `payments` |
| 🎁 Promosi | Hijau | `promotions`, `promotion_usages`, `customer_segments`, `segment_promotions`, `segment_customers` |
| 📦 Inventori & Kas | Abu-abu | `inventory_items`, `expenses`, `cash_registers`, `cash_register_logs` |
| 🔍 Audit | Abu-abu | `audit_logs` |

---

## Draw.io XML — Copy-Paste Langsung

> **Cara import:** Draw.io → Extras → Edit Diagram → Paste XML → OK

```xml
<mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1654" pageHeight="1169" math="0" shadow="0">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- GROUP: PLATFORM -->
    <mxCell id="g1" value="🏢 PLATFORM" style="swimlane;fontStyle=1;fontSize=13;fillColor=#dae8fc;strokeColor=#6c8ebf;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="20" y="20" width="400" height="300" as="geometry"/>
    </mxCell>
    <mxCell id="t1" value="&lt;b&gt;SUBSCRIPTION_PLANS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;name : string&lt;br/&gt;slug : string UK&lt;br/&gt;billing_cycle : monthly|annual&lt;br/&gt;price : decimal&lt;br/&gt;features : json&lt;br/&gt;is_active : boolean" style="shape=table;startSize=30;fillColor=#dae8fc;strokeColor=#6c8ebf;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g1">
      <mxGeometry x="10" y="46" width="185" height="145" as="geometry"/>
    </mxCell>
    <mxCell id="t2" value="&lt;b&gt;PLATFORM_PRICING&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;key : string UK&lt;br/&gt;label : string&lt;br/&gt;value : decimal&lt;br/&gt;currency : string&lt;br/&gt;notes : string&lt;br/&gt;🔗 updated_by : uuid FK" style="shape=table;startSize=30;fillColor=#dae8fc;strokeColor=#6c8ebf;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g1">
      <mxGeometry x="205" y="46" width="185" height="145" as="geometry"/>
    </mxCell>

    <!-- GROUP: MERCHANT CORE -->
    <mxCell id="g2" value="🏪 MERCHANT CORE" style="swimlane;fontStyle=1;fontSize=13;fillColor=#d5e8d4;strokeColor=#82b366;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="440" y="20" width="820" height="460" as="geometry"/>
    </mxCell>
    <mxCell id="t3" value="&lt;b&gt;MERCHANTS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;name / slug UK&lt;br/&gt;legal_name&lt;br/&gt;logo_url / banner_url&lt;br/&gt;brand_color / theme&lt;br/&gt;app_customization : json&lt;br/&gt;timezone&lt;br/&gt;qris_merchant_id / qris_api_key&lt;br/&gt;tax_rate / service_rate&lt;br/&gt;is_tax_enabled / is_service_enabled&lt;br/&gt;status : active|inactive|trial" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g2">
      <mxGeometry x="10" y="46" width="220" height="210" as="geometry"/>
    </mxCell>
    <mxCell id="t4" value="&lt;b&gt;MERCHANT_SUBSCRIPTIONS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 plan_id : uuid FK&lt;br/&gt;status : trial|active|expired|cancelled&lt;br/&gt;starts_at / expires_at&lt;br/&gt;cancelled_at&lt;br/&gt;payment_reference" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g2">
      <mxGeometry x="250" y="46" width="220" height="145" as="geometry"/>
    </mxCell>
    <mxCell id="t5" value="&lt;b&gt;OUTLETS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;name / address / phone&lt;br/&gt;is_primary : boolean&lt;br/&gt;status : active|inactive&lt;br/&gt;activated_at / deactivated_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g2">
      <mxGeometry x="490" y="46" width="200" height="135" as="geometry"/>
    </mxCell>
    <mxCell id="t6" value="&lt;b&gt;OUTLET_ADDONS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 outlet_id : uuid FK&lt;br/&gt;🔗 subscription_id : uuid FK&lt;br/&gt;monthly_fee : decimal&lt;br/&gt;status : active|cancelled&lt;br/&gt;starts_at / ends_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g2">
      <mxGeometry x="490" y="200" width="200" height="145" as="geometry"/>
    </mxCell>

    <!-- GROUP: AKSES -->
    <mxCell id="g3" value="👤 AKSES &amp; AUTENTIKASI" style="swimlane;fontStyle=1;fontSize=13;fillColor=#fff2cc;strokeColor=#d6b656;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="20" y="340" width="400" height="300" as="geometry"/>
    </mxCell>
    <mxCell id="t7" value="&lt;b&gt;USERS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 outlet_id : uuid FK&lt;br/&gt;name / email UK&lt;br/&gt;password : string&lt;br/&gt;role : super_admin|owner|kasir&lt;br/&gt;is_active : boolean&lt;br/&gt;last_login_at" style="shape=table;startSize=30;fillColor=#fff2cc;strokeColor=#d6b656;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g3">
      <mxGeometry x="10" y="46" width="185" height="165" as="geometry"/>
    </mxCell>
    <mxCell id="t8" value="&lt;b&gt;PERSONAL_ACCESS_TOKENS&lt;/b&gt;&lt;hr/&gt;🔑 id : bigint PK&lt;br/&gt;tokenable_type : string&lt;br/&gt;tokenable_id : uuid&lt;br/&gt;name : string&lt;br/&gt;token : string UK&lt;br/&gt;abilities : json&lt;br/&gt;last_used_at / expires_at" style="shape=table;startSize=30;fillColor=#fff2cc;strokeColor=#d6b656;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g3">
      <mxGeometry x="205" y="46" width="185" height="155" as="geometry"/>
    </mxCell>

    <!-- GROUP: PELANGGAN -->
    <mxCell id="g4" value="👥 PELANGGAN" style="swimlane;fontStyle=1;fontSize=13;fillColor=#ffe6cc;strokeColor=#d79b00;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="20" y="660" width="400" height="360" as="geometry"/>
    </mxCell>
    <mxCell id="t9" value="&lt;b&gt;CUSTOMERS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;phone_number / name / email&lt;br/&gt;customer_token : string&lt;br/&gt;loyalty_points : int&lt;br/&gt;last_visit_at&lt;br/&gt;total_orders : int&lt;br/&gt;total_spend : decimal" style="shape=table;startSize=30;fillColor=#ffe6cc;strokeColor=#d79b00;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g4">
      <mxGeometry x="10" y="46" width="185" height="170" as="geometry"/>
    </mxCell>
    <mxCell id="t10" value="&lt;b&gt;OTP_SESSIONS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;phone_number : string&lt;br/&gt;otp_code : string&lt;br/&gt;attempt_count : int&lt;br/&gt;is_verified : boolean&lt;br/&gt;expires_at" style="shape=table;startSize=30;fillColor=#ffe6cc;strokeColor=#d79b00;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g4">
      <mxGeometry x="205" y="46" width="185" height="145" as="geometry"/>
    </mxCell>
    <mxCell id="t11" value="&lt;b&gt;LOYALTY_LOGS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 customer_id : uuid FK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 order_id : uuid FK&lt;br/&gt;type : earn|redeem&lt;br/&gt;points : int&lt;br/&gt;description : string" style="shape=table;startSize=30;fillColor=#ffe6cc;strokeColor=#d79b00;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g4">
      <mxGeometry x="10" y="230" width="185" height="110" as="geometry"/>
    </mxCell>

    <!-- GROUP: MENU -->
    <mxCell id="g5" value="🍽️ MENU" style="swimlane;fontStyle=1;fontSize=13;fillColor=#f8cecc;strokeColor=#b85450;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="440" y="500" width="420" height="340" as="geometry"/>
    </mxCell>
    <mxCell id="t12" value="&lt;b&gt;CATEGORIES&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;name / icon / color&lt;br/&gt;sort_order : int&lt;br/&gt;is_active : boolean" style="shape=table;startSize=30;fillColor=#f8cecc;strokeColor=#b85450;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g5">
      <mxGeometry x="10" y="46" width="185" height="115" as="geometry"/>
    </mxCell>
    <mxCell id="t13" value="&lt;b&gt;MENU_ITEMS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 category_id : uuid FK&lt;br/&gt;name / description&lt;br/&gt;price : decimal&lt;br/&gt;photo_url : string&lt;br/&gt;labels : json&lt;br/&gt;is_available : boolean&lt;br/&gt;track_stock : boolean&lt;br/&gt;stock_quantity : decimal&lt;br/&gt;low_stock_threshold : decimal&lt;br/&gt;sort_order : int" style="shape=table;startSize=30;fillColor=#f8cecc;strokeColor=#b85450;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g5">
      <mxGeometry x="215" y="46" width="195" height="230" as="geometry"/>
    </mxCell>

    <!-- TABLES (standalone) -->
    <mxCell id="t14" value="&lt;b&gt;TABLES&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;table_number : string&lt;br/&gt;capacity : int&lt;br/&gt;qr_code_url : string&lt;br/&gt;qr_token : string UK&lt;br/&gt;is_active : boolean" style="shape=table;startSize=30;fillColor=#e1d5e7;strokeColor=#9673a6;align=left;spacingLeft=8;fontSize=11;fontStyle=1;" vertex="1" parent="1">
      <mxGeometry x="440" y="860" width="200" height="150" as="geometry"/>
    </mxCell>

    <!-- GROUP: TRANSAKSI -->
    <mxCell id="g6" value="🛒 TRANSAKSI" style="swimlane;fontStyle=1;fontSize=13;fillColor=#e1d5e7;strokeColor=#9673a6;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="880" y="500" width="620" height="520" as="geometry"/>
    </mxCell>
    <mxCell id="t15" value="&lt;b&gt;ORDERS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 outlet_id : uuid FK&lt;br/&gt;🔗 table_id : uuid FK&lt;br/&gt;🔗 customer_id : uuid FK&lt;br/&gt;🔗 kasir_id : uuid FK&lt;br/&gt;🔗 promotion_id : uuid FK&lt;br/&gt;order_number : string UK&lt;br/&gt;order_type : dine_in|takeaway&lt;br/&gt;status : created|confirmed|preparing|&lt;br/&gt;         ready|completed|cancelled&lt;br/&gt;subtotal / discount_amount&lt;br/&gt;service_charge / tax_amount&lt;br/&gt;grand_total : decimal&lt;br/&gt;points_redeemed : int&lt;br/&gt;notes : string" style="shape=table;startSize=30;fillColor=#e1d5e7;strokeColor=#9673a6;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g6">
      <mxGeometry x="10" y="46" width="220" height="330" as="geometry"/>
    </mxCell>
    <mxCell id="t16" value="&lt;b&gt;ORDER_ITEMS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 order_id : uuid FK&lt;br/&gt;🔗 menu_item_id : uuid FK&lt;br/&gt;item_name_snapshot : string&lt;br/&gt;item_price_snapshot : decimal&lt;br/&gt;quantity : int&lt;br/&gt;notes : string&lt;br/&gt;subtotal : decimal" style="shape=table;startSize=30;fillColor=#e1d5e7;strokeColor=#9673a6;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g6">
      <mxGeometry x="250" y="46" width="200" height="165" as="geometry"/>
    </mxCell>
    <mxCell id="t17" value="&lt;b&gt;PAYMENTS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 order_id : uuid FK&lt;br/&gt;method : cash|qris|bank_transfer&lt;br/&gt;status : pending|completed|expired|failed&lt;br/&gt;amount : decimal&lt;br/&gt;cash_received : decimal&lt;br/&gt;change_amount : decimal&lt;br/&gt;gateway_reference : string&lt;br/&gt;gateway_qr_url : string&lt;br/&gt;paid_at / expires_at" style="shape=table;startSize=30;fillColor=#e1d5e7;strokeColor=#9673a6;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g6">
      <mxGeometry x="250" y="230" width="200" height="200" as="geometry"/>
    </mxCell>

    <!-- GROUP: PROMOSI -->
    <mxCell id="g7" value="🎁 PROMOSI &amp; SEGMENTASI" style="swimlane;fontStyle=1;fontSize=13;fillColor=#d5e8d4;strokeColor=#82b366;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="1520" y="20" width="640" height="620" as="geometry"/>
    </mxCell>
    <mxCell id="t18" value="&lt;b&gt;PROMOTIONS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 outlet_id : uuid FK&lt;br/&gt;name / description / code&lt;br/&gt;type : percentage|fixed_amount|bundle&lt;br/&gt;discount_value : decimal&lt;br/&gt;minimum_order_amount : decimal&lt;br/&gt;max_discount_amount : decimal&lt;br/&gt;max_total_uses : int&lt;br/&gt;max_per_customer : int&lt;br/&gt;usage_count : int&lt;br/&gt;applicable_item_ids : json&lt;br/&gt;apply_to_all_items : boolean&lt;br/&gt;target : all|segment&lt;br/&gt;status : active|inactive|expired&lt;br/&gt;starts_at / ends_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g7">
      <mxGeometry x="10" y="46" width="220" height="330" as="geometry"/>
    </mxCell>
    <mxCell id="t19" value="&lt;b&gt;PROMOTION_USAGES&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 promotion_id : uuid FK&lt;br/&gt;🔗 order_id : uuid FK&lt;br/&gt;🔗 customer_id : uuid FK&lt;br/&gt;discount_applied : decimal&lt;br/&gt;used_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g7">
      <mxGeometry x="250" y="46" width="190" height="125" as="geometry"/>
    </mxCell>
    <mxCell id="t20" value="&lt;b&gt;CUSTOMER_SEGMENTS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;name : string&lt;br/&gt;conditions : json&lt;br/&gt;matched_customer_count : int&lt;br/&gt;last_calculated_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g7">
      <mxGeometry x="250" y="190" width="190" height="125" as="geometry"/>
    </mxCell>
    <mxCell id="t21" value="&lt;b&gt;SEGMENT_PROMOTIONS&lt;/b&gt;&lt;hr/&gt;🔗 segment_id : uuid FK&lt;br/&gt;🔗 promotion_id : uuid FK&lt;br/&gt;created_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g7">
      <mxGeometry x="10" y="400" width="190" height="90" as="geometry"/>
    </mxCell>
    <mxCell id="t22" value="&lt;b&gt;SEGMENT_CUSTOMERS&lt;/b&gt;&lt;hr/&gt;🔗 segment_id : uuid FK&lt;br/&gt;🔗 customer_id : uuid FK&lt;br/&gt;added_at" style="shape=table;startSize=30;fillColor=#d5e8d4;strokeColor=#82b366;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g7">
      <mxGeometry x="220" y="400" width="190" height="90" as="geometry"/>
    </mxCell>

    <!-- GROUP: OPERASIONAL -->
    <mxCell id="g8" value="📦 INVENTORI, KAS &amp; AUDIT" style="swimlane;fontStyle=1;fontSize=13;fillColor=#f5f5f5;strokeColor=#666666;startSize=36;" vertex="1" parent="1">
      <mxGeometry x="1520" y="660" width="640" height="510" as="geometry"/>
    </mxCell>
    <mxCell id="t23" value="&lt;b&gt;INVENTORY_ITEMS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;name / unit : string&lt;br/&gt;current_stock : decimal&lt;br/&gt;minimum_stock : decimal&lt;br/&gt;cost_per_unit : decimal" style="shape=table;startSize=30;fillColor=#f5f5f5;strokeColor=#666666;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g8">
      <mxGeometry x="10" y="46" width="190" height="125" as="geometry"/>
    </mxCell>
    <mxCell id="t24" value="&lt;b&gt;EXPENSES&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 recorded_by : uuid FK&lt;br/&gt;category / description&lt;br/&gt;amount : decimal&lt;br/&gt;receipt_url : string&lt;br/&gt;expense_date" style="shape=table;startSize=30;fillColor=#f5f5f5;strokeColor=#666666;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g8">
      <mxGeometry x="220" y="46" width="190" height="145" as="geometry"/>
    </mxCell>
    <mxCell id="t25" value="&lt;b&gt;CASH_REGISTERS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;🔗 outlet_id : uuid FK&lt;br/&gt;🔗 opened_by : uuid FK&lt;br/&gt;🔗 closed_by : uuid FK&lt;br/&gt;opening_balance / closing_balance&lt;br/&gt;expected_cash / cash_difference&lt;br/&gt;status : open|closed&lt;br/&gt;opened_at / closed_at" style="shape=table;startSize=30;fillColor=#f5f5f5;strokeColor=#666666;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g8">
      <mxGeometry x="10" y="190" width="200" height="190" as="geometry"/>
    </mxCell>
    <mxCell id="t26" value="&lt;b&gt;CASH_REGISTER_LOGS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 register_id : uuid FK&lt;br/&gt;🔗 user_id : uuid FK&lt;br/&gt;type : in|out|adjustment&lt;br/&gt;amount : decimal&lt;br/&gt;description : string" style="shape=table;startSize=30;fillColor=#f5f5f5;strokeColor=#666666;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g8">
      <mxGeometry x="225" y="210" width="190" height="125" as="geometry"/>
    </mxCell>
    <mxCell id="t27" value="&lt;b&gt;AUDIT_LOGS&lt;/b&gt;&lt;hr/&gt;🔑 id : uuid PK&lt;br/&gt;🔗 user_id : uuid FK&lt;br/&gt;🔗 merchant_id : uuid FK&lt;br/&gt;action / entity_type&lt;br/&gt;entity_id : uuid&lt;br/&gt;old_values / new_values : json&lt;br/&gt;ip_address : string" style="shape=table;startSize=30;fillColor=#f5f5f5;strokeColor=#666666;align=left;spacingLeft=8;fontSize=11;" vertex="1" parent="g8">
      <mxGeometry x="10" y="400" width="400" height="90" as="geometry"/>
    </mxCell>

    <!-- EDGES / RELATIONSHIPS -->
    <mxCell id="e1" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="t1" target="t4">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e2" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="t3" target="t4">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e3" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t5">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e4" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t12">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e5" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t13">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e6" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t15">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e7" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t9">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e8" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t14">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e9" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t3" target="t18">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e10" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t12" target="t13">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e11" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t15" target="t16">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e12" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToOne;startArrow=ERmandOne;" edge="1" parent="1" source="t15" target="t17">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e13" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t13" target="t16">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e14" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t9" target="t15">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e15" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERzeroToOne;" edge="1" parent="1" source="t18" target="t15">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e16" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t18" target="t19">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e17" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t20" target="t21">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e18" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t18" target="t21">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e19" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t20" target="t22">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e20" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t9" target="t10">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e21" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t9" target="t11">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e22" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t5" target="t6">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e23" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t25" target="t26">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e24" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t7" target="t25">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e25" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t7" target="t27">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>
    <mxCell id="e26" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERzeroToMany;startArrow=ERmandOne;" edge="1" parent="1" source="t14" target="t15">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

  </root>
</mxGraphModel>
```

---

*ERD Smart POS — 21 Tabel — 2026-04-10*
