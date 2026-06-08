# Walkthrough: Kustomisasi Struk, Manajemen Pelanggan, & Inventori Masuk

## Ringkasan Implementasi

Dokumentasi ini menjelaskan implementasi fitur-fitur baru yang telah ditambahkan ke sistem POS Kasirq:
1. Format Nota Kustom
2. Manajemen Pelanggan (Loyalty & Member)
3. Manajemen Supplier & Stok Masuk

---

## Modul 1: Format Nota Kustom

### File yang Dibuat/Diperbarui

#### 1. `src/hooks/useReceiptSettings.ts` (Sudah Ada)
Hook kustom untuk memuat dan menyimpan opsi struk di localStorage.

**Fitur:**
- Interface `ReceiptSettings` dengan properti:
  - `paperSize`: '58mm' | '80mm'
  - `showCashierName`: boolean
  - `showPhoneNumber`: boolean
  - `showFooterGreeting`: boolean
- Fungsi `useReceiptSettings(storeId?)` untuk mengelola settings
- Settings disimpan per-store menggunakan key `receipt_settings_${storeId}`

#### 2. `src/components/Settings/ReceiptCustomization.tsx` (Sudah Ada)
UI untuk kustomisasi format nota.

**Fitur:**
- Toggle ukuran kertas (58mm / 80mm)
- Toggle tampilkan nama kasir
- Toggle tampilkan nomor telepon
- Input untuk header nota (nama toko)
- Input untuk info kontak (alamat & telepon)
- Input untuk footer nota (pesan penutup)
- Realtime preview nota yang responsif terhadap perubahan
- Preview menyesuaikan lebar berdasarkan ukuran kertas yang dipilih

#### 3. `src/lib/receipt-formatter.ts` (Sudah Diperbarui)
Formatter struk yang responsif terhadap settings printer.

**Perubahan:**
- Fungsi `formatThermalReceipt` menerima parameter `settings`:
  - `paperSize`: menentukan lebar line (32 untuk 58mm, 48 untuk 80mm)
  - `showCashierName`: menampilkan/menyembunyikan nama kasir
  - `showPhoneNumber`: menampilkan/menyembunyikan nomor telepon

---

## Modul 2: Manajemen Pelanggan (Loyalty & Member)

### File yang Dibuat/Diperbarui

#### 1. `supabase/migrations/0031_add_customers_and_suppliers.sql` (Baru)
Migrasi SQL untuk tabel customers, suppliers, dan inventory_inflow.

