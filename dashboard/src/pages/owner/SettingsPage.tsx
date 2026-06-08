import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Wallet, CreditCard, Banknote, QrCode, Settings, User, Store, Shield, Smartphone, Loader2, Save, LogOut, MapPin, Search, Flame, ShoppingCart } from 'lucide-react'

export default function SettingsPage() {
  const { user, setUser, logout } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'merchant' | 'payment' | 'security' | 'app'>('profile')
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  })

  const [merchantForm, setMerchantForm] = useState({
    name: '',
    brand_color: '#6366f1',
    address: '',
    phone: '',
    bank_name: '',
    bank_account_no: '',
    bank_account_name: '',
    is_qris_enabled: true,
    is_cash_enabled: true,
    is_transfer_enabled: false,
    banner_url: '',
    qris_image_url: '',
    tax_rate: 0,
    service_charge_rate: 0,
    is_tax_enabled: false,
    is_service_charge_enabled: false,
    theme: 'default',
    app_customization: {
      search_placeholder: '',
      promo_pill: '',
      flash_sale_title: '',
      flash_sale_discount: ''
    }
  })

  const [qrisFile, setQrisFile] = useState<File | null>(null)
  const [qrisPreviewUrl, setQrisPreviewUrl] = useState<string>('')
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string>('')

  useEffect(() => {
    // Ambil data merchant settings
    api.get('/merchant/settings').then(r => {
      const m = r.data.merchant
      setMerchantForm({
        name: m.name,
        brand_color: m.brand_color ?? '#6366f1',
        address: m.address ?? '',
        phone: m.phone ?? '',
        bank_name: m.bank_name ?? '',
        bank_account_no: m.bank_account_no ?? '',
        bank_account_name: m.bank_account_name ?? '',
        is_qris_enabled: m.is_qris_enabled ?? true,
        is_cash_enabled: m.is_cash_enabled ?? true,
        is_transfer_enabled: m.is_transfer_enabled ?? false,
        banner_url: m.banner_url ?? '',
        qris_image_url: m.qris_image_url ?? '',
        tax_rate: m.tax_rate ?? 0,
        service_charge_rate: m.service_charge_rate ?? 0,
        is_tax_enabled: m.is_tax_enabled ?? false,
        is_service_charge_enabled: m.is_service_charge_enabled ?? false,
        theme: m.theme ?? 'default',
        app_customization: m.app_customization ?? {
          search_placeholder: '',
          promo_pill: '',
          flash_sale_title: '',
          flash_sale_discount: ''
        }
      })
    })
  }, [])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.put('/user/profile', profileForm)
      setUser(data.user)
      toast.success('Profil diperbarui.')
    } catch { toast.error('Gagal memperbarui profil.') }
    finally { setLoading(false) }
  }

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    // Use FormData for file upload support
    const formData = new FormData()
    Object.entries(merchantForm).forEach(([key, value]) => {
        // Don't append null or undefined
        if (value !== null && value !== undefined) {
          if (key === 'app_customization') {
             formData.append(key, JSON.stringify(value))
          } else {
             formData.append(key, value.toString())
          }
        }
    })

    // Add the file if selected
    const fileInput = document.getElementById('banner_image') as HTMLInputElement
    if (fileInput?.files?.[0]) {
      formData.append('banner_image', fileInput.files[0])
    }

    const qrisFileInput = document.getElementById('qris_image') as HTMLInputElement
    if (qrisFileInput?.files?.[0]) {
      formData.append('qris_image', qrisFileInput.files[0])
    }

    console.log('Updating settings with FormData...')
    
    try {
      await api.post('/merchant/settings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Pengaturan toko diperbarui.')
      
      // Refresh data to get new URLs
      const res = await api.get('/merchant/settings')
      const m = res.data.merchant
      setMerchantForm(prev => ({ 
        ...prev, 
        banner_url: m.banner_url ?? '', 
        qris_image_url: m.qris_image_url ?? '' 
      }))
      setQrisFile(null)
      setQrisPreviewUrl('')
      setBannerFile(null)
      setBannerPreviewUrl('')
      if (fileInput) fileInput.value = '' // clear file input
      if (qrisFileInput) qrisFileInput.value = '' // clear file input
    } catch (err: any) {
      console.error(err)
      const msg = err.response?.data?.message || (err.response?.data?.errors ? 'Data tidak valid (cek format).' : 'Gagal memperbarui pengaturan.')
      toast.error(msg)
    }
    finally { setLoading(false) }
  }

  const TAB_CLASSES = "flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap"
  const ACTIVE_TAB = "border-indigo-600 text-indigo-600 bg-indigo-50/30"
  const INACTIVE_TAB = "border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50"

  const MobileSimulator = ({ data }: { data: any }) => {
    const primaryColor = data.brand_color || '#00AA5B'
    const getThemeDecor = () => {
      if (data.theme === 'ramadhan') return '🌙🕌'
      if (data.theme === 'natal') return '❄️🎄'
      if (data.theme === 'imlek') return '🏮🧧'
      return ''
    }
    
    return (
      <div className="sticky top-8 hidden lg:block overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
           <Smartphone size={16} className="text-slate-400" />
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Live Simulator</span>
        </div>
        <div className="w-[300px] h-[600px] bg-slate-900 rounded-[3rem] p-2.5 shadow-2xl ring-8 ring-slate-800 relative">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-slate-800 rounded-b-xl z-20" />
           <div className="w-full h-full bg-slate-50 rounded-[2.2rem] overflow-hidden relative font-sans">
              <div className="h-full overflow-y-auto scrollbar-hide pb-16">
                 <div className="bg-white px-3 py-4 flex items-center justify-between shadow-sm">
                   <div className="flex flex-col">
                      <div className="flex items-center gap-1">
                        <MapPin size={6} className="text-red-500 fill-red-500" />
                        <span className="text-[6px] font-black text-slate-400 uppercase tracking-widest">Meja 01</span>
                      </div>
                      <span className="text-[10px] font-black text-slate-800 truncate max-w-[100px] leading-tight">{data.name || 'Nama Toko'}</span>
                   </div>
                   <div className="w-6 h-6 rounded-full bg-slate-100" />
                 </div>
                 <div className="px-2.5 py-2.5">
                    <div className="h-28 rounded-2xl overflow-hidden relative shadow-md">
                       <div className="absolute inset-0 bg-slate-800"
                          style={data.banner_url ? { backgroundImage: `url(${data.banner_url})`, backgroundSize: 'cover' } : { background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}cc 100%)` }} />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 p-3 flex flex-col justify-end">
                          {data.theme !== 'default' && <span className="absolute top-2 right-2 text-xl animate-bounce">{getThemeDecor()}</span>}
                          <p className="text-[8px] font-black text-white leading-tight uppercase tracking-tighter">{data.name || 'Nama Toko'}</p>
                          <p className="text-[6px] text-white/70 italic leading-none font-medium">✨ Promo Hari Ini!</p>
                       </div>
                    </div>
                 </div>
                 <div className="px-2.5 mb-3">
                    <div className="bg-white rounded-lg p-2 flex items-center gap-2 border border-slate-100 shadow-sm">
                       <Search size={10} className="text-slate-300" />
                       <span className="text-[8px] text-slate-300 font-bold">Lagi mau mamam apa?</span>
                    </div>
                 </div>
                 <div className="flex gap-2.5 overflow-x-auto px-2.5 py-1 scrollbar-hide mb-3">
                    {['🔥 Semua', '🍚 Nasi', '🥤 Minuman', '🍡 Jajanan'].map((c, i) => (
                       <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-sm ${i === 0 ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-100'}`}>
                             {c.split(' ')[0]}
                          </div>
                          <span className="text-[6px] font-black text-slate-400 uppercase">{c.split(' ')[1]}</span>
                       </div>
                    ))}
                 </div>
                 {(data.theme === 'promo' || data.theme === 'ramadhan') && (
                    <div className="px-2.5 mb-4">
                       <div className="bg-red-600 rounded-2xl p-3 text-white relative overflow-hidden shadow-lg">
                          <div className="relative z-10 flex items-center gap-1 mb-1">
                             <Flame size={8} className="text-amber-300" />
                             <span className="text-[6px] font-black tracking-widest uppercase">Flash Sale</span>
                          </div>
                          <p className="text-xl font-black italic tracking-tighter relative z-10 leading-none">70% <span className="text-[6px] not-italic align-middle">OFF</span></p>
                       </div>
                    </div>
                 )}
                 <div className="px-2.5">
                    <div className="h-0.5 bg-slate-100 mb-3" />
                    <div className="grid grid-cols-2 gap-2">
                       {[1,2,3,4].map(i => (
                          <div key={i} className="bg-white rounded-xl p-2 shadow-sm border border-slate-50">
                             <div className="h-14 bg-slate-100 rounded-lg mb-1.5" />
                             <div className="h-1.5 w-2/3 bg-slate-200 rounded-full mb-1" />
                             <div className="h-1.5 w-1/2 bg-emerald-50 rounded-full" />
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
              <div className="absolute bottom-3 left-3 right-3 bg-slate-900 rounded-xl p-2 flex justify-between items-center shadow-xl">
                 <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center shadow-sm">
                       <ShoppingCart size={10} className="text-white" />
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[5px] font-black text-slate-400 uppercase tracking-widest">Total</span>
                       <span className="text-[8px] font-black text-white leading-none">Rp 125.000</span>
                    </div>
                 </div>
                 <div className="bg-white/10 px-2 py-1 rounded-md">
                    <span className="text-[6px] font-black text-white uppercase tracking-tighter">LIHAT KERANJANG</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <div className="mb-10">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
              <Settings size={16} className="animate-spin-slow" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Konfigurasi Sistem</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Pengaturan</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Personalisasi identitas toko dan metode pembayaran Anda.</p>
      </div>

      <div className="lg:grid lg:grid-cols-[1fr,300px] lg:gap-12 items-start">
        <div className="min-w-0">
          {/* Tabs Menu */}
          <div className="flex border-b border-slate-200 mb-10 overflow-x-auto scrollbar-hide bg-white rounded-t-2xl px-2">
            <button onClick={() => setActiveTab('profile')} className={`${TAB_CLASSES} ${activeTab === 'profile' ? ACTIVE_TAB : INACTIVE_TAB}`}>
              <User size={18} /> Profil Akun
            </button>
            <button onClick={() => setActiveTab('merchant')} className={`${TAB_CLASSES} ${activeTab === 'merchant' ? ACTIVE_TAB : INACTIVE_TAB}`}>
              <Store size={18} /> Identitas Toko
            </button>
            <button onClick={() => setActiveTab('payment')} className={`${TAB_CLASSES} ${activeTab === 'payment' ? ACTIVE_TAB : INACTIVE_TAB}`}>
              <Wallet size={18} /> Pembayaran
            </button>
            <button onClick={() => setActiveTab('app')} className={`${TAB_CLASSES} ${activeTab === 'app' ? ACTIVE_TAB : INACTIVE_TAB}`}>
              <Smartphone size={18} /> Tampilan Aplikasi
            </button>
            <button onClick={() => setActiveTab('security')} className={`${TAB_CLASSES} ${activeTab === 'security' ? ACTIVE_TAB : INACTIVE_TAB}`}>
              <Shield size={18} /> Keamanan
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <form onSubmit={handleUpdateProfile} className="p-10 space-y-8">
            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Nama Lengkap</label>
                <input value={profileForm.name} onChange={e => setProfileForm(f => ({...f, name: e.target.value}))}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" />
              </div>
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Alamat Email</label>
                <input value={profileForm.email} disabled
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 bg-slate-100 text-slate-400 font-bold cursor-not-allowed" />
              </div>
            </div>
            
            <div className="pt-6 border-t border-slate-50 flex justify-end">
              <button type="submit" disabled={loading}
                className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-700 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 shadow-xl shadow-indigo-100">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                SIMPAN PROFIL
              </button>
            </div>
          </form>
        )}

        {/* Merchant Tab */}
        {activeTab === 'merchant' && (
          <form onSubmit={handleUpdateSettings} className="p-10 space-y-8">
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="sm:col-span-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Nama Bisnis / Toko</label>
                <input value={merchantForm.name} onChange={e => setMerchantForm(f => ({...f, name: e.target.value}))}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-black text-lg" />
              </div>
              
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Warna Branding</label>
                <div className="flex gap-4 items-center">
                  <input type="color" value={merchantForm.brand_color} onChange={e => setMerchantForm(f => ({...f, brand_color: e.target.value}))}
                    className="w-16 h-16 rounded-2xl border-4 border-white shadow-lg p-0.5 cursor-pointer shrink-0" title="Pilih warna brand" />
                  <div className="flex-1 relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-slate-300">#</span>
                      <input value={merchantForm.brand_color.replace('#', '')} onChange={e => setMerchantForm(f => ({...f, brand_color: '#' + e.target.value}))}
                        className="w-full pl-8 pr-4 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-mono font-bold uppercase" maxLength={6} />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 font-bold mt-3 leading-relaxed">Warna ini akan menghidupkan UI pada aplikasi menu pelanggan Anda.</p>
              </div>

              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Tema Aplikasi</label>
                <select 
                  value={merchantForm.theme} 
                  onChange={e => setMerchantForm(f => ({...f, theme: e.target.value}))}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:outline-none focus:border-indigo-500 transition font-black text-sm pr-10 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23666%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[position:right_20px_center] bg-no-repeat"
                >
                  <option value="default">Hijau Standar (Gojek Profile)</option>
                  <option value="ramadhan">Edisi Ramadhan (Hijau Tua & Emas)</option>
                  <option value="lebaran">Edisi Lebaran (Cerah Festive)</option>
                  <option value="natal">Edisi Natal (Merah & Putih)</option>
                  <option value="imlek">Edisi Imlek (Merah Menyala)</option>
                  <option value="promo">Edisi Promo/Flash Sale (Kontras Tinggi)</option>
                </select>
                <p className="text-[10px] text-slate-400 font-bold mt-3 leading-relaxed">Pilih tema yang sesuai dengan momen saat ini agar pelanggan lebih tertarik!</p>
              </div>

              <div className="sm:col-span-2 grid sm:grid-cols-2 gap-8 bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-200">
                <div>
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Upload Gambar Background</label>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-white hover:bg-slate-50 transition-colors group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Smartphone className="w-8 h-8 mb-3 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                      <p className="text-xs text-slate-500 font-bold">Klik untuk upload gambar</p>
                      <p className="text-[10px] text-slate-400 mt-1">JPG, PNG atau WebP (Max 2MB)</p>
                    </div>
                    <input id="banner_image" type="file" className="hidden" accept="image/*" 
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) {
                          setBannerFile(file)
                          setBannerPreviewUrl(URL.createObjectURL(file))
                        }
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Atau Gunakan Link URL</label>
                  <input value={merchantForm.banner_url} onChange={e => setMerchantForm(f => ({...f, banner_url: e.target.value}))}
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:outline-none focus:border-indigo-500 transition font-medium" placeholder="https://contoh.com/gambar.jpg" />
                  
                  {(bannerPreviewUrl || merchantForm.banner_url) && (
                    <div className="mt-4 flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <img src={bannerPreviewUrl || merchantForm.banner_url} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-[10px] font-black text-slate-400 uppercase">
                          {bannerFile ? 'File Terpilih (Belum Disimpan)' : 'Preview Aktif'}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {bannerFile ? bannerFile.name : merchantForm.banner_url}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">WhatsApp / No. Telp</label>
                <div className="relative">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-slate-400">+62</span>
                    <input value={merchantForm.phone} onChange={e => setMerchantForm(f => ({...f, phone: e.target.value}))}
                       className="w-full pl-14 pr-5 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" placeholder="812xxx" />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Alamat Operasional</label>
                <textarea value={merchantForm.address} onChange={e => setMerchantForm(f => ({...f, address: e.target.value}))} rows={4}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-medium resize-none" placeholder="Alamat lengkap toko..." />
              </div>
            </div>
            
            <div className="pt-6 border-t border-slate-50 flex justify-end">
              <button type="submit" disabled={loading}
                className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-700 transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-indigo-100">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                UPDATE TOKO
              </button>
            </div>
          </form>
        )}

        {/* Payment Tab */}
        {activeTab === 'payment' && (
          <form onSubmit={handleUpdateSettings} className="p-10 space-y-10">
            <div className="grid md:grid-cols-2 gap-10">
              {/* Method Toggles */}
              <div className="space-y-6">
                 <h4 className="text-sm font-black text-slate-900 border-l-4 border-indigo-500 pl-3 mb-6">METODE AKTIF</h4>
                 
                 <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 transition hover:bg-white hover:shadow-md group">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                            <Banknote size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">Tunai (Cash)</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bayar di Kasir</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={merchantForm.is_cash_enabled} onChange={e => setMerchantForm({...merchantForm, is_cash_enabled: e.target.checked})} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                 </div>

                 <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 transition hover:bg-white hover:shadow-md group">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <QrCode size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">QRIS Statis</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Scan & Upload manual</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={merchantForm.is_qris_enabled} onChange={e => setMerchantForm({...merchantForm, is_qris_enabled: e.target.checked})} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                 </div>

                 <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 transition hover:bg-white hover:shadow-md group">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">Transfer Bank</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Verifikasi Manual</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={merchantForm.is_transfer_enabled} onChange={e => setMerchantForm({...merchantForm, is_transfer_enabled: e.target.checked})} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                 </div>
              </div>

              {/* Bank & QRIS details */}
              <div className="space-y-8">
                 {/* QRIS Statis Configuration */}
                 <div className={`space-y-4 transition-all duration-300 ${!merchantForm.is_qris_enabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    <h4 className="text-sm font-black text-slate-900 border-l-4 border-indigo-500 pl-3 mb-4">DETAIL QRIS STATIS</h4>
                    
                    <div className="bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-200 space-y-4">
                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block">Upload Gambar QRIS</label>
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-white hover:bg-slate-50 transition-colors group">
                            <div className="flex flex-col items-center justify-center pt-4 pb-4 text-center px-4">
                              <QrCode className="w-8 h-8 mb-2 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                              <p className="text-xs text-slate-500 font-bold">Pilih gambar QRIS</p>
                              <p className="text-[9px] text-slate-400 mt-1">JPG, PNG atau WebP (Max 2MB)</p>
                            </div>
                            <input id="qris_image" type="file" className="hidden" accept="image/*" 
                              onChange={e => {
                                const file = e.target.files?.[0]
                                if (file) {
                                  setQrisFile(file)
                                  setQrisPreviewUrl(URL.createObjectURL(file))
                                }
                              }}
                            />
                          </label>
                       </div>

                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Atau Gunakan Link URL Gambar QRIS</label>
                          <input value={merchantForm.qris_image_url} onChange={e => setMerchantForm(f => ({...f, qris_image_url: e.target.value}))}
                            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:outline-none focus:border-indigo-500 transition font-medium text-xs" placeholder="https://contoh.com/qris.jpg" />
                       </div>

                       {(qrisPreviewUrl || merchantForm.qris_image_url) && (
                         <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                           <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                             <img src={qrisPreviewUrl || merchantForm.qris_image_url} alt="QRIS Preview" className="w-full h-full object-contain" />
                           </div>
                           <div className="flex-1 overflow-hidden">
                             <p className="text-[9px] font-black text-slate-400 uppercase">
                               {qrisFile ? 'File Terpilih (Belum Disimpan)' : 'QRIS Aktif'}
                             </p>
                             <p className="text-[10px] text-slate-500 truncate">
                               {qrisFile ? qrisFile.name : merchantForm.qris_image_url}
                             </p>
                           </div>
                         </div>
                       )}
                    </div>
                 </div>

                 {/* Bank Details */}
                 <div className={`space-y-4 transition-all duration-300 ${!merchantForm.is_transfer_enabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    <h4 className="text-sm font-black text-slate-900 border-l-4 border-emerald-500 pl-3 mb-4">DETAIL REKENING BANK</h4>
                    
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Nama Bank</label>
                          <input value={merchantForm.bank_name} onChange={e => setMerchantForm({...merchantForm, bank_name: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:outline-none focus:border-emerald-500 transition font-bold text-xs" placeholder="Contoh: BCA / Mandiri / BRI" />
                       </div>

                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Nomor Rekening</label>
                          <input value={merchantForm.bank_account_no} onChange={e => setMerchantForm({...merchantForm, bank_account_no: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:outline-none focus:border-emerald-500 transition font-bold text-xs" placeholder="000-000-000" />
                       </div>

                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Atas Nama (Rekening)</label>
                          <input value={merchantForm.bank_account_name} onChange={e => setMerchantForm({...merchantForm, bank_account_name: e.target.value})}
                              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:outline-none focus:border-emerald-500 transition font-bold text-xs" placeholder="Nama sesuai buku tabungan" />
                       </div>
                    </div>
                 </div>
               </div>
            </div>

            <div className="pt-10 border-t border-slate-50">
               <h4 className="text-sm font-black text-slate-900 border-l-4 border-amber-500 pl-3 mb-6">PAJAK & LAYANAN (%)</h4>
               <div className="grid md:grid-cols-2 gap-8 bg-amber-50/50 p-8 rounded-3xl border border-amber-100">
                  <div className="space-y-4">
                     <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Pajak (PPN / PB1)</label>
                        <label className="relative inline-flex items-center cursor-pointer">
                           <input type="checkbox" checked={merchantForm.is_tax_enabled} onChange={e => setMerchantForm({...merchantForm, is_tax_enabled: e.target.checked})} className="sr-only peer" />
                           <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                        </label>
                     </div>
                     <div className={`relative transition-opacity ${!merchantForm.is_tax_enabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                        <input type="number" step="0.01" value={merchantForm.tax_rate} onChange={e => setMerchantForm({...merchantForm, tax_rate: parseFloat(e.target.value) || 0})}
                           className="w-full px-5 py-4 rounded-2xl border-2 border-white bg-white focus:outline-none focus:border-amber-500 transition font-bold" placeholder="0.00" />
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 font-bold text-slate-400">%</span>
                     </div>
                  </div>
                  <div className="space-y-4">
                     <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Biaya Layanan (Service Charge)</label>
                        <label className="relative inline-flex items-center cursor-pointer">
                           <input type="checkbox" checked={merchantForm.is_service_charge_enabled} onChange={e => setMerchantForm({...merchantForm, is_service_charge_enabled: e.target.checked})} className="sr-only peer" />
                           <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                        </label>
                     </div>
                     <div className={`relative transition-opacity ${!merchantForm.is_service_charge_enabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                        <input type="number" step="0.01" value={merchantForm.service_charge_rate} onChange={e => setMerchantForm({...merchantForm, service_charge_rate: parseFloat(e.target.value) || 0})}
                           className="w-full px-5 py-4 rounded-2xl border-2 border-white bg-white focus:outline-none focus:border-amber-500 transition font-bold" placeholder="0.00" />
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 font-bold text-slate-400">%</span>
                     </div>
                  </div>
               </div>
            </div>
            
            <div className="pt-10 border-t border-slate-50 flex justify-between items-center">
                <p className="text-xs text-slate-400 font-medium italic">* Perubahan ini akan langsung berdampak pada opsi pembayaran di sistem Checkout.</p>
                <button type="submit" disabled={loading}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-slate-800 transition shadow-xl shadow-slate-200">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    SIMPAN METODE
                </button>
            </div>
          </form>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="p-10 space-y-12">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                  <Shield size={22} />
                </div>
                <div>
                   <h4 className="text-lg font-black text-slate-900 tracking-tight">Keamanan Akun</h4>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Perbarui Kata Sandi Anda</p>
                </div>
              </div>
              
              <form onSubmit={async (e) => {
                e.preventDefault()
                const form = e.target as HTMLFormElement
                const data = {
                  current_password: (form.elements.namedItem('current_password') as HTMLInputElement).value,
                  password: (form.elements.namedItem('password') as HTMLInputElement).value,
                  password_confirmation: (form.elements.namedItem('password_confirmation') as HTMLInputElement).value,
                }
                
                if (data.password !== data.password_confirmation) {
                  toast.error('Konfirmasi password tidak cocok.')
                  return
                }

                setLoading(true)
                try {
                  await api.put('/user/password', data)
                  toast.success('Password berhasil diubah.')
                  form.reset()
                } catch (err: any) {
                  toast.error(err.response?.data?.message ?? 'Gagal mengubah password.')
                } finally { setLoading(false) }
              }} className="space-y-6 max-w-xl bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Password Saat Ini</label>
                  <input name="current_password" type="password" required
                    className="w-full px-5 py-4 rounded-2xl border-2 border-transparent focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" />
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Password Baru</label>
                    <input name="password" type="password" required minLength={8}
                      className="w-full px-5 py-4 rounded-2xl border-2 border-transparent focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Konfirmasi Password</label>
                    <input name="password_confirmation" type="password" required
                      className="w-full px-5 py-4 rounded-2xl border-2 border-transparent focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" />
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 uppercase tracking-wider">
                  Update Password
                </button>
              </form>
            </div>

            <div className="pt-10 border-t border-slate-100">
               <div className="bg-rose-50 border border-rose-100 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-white text-rose-600 flex items-center justify-center shadow-sm">
                        <LogOut size={28} />
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-rose-900 tracking-tight">Keluar Sesi</h4>
                        <p className="text-sm text-rose-600 font-medium mt-1">Selesaikan pekerjaan Anda dan keluar dari sistem secara aman.</p>
                      </div>
                  </div>
                  <button onClick={() => { if(confirm('Yakin ingin keluar?')) logout() }}
                    className="bg-rose-600 text-white px-10 py-4 rounded-2xl font-black text-sm hover:bg-rose-700 transition shadow-xl shadow-rose-200">
                    LOGOUT SEKARANG
                  </button>
              </div>
            </div>
          </div>
        )}

        {/* App Customization Tab */}
        {activeTab === 'app' && (
          <form onSubmit={handleUpdateSettings} className="p-10 space-y-8">
            <div className="bg-indigo-50/50 rounded-3xl p-6 border border-indigo-100 flex items-start gap-4 mb-2">
              <Smartphone size={24} className="text-indigo-600 mt-1" />
              <div>
                <h3 className="font-black text-indigo-900 text-lg tracking-tight">Kustomisasi Teks Aplikasi</h3>
                <p className="text-indigo-600 text-sm font-medium mt-1">Ubah kata-kata yang muncul di aplikasi pelanggan untuk menyesuaikan dengan gaya bahasa toko Anda. Kosongkan untuk menggunakan kata bawaan standar.</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Pencarian (Placeholder)</label>
                <input 
                  value={merchantForm.app_customization?.search_placeholder || ''} 
                  onChange={e => setMerchantForm({ ...merchantForm, app_customization: { ...merchantForm.app_customization, search_placeholder: e.target.value } })}
                  placeholder="Cth: Lagi mau makan apa?"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold text-slate-700 placeholder-slate-300" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Teks Promo (Pill Hijau)</label>
                <input 
                  value={merchantForm.app_customization?.promo_pill || ''} 
                  onChange={e => setMerchantForm({ ...merchantForm, app_customization: { ...merchantForm.app_customization, promo_pill: e.target.value } })}
                  placeholder="Cth: Pesan sekarang untuk antrean cepat!"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold text-slate-700 placeholder-slate-300" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Judul Flash Sale</label>
                <input 
                  value={merchantForm.app_customization?.flash_sale_title || ''} 
                  onChange={e => setMerchantForm({ ...merchantForm, app_customization: { ...merchantForm.app_customization, flash_sale_title: e.target.value } })}
                  placeholder="Cth: FLASH SALE Setiap Hari"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold text-slate-700 placeholder-slate-300" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 block ml-1">Teks Diskon Flash Sale</label>
                <input 
                  value={merchantForm.app_customization?.flash_sale_discount || ''} 
                  onChange={e => setMerchantForm({ ...merchantForm, app_customization: { ...merchantForm.app_customization, flash_sale_discount: e.target.value } })}
                  placeholder="Cth: 70%"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold text-slate-700 placeholder-slate-300" 
                />
              </div>
            </div>

            <div className="pt-6">
              <button type="submit" disabled={loading}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-slate-800 transition shadow-xl shadow-slate-200 uppercase tracking-wider flex items-center gap-2">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} SIMPAN PERUBAHAN
              </button>
            </div>
          </form>
        )}
          </div>
        </div>

        <MobileSimulator data={merchantForm} />
      </div>
    </div>
  )
}
