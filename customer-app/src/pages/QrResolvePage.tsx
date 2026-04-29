import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useCartStore } from '../store/cartStore'
import { Store } from 'lucide-react'

export default function QrResolvePage() {
  const { merchantSlug, tableToken } = useParams<{ merchantSlug: string; tableToken: string }>()
  const navigate = useNavigate()
  const setTableInfo = useCartStore(s => s.setTableInfo)

  useEffect(() => {
    if (!merchantSlug || !tableToken) return
    ;(async () => {
      try {
        const { data } = await api.get(`/public/qr/${merchantSlug}/${tableToken}`)
        
        setTableInfo({
          merchantId: data.merchant.id,
          merchantSlug,
          tableToken,
          tableNumber: data.table.table_number,
          merchantName: data.merchant.name,
          brandColor: data.merchant.brand_color ?? '#00AA5B',
          bannerUrl: data.merchant.banner_url ?? null,
          theme: data.merchant.theme ?? 'default',
          promoBanners: data.merchant.promo_banners ?? [],
          taxRate: data.merchant.tax_rate ?? 0,
          serviceRate: data.merchant.service_charge_rate ?? 0,
          isTaxEnabled: data.merchant.is_tax_enabled ?? false,
          isServiceEnabled: data.merchant.is_service_charge_enabled ?? false,
          appCustomization: data.merchant.app_customization ?? null,
        })

        // Always go to menu first — no login gate on landing
        navigate(`/${merchantSlug}/${tableToken}/menu`, { replace: true })
      } catch {
        navigate('/not-found', { replace: true })
      }
    })()
  }, [merchantSlug, tableToken])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 fade-in relative overflow-hidden">
      {/* Immersive Photo Background Placeholder */}
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-slate-900/40 backdrop-blur-sm" />
      
      <div className="text-center relative z-10 slide-up">
        <div className="w-24 h-24 rounded-[2.5rem] bg-white/10 backdrop-blur-xl shadow-2xl flex items-center justify-center mx-auto mb-8 relative border border-white/20 group">
           <Store className="relative z-10 text-emerald-400 animate-pulse drop-shadow-md" size={40} />
        </div>
        
        <div className="flex flex-col items-center gap-4 bg-white/5 px-8 py-3 rounded-full backdrop-blur-md border border-white/10">
          <div className="flex gap-1.5 align-middle">
             <span className="text-emerald-400 text-sm font-bold tracking-widest uppercase">Membuka Menu</span>
             <div className="flex gap-1 items-center ml-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