**Tabel Customers:**
```sql
- id (UUID, primary key)
- store_id (UUID, foreign key ke stores)
- name (TEXT, not null)
- phone (TEXT)
- email (TEXT)
- address (TEXT)
- loyalty_points (INTEGER, default 0)
- total_spent (DECIMAL, default 0)
- total_transactions (INTEGER, default 0)
- is_active (BOOLEAN, default true)
- notes (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Fitur:**
- Row Level Security (RLS) enabled
- Policies untuk authenticated users
- Index pada store_id, phone, dan loyalty_points
- Trigger otomatis untuk updated_at

#### 2. `src/lib/offlineStorage.ts` (Diperbarui)
Penambahan object store untuk offline storage.

**Perubahan:**
- Update `DB_VERSION` dari 1 ke 2
- Tambahkan object store:
  - `cachedCustomers`
  - `cachedSuppliers`
  - `cachedInventoryInflow`
- Tambahkan fungsi CRUD:
  - `cacheCustomers(customers)`
  - `getCachedCustomers()`
  - `cacheSuppliers(suppliers)`
  - `getCachedSuppliers()`
  - `cacheInventoryInflow(inflow)`
  - `getCachedInventoryInflow()`
- Update `PendingOperation` table type untuk mencakup tabel baru

#### 3. `src/hooks/useCustomers.ts` (Baru)
Hook untuk sinkronisasi data pelanggan online/offline.

**Fitur:**
- Interface `Customer` dengan semua field dari database
- State management:
  - `customers`: array data pelanggan
  - `loading`: status loading
  - `error`: pesan error
  - `isOnline`: status koneksi internet
- Fungsi CRUD:
  - `loadCustomers()`: memuat data dari Supabase atau cache offline
  - `addCustomer(customer)`: tambah pelanggan baru
  - `updateCustomer(id, updates)`: update data pelanggan
  - `deleteCustomer(id)`: hapus pelanggan
  - `addLoyaltyPoints(customerId, points, amountSpent)`: tambah poin loyalty
- Auto-sync saat koneksi berubah
- Pending operations untuk sync saat offline

#### 4. `src/components/POS/ShoppingCart.tsx` (Diperbarui)
Integrasi pemilihan pelanggan & loyalty poin.

**Perubahan:**
- Import `useCustomers` hook dan `Customer` interface
- State `selectedCustomer` untuk pelanggan yang dipilih
- UI pemilihan pelanggan dengan dropdown:
  - Menampilkan nama pelanggan
  - Menampilkan poin loyalty (jika ada)
- Logic loyalty points:
  - 1 poin per Rp 1.000 pembelian
  - Poin otomatis ditambahkan setelah checkout berhasil
  - Toast notification saat poin ditambahkan
- Reset selected customer setelah checkout

#### 5. `src/pages/admin/CustomerManagement.tsx` (Baru)
UI manajemen pelanggan di tab Admin.

**Fitur:**
- Tabel data pelanggan dengan kolom:
  - Nama
  - Kontak (telepon, email)
  - Poin Loyalty (dengan badge)
  - Total Belanja
  - Status (Aktif/Nonaktif)
  - Aksi (Edit, Hapus)
- Search functionality untuk mencari pelanggan
- Dialog tambah pelanggan dengan form:
  - Nama (wajib)
  - No. Telepon
  - Email
  - Alamat
  - Catatan
- Dialog edit pelanggan dengan semua field
- Toggle status aktif/nonaktif
- Indikator mode offline
- Refresh button
- Responsive design

---

## Modul 3: Manajemen Supplier & Stok Masuk

### File yang Dibuat/Diperbarui

#### 1. `supabase/migrations/0031_add_customers_and_suppliers.sql` (Sudah Dibuat)
Migrasi SQL juga mencakup tabel suppliers dan inventory_inflow.

**Tabel Suppliers:**
```sql
- id (UUID, primary key)
- store_id (UUID, foreign key ke stores)
- name (TEXT, not null)
- phone (TEXT)
- email (TEXT)
- address (TEXT)
- contact_person (TEXT)
- is_active (BOOLEAN, default true)
- notes (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Tabel Inventory Inflow:**
```sql
- id (UUID, primary key)
- store_id (UUID, foreign key ke stores)
- supplier_id (UUID, foreign key ke suppliers, nullable)
- product_id (UUID, foreign key ke products)
- quantity (INTEGER, not null)
- cost_per_unit (DECIMAL, not null)
- total_cost (DECIMAL, not null)
- inflow_date (TIMESTAMP)
- notes (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Fitur:**
- RLS enabled untuk semua tabel
- Index untuk performa
- Trigger otomatis untuk updated_at

#### 2. `src/hooks/useSuppliers.ts` (Baru)
Hook untuk sinkronisasi data supplier online/offline.

**Fitur:**
- Interface `Supplier` dengan semua field dari database
- State management sama seperti useCustomers
- Fungsi CRUD:
  - `loadSuppliers()`
  - `addSupplier(supplier)`
  - `updateSupplier(id, updates)`
  - `deleteSupplier(id)`
- Auto-sync dan pending operations

#### 3. `src/hooks/useInventoryInflow.ts` (Baru)
Hook untuk sinkronisasi data stok masuk online/offline.

**Fitur:**
- Interface `InventoryInflow` dengan semua field dari database
- State management sama seperti hooks lain
- Fungsi CRUD:
  - `loadInflow()`
  - `addInflow(inflowData)`
  - `updateInflow(id, updates)`
  - `deleteInflow(id)`
- Auto-sync dan pending operations

#### 4. `src/pages/admin/SupplierManagement.tsx` (Baru)
UI manajemen supplier di tab Admin.

**Fitur:**
- Tabel data supplier dengan kolom:
  - Nama Supplier
  - Kontak Person
  - Kontak (telepon, email)
  - Status (Aktif/Nonaktif)
  - Aksi (Edit, Hapus)
- Search functionality
- Dialog tambah supplier dengan form lengkap
- Dialog edit supplier
- Toggle status aktif/nonaktif
- Indikator mode offline
- Responsive design

#### 5. `src/pages/admin/InventoryInflow.tsx` (Baru)
UI pencatatan stok masuk di tab Admin.

**Fitur:**
- Tabel data stok masuk dengan kolom:
  - Tanggal
  - Produk
  - Supplier
  - Jumlah
  - Harga/Unit
  - Total Biaya
  - Aksi (Hapus)
- Search functionality
- Dialog tambah stok masuk dengan form:
  - Pilih supplier (dropdown)
  - Pilih produk (dropdown)
  - Input jumlah
  - Input harga per unit
  - Input tanggal
  - Input catatan
  - Kalkulasi otomatis total biaya
- Integrasi dengan data produk dari POSContext
- Integrasi dengan data supplier dari useSuppliers
- Indikator mode offline
- Responsive design

#### 6. `src/components/POS/POSInterface.tsx` (Diperbarui)
Hubungkan menu supplier dan stok masuk ke tab Admin.

**Perubahan:**
- Import komponen baru:
  - `CustomerManagement`
  - `SupplierManagement`
  - `InventoryInflow`
- Import icon `Truck` dari lucide-react
- Update TabsList di tab admin:
  - Dari 3 tabs menjadi 6 tabs
  - Tambah tabs: "Pelanggan", "Supplier", "Stok Masuk"
- Update grid layout untuk responsive:
  - Mobile: flex-wrap
  - Tablet: grid-cols-3
  - Desktop: grid-cols-6
- Tambah TabsContent untuk masing-masing komponen baru

---

## Modul 4: Verifikasi & Walkthrough

### Build Validation

Build berhasil dijalankan dengan command:
```bash
npm run build
```

**Hasil:**
- Exit code: 0 (sukses)
- Build time: 29.89s
- Tidak ada error TypeScript
- Semua chunk berhasil dibuat
- Ukuran total bundle: ~1.6MB (compressed: ~436KB)

### Catatan Build
- Beberapa warning tentang dynamic import yang tidak memindahkan module ke chunk terpisah (warning normal, tidak mempengaruhi fungsionalitas)
- Beberapa chunks lebih besar dari 500KB setelah minifikasi (dapat dioptimasi dengan manual chunks jika diperlukan)

---

## Cara Penggunaan

### 1. Format Nota Kustom

**Akses:**
1. Buka menu Pengaturan Toko
2. Pilih tab Format Nota Kustom

**Penggunaan:**
1. Pilih ukuran kertas (58mm atau 80mm)
2. Toggle tampilkan nama kasir jika ingin
3. Toggle tampilkan nomor telepon jika ingin
4. Edit header nota (nama toko)
5. Edit info kontak (alamat & telepon)
6. Edit footer nota (pesan penutup)
7. Lihat preview realtime di bagian atas
8. Klik "Simpan Format Nota" untuk menyimpan

**Hasil:**
- Settings disimpan di localStorage per-terminal
- Preview menyesuaikan dengan ukuran kertas yang dipilih
- Struk yang dicetak akan mengikuti settings yang disimpan

### 2. Manajemen Pelanggan

**Akses:**
1. Buka tab POS
2. Pilih tab "Admin Toko"
3. Pilih sub-tab "Pelanggan"

**Tambah Pelanggan:**
1. Klik tombol "Tambah Pelanggan"
2. Isi form:
   - Nama Pelanggan (wajib)
   - No. Telepon
   - Email
   - Alamat
   - Catatan
3. Klik "Simpan"

**Edit Pelanggan:**
1. Klik tombol edit pada baris pelanggan
2. Edit data yang diperlukan
3. Toggle status aktif/nonaktif
4. Klik "Simpan"

**Hapus Pelanggan:**
1. Klik tombol hapus pada baris pelanggan
2. Konfirmasi penghapusan

**Pilih Pelanggan saat Transaksi:**
1. Di tab POS, buka keranjang belanja
2. Di bagian bawah keranjang, pilih "Pelanggan (Opsional)"
3. Pilih pelanggan dari dropdown
4. Lihat poin loyalty pelanggan yang dipilih
5. Setelah checkout, poin loyalty otomatis ditambahkan (1 poin per Rp 1.000)

### 3. Manajemen Supplier

**Akses:**
1. Buka tab POS
2. Pilih tab "Admin Toko"
3. Pilih sub-tab "Supplier"

**Tambah Supplier:**
1. Klik tombol "Tambah Supplier"
2. Isi form:
   - Nama Supplier (wajib)
   - Kontak Person
   - No. Telepon
   - Email
   - Alamat
   - Catatan
3. Klik "Simpan"

**Edit Supplier:**
1. Klik tombol edit pada baris supplier
2. Edit data yang diperlukan
3. Toggle status aktif/nonaktif
4. Klik "Simpan"

**Hapus Supplier:**
1. Klik tombol hapus pada baris supplier
2. Konfirmasi penghapusan

### 4. Pencatatan Stok Masuk

**Akses:**
1. Buka tab POS
2. Pilih tab "Admin Toko"
3. Pilih sub-tab "Stok Masuk"

**Catat Stok Masuk:**
1. Klik tombol "Catat Stok Masuk"
2. Isi form:
   - Pilih Supplier (opsional)
   - Pilih Produk (wajib)
   - Input Jumlah (wajib, > 0)
   - Input Harga per Unit (wajib, > 0)
   - Pilih Tanggal
   - Input Catatan (opsional)
3. Total biaya dihitung otomatis
4. Klik "Simpan"

**Hapus Catatan:**
1. Klik tombol hapus pada baris catatan
2. Konfirmasi penghapusan

---

## Fitur Offline

Semua fitur baru mendukung mode offline:

1. **Data Caching:**
   - Data pelanggan, supplier, dan stok masuk di-cache di IndexedDB
   - Data dapat diakses saat offline

2. **Pending Operations:**
   - Create, update, delete saat offline disimpan sebagai pending operations
   - Operations akan di-sync otomatis saat koneksi kembali

3. **Indikator Status:**
   - Setiap halaman menampilkan indikator mode offline
   - Pesan: "Mode Offline - Perubahan akan disinkronkan saat online"

---

## Struktur File Baru

```
Kasirq-POS/
├── supabase/migrations/
│   └── 0031_add_customers_and_suppliers.sql (BARU)
├── src/
│   ├── hooks/
│   │   ├── useCustomers.ts (BARU)
│   │   ├── useSuppliers.ts (BARU)
│   │   └── useInventoryInflow.ts (BARU)
│   ├── lib/
│   │   └── offlineStorage.ts (DIPERBARUI)
│   ├── components/
│   │   ├── POS/
│   │   │   ├── ShoppingCart.tsx (DIPERBARUI)
│   │   │   └── POSInterface.tsx (DIPERBARUI)
│   │   └── Settings/
│   │       └── ReceiptCustomization.tsx (SUDAH ADA)
│   └── pages/
│       └── admin/
│           ├── CustomerManagement.tsx (BARU)
│           ├── SupplierManagement.tsx (BARU)
│           └── InventoryInflow.tsx (BARU)
```

---

## Ringkasan Perubahan

### Modul 1: Format Nota Kustom ✅
- Hook useReceiptSettings.ts - SELESAI
- UI ReceiptCustomization.tsx - SELESAI
- Formatter receipt-formatter.ts - SELESAI

### Modul 2: Manajemen Pelanggan ✅
- SQL migrasi 0031 - SELESAI
- offlineStorage.ts - SELESAI
- Hook useCustomers.ts - SELESAI
- Integrasi ShoppingCart.tsx - SELESAI
- UI CustomerManagement.tsx - SELESAI

### Modul 3: Manajemen Supplier & Stok Masuk ✅
- SQL migrasi 0031 - SELESAI
- offlineStorage.ts - SELESAI
- Hook useSuppliers.ts - SELESAI
- UI SupplierManagement.tsx - SELESAI
- Hook useInventoryInflow.ts - SELESAI
- UI InventoryInflow.tsx - SELESAI
- Integrasi POSInterface.tsx - SELESAI

### Modul 4: Verifikasi & Walkthrough ✅
- Build validation - SELESAI
- Dokumentasi walkthrough.md - SELESAI

---

## Catatan Penting

1. **Database Migration:**
   - Pastikan migrasi SQL `0031_add_customers_and_suppliers.sql` dijalankan di Supabase
   - Migration akan membuat tabel baru dengan RLS enabled

2. **Environment Variables:**
   - Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sudah di-set
   - Diperlukan untuk koneksi ke Supabase

3. **IndexedDB Version:**
   - DB_VERSION di-upgrade dari 1 ke 2
   - Browser akan otomatis upgrade IndexedDB saat pertama kali load

4. **Loyalty Points:**
   - 1 poin = Rp 1.000 pembelian
   - Poin ditambahkan otomatis setelah checkout berhasil
   - Poin ditampilkan di CustomerManagement dan saat memilih pelanggan

5. **Offline Support:**
   - Semua operasi CRUD mendukung mode offline
   - Pending operations akan di-sync saat online
   - Data di-cache di IndexedDB untuk akses offline

---

## Testing Checklist

### Format Nota Kustom
- [ ] Buka pengaturan nota
- [ ] Ubah ukuran kertas ke 58mm
- [ ] Ubah ukuran kertas ke 80mm
- [ ] Toggle nama kasir on/off
- [ ] Toggle telepon on/off
- [ ] Edit header, kontak, footer
- [ ] Simpan settings
- [ ] Cetak struk dan verifikasi format

### Manajemen Pelanggan
- [ ] Tambah pelanggan baru
- [ ] Edit pelanggan yang ada
- [ ] Hapus pelanggan
- [ ] Search pelanggan
- [ ] Toggle status aktif/nonaktif
- [ ] Pilih pelanggan saat transaksi
- [ ] Verifikasi poin loyalty ditambahkan
- [ ] Test mode offline

### Manajemen Supplier
- [ ] Tambah supplier baru
- [ ] Edit supplier yang ada
- [ ] Hapus supplier
- [ ] Search supplier
- [ ] Toggle status aktif/nonaktif
- [ ] Test mode offline

### Stok Masuk
- [ ] Catat stok masuk baru
- [ ] Pilih supplier
- [ ] Pilih produk
- [ ] Verifikasi kalkulasi total biaya
- [ ] Hapus catatan stok masuk
- [ ] Search catatan
- [ ] Test mode offline

---

## Troubleshooting

### Build Error
Jika terjadi error saat build:
1. Pastikan semua dependencies terinstall: `npm install`
2. Pastikan TypeScript version compatible
3. Cek error message untuk file yang bermasalah

### Database Error
Jika terjadi error database:
1. Pastikan migrasi SQL sudah dijalankan
2. Cek RLS policies di Supabase
3. Verifikasi environment variables

### Offline Sync Error
Jika sync gagal:
1. Cek koneksi internet
2. Verifikasi pending operations di IndexedDB
3. Cek console untuk error message
4. Refresh halaman untuk trigger sync ulang

---

## Next Steps (Opsional)

1. **Optimasi Bundle Size:**
   - Gunakan manual chunks untuk memisahkan vendor libraries
   - Implement lazy loading untuk komponen admin

2. **Fitur Tambahan:**
   - Export data pelanggan/supplier ke CSV
   - Import data pelanggan/supplier dari CSV
   - Report loyalty points redemption
   - Report supplier performance

3. **Enhancements:**
   - Tambah foto pelanggan/supplier
   - Tambah rating supplier
   - Tambah tier loyalty (Silver, Gold, Platinum)
   - Integrasi dengan WhatsApp untuk notifikasi

---

## Kesimpulan

Semua fitur yang diminta telah berhasil diimplementasi:
- ✅ Modul 1: Format Nota Kustom
- ✅ Modul 2: Manajemen Pelanggan (Loyalty & Member)
- ✅ Modul 3: Manajemen Supplier & Stok Masuk
- ✅ Modul 4: Verifikasi & Walkthrough

Build berhasil tanpa error dan semua fitur siap digunakan. Dokumentasi ini dapat digunakan sebagai referensi untuk penggunaan dan maintenance sistem.
