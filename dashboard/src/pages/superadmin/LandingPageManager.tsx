import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Globe, Save, Loader2, Sparkles, Smartphone, Calculator, FileText, CheckCircle2, ShoppingBag, UtensilsCrossed } from 'lucide-react'

interface PricingItem {
  id: string
  key: string
  label: string
  value: number | null
  text_value: string | null
  currency: string
  notes: string | null
}

export default function LandingPageManager() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState<'fnb' | 'retail'>('fnb')
  const [formState, setFormState] = useState<Record<string, { value: number | null; text_value: string | null }>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['platform-pricing-list'],
    queryFn: () => api.get('/super-admin/pricing').then(r => r.data),
  })

  const pricingList: PricingItem[] = data?.pricing ?? []
  
  // Sync DB pricing list into local form state
  useEffect(() => {
    if (pricingList.length > 0) {
      const state: typeof formState = {}
      pricingList.forEach(item => {
        state[item.key] = {
          value: item.value !== null ? Number(item.value) : null,
          text_value: item.text_value
        }
      })
      setFormState(state)
    }
  }, [data])

  const saveMutation = useMutation({
    mutationFn: ({ key, payload }: { key: string; payload: any }) => api.put(`/super-admin/pricing/${key}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['platform-pricing-list'] })
      toast.success('Configuration saved successfully!')
    },
    onError: () => {
      toast.error('Failed to save configuration.')
    }
  })

  const handleChange = (key: string, field: 'value' | 'text_value', val: any) => {
    setFormState(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: val === '' ? null : (field === 'value' ? Number(val) : val)
      }
    }))
  }

  const handleSave = (key: string) => {
    const item = formState[key]
    if (!item) return
    saveMutation.mutate({
      key,
      payload: {
        value: item.value,
        text_value: item.text_value,
        notes: 'Updated via Super Admin Landing Page Manager'
      }
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    )
  }

  // Define keys for Fnb
  const fnbKeys = {
    copy: ['landing_promo_badge', 'landing_headline', 'landing_description'],
    prices: ['landing_starter_price', 'landing_pro_price', 'landing_outlet_price'],
    addons: ['landing_delivery_price', 'landing_crm_price', 'landing_accounting_price']
  }

  // Define keys for Retail
  const retailKeys = {
    copy: ['landing_promo_badge', 'landing_retail_headline', 'landing_retail_description'],
    prices: ['landing_retail_starter_price', 'landing_retail_pro_price', 'landing_retail_outlet_price'],
    addons: ['landing_retail_ecommerce_price', 'landing_retail_grosir_price', 'landing_retail_accounting_price']
  }

  const currentKeys = activeTab === 'fnb' ? fnbKeys : retailKeys

  const getFilteredItems = (keys: string[]) => {
    return pricingList.filter(item => keys.includes(item.key))
      // Maintain the order defined in the keys array
      .sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key))
  }

  const renderConfigRow = (item: PricingItem) => {
    const current = formState[item.key] || { value: null, text_value: null }
    const isText = item.key.endsWith('_badge') || item.key.endsWith('_headline') || item.key.endsWith('_description')
    const isPending = saveMutation.isPending && saveMutation.variables?.key === item.key

    return (
      <div key={item.key} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-slate-100/50">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{item.label}</label>
          <p className="text-[11px] text-slate-500 font-medium">Database Key: <code className="font-mono bg-white border border-slate-200 px-1 py-0.5 rounded text-indigo-600">{item.key}</code></p>
          
          <div className="mt-3">
            {isText ? (
              item.key.endsWith('_description') ? (
                <textarea
                  value={current.text_value || ''}
                  onChange={e => handleChange(item.key, 'text_value', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white text-slate-800 text-sm font-semibold"
                />
              ) : (
                <input
                  type="text"
                  value={current.text_value || ''}
                  onChange={e => handleChange(item.key, 'text_value', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white text-slate-800 text-sm font-semibold"
                />
              )
            ) : (
              <div className="relative max-w-xs">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">Rp</span>
                <input
                  type="number"
                  value={current.value ?? ''}
                  onChange={e => handleChange(item.key, 'value', e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white text-slate-800 font-extrabold text-sm"
                />
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => handleSave(item.key)}
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs uppercase tracking-wider py-3 px-5 rounded-xl flex items-center justify-center gap-2 self-start md:self-center shrink-0 transition shadow-md hover:shadow-lg active:scale-95"
        >
          {isPending ? (
            <Loader2 className="animate-spin" size={14} />
          ) : (
            <Save size={14} />
          )}
          Simpan
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 font-sans selection:bg-slate-900 selection:text-white">
      
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Atur Konten Landing Page</h1>
          <p className="text-slate-500 text-xs mt-1">Ubah teks branding, deskripsi, headline, dan harga paket penjualan secara real-time</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
          <Globe className="text-indigo-600 animate-pulse" size={16} />
          <span className="text-[12px] font-bold text-slate-600">Terhubung ke Landing Page</span>
        </div>
      </div>

      {/* TAB SWITCHER */}
      <div className="flex border border-slate-200/60 bg-white p-1.5 rounded-2xl max-w-md shadow-sm">
        <button
          onClick={() => setActiveTab('fnb')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${activeTab === 'fnb' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <UtensilsCrossed size={14} />
          🍽️ Modul F&B
        </button>
        <button
          onClick={() => setActiveTab('retail')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${activeTab === 'retail' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <ShoppingBag size={14} />
          🛍️ Modul Ritel
        </button>
      </div>

      {/* SECTION 1: TEXT BRANDING COPY */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {activeTab === 'fnb' ? 'Branding & Teks Hero F&B' : 'Branding & Teks Hero Ritel'}
            </h2>
            <p className="text-[11px] text-slate-400">Judul utama (headline), deskripsi singkat, dan promo badge landing page</p>
          </div>
        </div>

        <div className="space-y-4">
          {getFilteredItems(currentKeys.copy).map(renderConfigRow)}
        </div>
      </div>

      {/* SECTION 2: CORE PRICING CONFIG */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Calculator size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {activeTab === 'fnb' ? 'Harga Paket Utama F&B' : 'Harga Paket Utama Ritel'}
            </h2>
            <p className="text-[11px] text-slate-400">Harga bulanan untuk paket Starter, Pro, dan biaya tambahan outlet cabang</p>
          </div>
        </div>

        <div className="space-y-4">
          {getFilteredItems(currentKeys.prices).map(renderConfigRow)}
        </div>
      </div>

      {/* SECTION 3: ADDON MODULES COST */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Smartphone size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {activeTab === 'fnb' ? 'Biaya Add-on Premium F&B' : 'Biaya Add-on Premium Ritel'}
            </h2>
            <p className="text-[11px] text-slate-400">Biaya modul integrasi GrabFood/GoFood, CRM Blast WhatsApp, dan accounting</p>
          </div>
        </div>

        <div className="space-y-4">
          {getFilteredItems(currentKeys.addons).map(renderConfigRow)}
        </div>
      </div>

      {/* INFO FOOTER SECTION */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-indigo-400 shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm">Bagaimana ini bekerja?</h4>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Setiap nilai yang diubah di sini disimpan langsung di database. Landing page KasirQ dikonfigurasi untuk memuat nilai ini secara dinamis melalui API publik. 
              Ini menghindari keharusan melakukan perubahan kode keras (hardcoding) setiap kali Anda merilis promosi baru atau mengubah harga platform.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
