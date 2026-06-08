import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useCartStore } from '../store/cartStore'
import {
  Search, Minus, Plus, ShoppingCart,
  X, ChevronRight, MapPin, Heart, FileText, Utensils, Zap, ArrowLeft, ClipboardList
} from 'lucide-react'
import toast from 'react-hot-toast'

interface MenuItem {
  id: string; name: string; description: string; price: number
  photo_url: string; labels: string[]; is_available: boolean; category_id: string
}
interface Category { id: string; name: string; icon: string; color: string }

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

const LABEL_CONFIG: Record<string, { emoji: string; color: string; bg: string }> = {
  best_seller: { emoji: '🔥', color: '#C2410C', bg: '#FFF7ED' },
  new:         { emoji: '✨', color: '#065F46', bg: '#ECFDF5' },
  recommended: { emoji: '⭐', color: '#1E40AF', bg: '#EFF6FF' },
  spicy:       { emoji: '🌶️', color: '#991B1B', bg: '#FEF2F2' },
}

const CAT_ICONS = (name: string, idx: number) => {
  const n = name.toLowerCase()
  if (n.includes('minum') || n.includes('kopi') || n.includes('es') || n.includes('jus')) return '🧋'
  if (n.includes('snack') || n.includes('cemilan') || n.includes('goreng')) return '🍟'
  if (n.includes('makan') || n.includes('utama') || n.includes('nasi')) return '🍛'
  if (n.includes('dessert') || n.includes('manis') || n.includes('kue')) return '🍰'
  if (n.includes('sayur') || n.includes('salad')) return '🥗'
  return ['🍔','🍕','🍲','🥩','🍣','🥗','🍜','🫕'][idx % 8]
}

const CAT_COLORS = (name: string, idx: number) => {
  const n = name.toLowerCase()
  if (n.includes('minum') || n.includes('kopi') || n.includes('es') || n.includes('jus') || n.includes('drink') || n.includes('teh') || n.includes('tea')) return '#3B82F6' // Sky Blue
  if (n.includes('snack') || n.includes('cemilan') || n.includes('goreng') || n.includes('side') || n.includes('krupuk') || n.includes('kerupuk')) return '#8B5CF6' // Purple
  if (n.includes('makan') || n.includes('utama') || n.includes('nasi') || n.includes('mie') || n.includes('food') || n.includes('ayam') || n.includes('sate') || n.includes('bakso')) return '#EF4444' // Red / Crimson
  if (n.includes('dessert') || n.includes('manis') || n.includes('kue') || n.includes('roti') || n.includes('pisang')) return '#EC4899' // Pink / Rose
  if (n.includes('sayur') || n.includes('salad') || n.includes('sehat')) return '#10B981' // Emerald Green
  
  const colors = ['#EF4444', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#06B6D4', '#6366F1']
  return colors[idx % colors.length]
}

export default function CustomerMenuPage() {
  const { merchantSlug, tableToken } = useParams<{ merchantSlug: string; tableToken: string }>()
  const navigate = useNavigate()
  const {
    merchantName, brandColor, tableNumber, items: cartItems, bannerUrl,
    addItem, updateQty, taxRate, serviceRate, isTaxEnabled, isServiceEnabled, appCustomization, promoBanners
  } = useCartStore()

  const [menuData, setMenuData] = useState<{ categories: Category[]; items: MenuItem[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [showPromo, setShowPromo] = useState(false)
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null)
  const [detailQty, setDetailQty] = useState(1)
  const [headerShrunk, setHeaderShrunk] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [favSheetOpen, setFavSheetOpen] = useState(false)
  const [activeOrder, setActiveOrder] = useState<{ id: string; status: string; order_number: string } | null>(null)
  const [cartBumping, setCartBumping] = useState(false)
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0)
  const tabBarRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (cartBumping) {
      const t = setTimeout(() => setCartBumping(false), 450)
      return () => clearTimeout(t)
    }
  }, [cartBumping])

  useEffect(() => {
    if (!promoBanners || promoBanners.length <= 1) return
    const timer = setInterval(() => {
      setCurrentBannerIdx(idx => (idx + 1) % promoBanners.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [promoBanners])

  const handleAddItem = (item: { id: string; name: string; price: number }) => {
    addItem({ menu_item_id: item.id, name: item.name, price: item.price })
    setCartBumping(true)
  }

  const handleUpdateQty = (id: string, nextQty: number, prevQty: number) => {
    updateQty(id, nextQty)
    if (nextQty > prevQty) {
      setCartBumping(true)
    }
  }

  useEffect(() => {
    const saved = localStorage.getItem('cust_faves')
    if (saved) setFavorites(JSON.parse(saved))
  }, [])

  // Poll active order status
  useEffect(() => {
    const lastOrderId = localStorage.getItem(`lastOrder_${merchantSlug}`)
    if (!lastOrderId) return
    const poll = () => {
      api.get(`/public/orders/${lastOrderId}/status`)
        .then(r => {
          const o = r.data.order
          if (o && !['completed', 'cancelled'].includes(o.status)) {
            setActiveOrder({ id: o.id, status: o.status, order_number: o.order_number })
          } else {
            setActiveOrder(null)
          }
        })
        .catch(() => setActiveOrder(null))
    }
    poll()
    const t = setInterval(poll, 10000)
    return () => clearInterval(t)
  }, [merchantSlug])

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const next = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id]
    setFavorites(next)
    localStorage.setItem('cust_faves', JSON.stringify(next))
    if (!favorites.includes(id)) toast.success('Tersimpan di Favorit ❤️', { duration: 1800 })
  }

  const lastOrderId = localStorage.getItem(`lastOrder_${merchantSlug}`)
  const primary = brandColor || '#00AA5B'

  useEffect(() => {
    if (!merchantSlug) return
    api.get(`/public/menu/${merchantSlug}`)
      .then(r => { 
        setMenuData(r.data)
        setLoading(false)
        // Show promo popup if available and not shown in current session
        if (promoBanners && promoBanners.length > 0 && !sessionStorage.getItem('promo_shown')) {
          setTimeout(() => {
            setShowPromo(true)
            sessionStorage.setItem('promo_shown', 'true')
          }, 800)
        }
      })
      .catch(() => setLoading(false))
  }, [merchantSlug, promoBanners])

  useEffect(() => {
    const onScroll = () => setHeaderShrunk(window.scrollY > 100)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0)
  const cartSubtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0)
  const svcAmt = isServiceEnabled ? cartSubtotal * (serviceRate / 100) : 0
  const taxAmt = isTaxEnabled ? (cartSubtotal + svcAmt) * (taxRate / 100) : 0
  const cartTotal = cartSubtotal + svcAmt + taxAmt

  const filteredItems = (menuData?.items ?? []).filter(item => {
    const matchCat = activeCategory === 'all' || item.category_id === activeCategory
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch && item.is_available
  })

  const getQty = (id: string) => cartItems.find(i => i.menu_item_id === id)?.quantity ?? 0

  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Pagi' : hour < 15 ? 'Siang' : hour < 18 ? 'Sore' : 'Malam'
  const mealHint = hour < 11 ? 'Sarapan' : hour < 15 ? 'Makan Siang' : hour < 18 ? 'Cemilan' : 'Makan Malam'

  const categories = [
    { id: 'all', name: 'Semua', emoji: '🍽️', color: '#1E293B' },
    ...(menuData?.categories ?? []).map((c, i) => ({ 
      id: c.id, 
      name: c.name, 
      emoji: c.icon || CAT_ICONS(c.name, i),
      color: c.color || CAT_COLORS(c.name, i)
    }))
  ]

  const promoItems = (menuData?.items ?? [])
    .filter(i => i.labels?.some(l => ['recommended','best_seller'].includes(l)))
    .slice(0, 6)

  const scrollCatIntoView = (catId: string) => {
    setActiveCategory(catId)
    if (tabBarRef.current) {
      const btn = tabBarRef.current.querySelector(`[data-cat="${catId}"]`) as HTMLElement
      btn?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans overflow-x-hidden">

      {/* ══════════════════════════════════════════
          COMPACT STICKY HEADER
      ══════════════════════════════════════════ */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        headerShrunk ? 'bg-white shadow-[0_1px_0_rgba(0,0,0,0.06)]' : 'bg-transparent'
      }`}>
        <div className="flex items-center gap-3 px-4 py-2.5">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm border border-slate-200 shrink-0"
          >
            <ArrowLeft size={16} className="text-slate-700" />
          </button>

          {headerShrunk ? (
            <div className="flex-1 min-w-0">
              <p className="font-black text-[13px] text-slate-900 truncate">{merchantName}</p>
              <p className="text-[10px] text-slate-500 font-medium">Meja {tableNumber}</p>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-slate-900/80 rounded-full px-3 py-1 flex-1 min-w-0">
              <MapPin size={10} className="text-white shrink-0" />
              <span className="text-[11px] font-bold text-white truncate">Meja {tableNumber}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (!favorites.length) { toast('Belum ada favorit', { icon: '💔' }); return }
                setFavSheetOpen(true)
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm border border-slate-200"
            >
              <Heart size={14} className={favorites.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600'} />
            </button>
            <button
              onClick={() => {
                if (lastOrderId) navigate(`/${merchantSlug}/${tableToken}/order/${lastOrderId}/status`)
                else toast('Belum ada pesanan', { icon: '📋' })
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm border border-slate-200 relative"
            >
              <FileText size={14} className="text-slate-600" />
              {lastOrderId && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full border border-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          HERO — COMPACT (tidak boros ruang)
      ══════════════════════════════════════════ */}
      <div className="relative h-48 bg-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 scale-105"
          style={{
            backgroundImage: `url(${bannerUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80'})`,
            backgroundSize: 'cover', backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black text-white bg-slate-800/80 px-2 py-0.5 rounded-full mb-1.5 uppercase tracking-widest">
              Selamat {greeting} 👋
            </span>
            <h1 className="text-[22px] font-black text-white leading-tight tracking-tight">
              {merchantName}
            </h1>
            <p className="text-[11px] text-white/70 font-semibold mt-0.5">
              {appCustomization?.promo_pill || `Menu ${mealHint} siap untukmu`}
            </p>
          </div>
          <div
             className="w-12 h-12 rounded-2xl border-2 border-white/20 overflow-hidden shadow-xl shrink-0"
             style={{ background: '#1E293B' }}
           >
            <div className="w-full h-full flex items-center justify-center text-2xl">🏪</div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SEARCH BAR — directly below hero
      ══════════════════════════════════════════ */}
      <div className="bg-white px-4 py-3 shadow-[0_1px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2.5">
          <Search size={15} className="text-slate-400 shrink-0" />
          <input
            ref={searchRef}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={appCustomization?.search_placeholder || `Cari menu ${mealHint.toLowerCase()}...`}
            className="flex-1 bg-transparent text-[13px] font-semibold text-slate-800 focus:outline-none placeholder-slate-400"
          />
          {search ? (
            <button onClick={() => setSearch('')} className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-300">
              <X size={10} className="text-slate-600" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (!menuData?.items.length) return
                const item = menuData.items[Math.floor(Math.random() * menuData.items.length)]
                setDetailItem(item); setDetailQty(1)
                toast('🎲 Pilih menu acak!', { duration: 1500 })
              }}
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: '#6366F118' }}
            >
              <Utensils size={13} style={{ color: '#6366F1' }} />
            </button>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          PROMO BANNER CAROUSEL
      ══════════════════════════════════════════ */}
      {!loading && promoBanners && promoBanners.length > 0 && !search && activeCategory === 'all' && (
        <div className="bg-white px-4 py-3 border-b border-slate-100">
          <div className="relative h-36 rounded-2xl overflow-hidden shadow-md">
            <div 
              className="flex transition-transform duration-500 ease-out h-full"
              style={{ transform: `translateX(-${currentBannerIdx * 100}%)` }}
            >
              {promoBanners.map((banner, idx) => (
                <div key={idx} className="w-full h-full shrink-0 relative">
                  <img 
                    src={banner.image_url || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'} 
                    className="w-full h-full object-cover" 
                    alt={banner.title} 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-4">
                    <span className="self-start inline-flex items-center gap-1 text-[8px] font-black text-white bg-red-600 px-2 py-0.5 rounded-full uppercase tracking-wider mb-1">
                      PROMO TERBARU
                    </span>
                    <h3 className="text-white text-[14px] font-black leading-snug drop-shadow-sm line-clamp-1">{banner.title}</h3>
                    <p className="text-white/80 text-[10px] font-medium line-clamp-1 mt-0.5">{banner.description}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Dots */}
            {promoBanners.length > 1 && (
              <div className="absolute bottom-2.5 right-4 flex gap-1 z-10">
                {promoBanners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentBannerIdx(idx)}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{ 
                      width: currentBannerIdx === idx ? '12px' : '4px',
                      backgroundColor: currentBannerIdx === idx ? '#6366F1' : 'rgba(255, 255, 255, 0.4)' 
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          STICKY CATEGORY TAB BAR
      ══════════════════════════════════════════ */}
      <div
        className="sticky top-[52px] z-40 bg-white border-b border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
        ref={tabBarRef}
      >
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide px-3 py-2">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              data-cat={cat.id}
              onClick={() => scrollCatIntoView(cat.id)}
              className={`stagger-item flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-all card-press ${
                activeCategory === cat.id
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
              }`}
              style={activeCategory === cat.id 
                ? { background: cat.color, animationDelay: `${idx * 40}ms` } 
                : { animationDelay: `${idx * 40}ms` }}
            >
              <span className="text-[13px]">{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          PROMO STRIP — slim horizontal cards
      ══════════════════════════════════════════ */}
      {!loading && promoItems.length > 0 && !search && activeCategory === 'all' && (
        <div className="bg-white mt-2">
          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md flex items-center justify-center animate-pulse" style={{ background: '#F59E0B' }}>
                <Zap size={11} className="text-white" />
              </div>
              <span className="text-[13px] font-black text-slate-900">
                {appCustomization?.flash_sale_title || 'Menu Unggulan'}
              </span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: '#EF4444' }}>
              🔥 HOT
            </span>
          </div>

          {/* Horizontal scroll cards — compact */}
          <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 pb-4">
            {promoItems.map((item, idx) => {
              const qty = getQty(item.id)
              const itemColor = categories.find(c => c.id === item.category_id)?.color || primary
              return (
                <div
                  key={item.id}
                  onClick={() => { setDetailItem(item); setDetailQty(1) }}
                  className="stagger-item shrink-0 w-[130px] bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm active:scale-[0.97] transition-all card-press"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="relative h-[90px] bg-slate-100 overflow-hidden">
                    <img
                      src={item.photo_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                    />
                    {item.labels?.[0] && LABEL_CONFIG[item.labels[0]] && (
                      <span className="absolute top-1.5 left-1.5 text-[9px] font-black px-1.5 py-0.5 rounded-full"
                        style={{ background: LABEL_CONFIG[item.labels[0]].bg, color: LABEL_CONFIG[item.labels[0]].color }}>
                        {LABEL_CONFIG[item.labels[0]].emoji} {item.labels[0] === 'best_seller' ? 'Terlaris' : item.labels[0] === 'recommended' ? 'Pilihan' : item.labels[0] === 'new' ? 'Baru' : 'Pedas'}
                      </span>
                    )}
                  </div>
                  <div className="p-2">
                    <p className="text-[12px] font-black text-slate-900 line-clamp-1 mb-1">{item.name}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black" style={{ color: itemColor }}>{formatRp(item.price)}</span>
                      <div onClick={e => e.stopPropagation()}>
                        {qty === 0 ? (
                          <button
                            onClick={() => handleAddItem(item)}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white shadow-sm"
                            style={{ background: itemColor }}
                          >
                            <Plus size={12} />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleUpdateQty(item.id, qty - 1, qty)} className="w-5 h-5 rounded-full border flex items-center justify-center" style={{ borderColor: itemColor, color: itemColor }}>
                              <Minus size={9} />
                            </button>
                            <span className="text-[11px] font-black" style={{ color: itemColor }}>{qty}</span>
                            <button onClick={() => handleUpdateQty(item.id, qty + 1, qty)} className="w-5 h-5 rounded-full flex items-center justify-center text-white" style={{ background: itemColor }}>
                              <Plus size={9} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MAIN MENU GRID — 2 columns, compact
      ══════════════════════════════════════════ */}
      <div className="px-3 py-3" id="full-menu">
        {/* Section label */}
        {!search && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[12px] font-black text-slate-800">
              {activeCategory === 'all' ? `Semua Menu` : categories.find(c => c.id === activeCategory)?.name}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">({filteredItems.length} menu)</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-[16px] overflow-hidden animate-pulse">
                <div className="h-[110px] bg-slate-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-slate-200 rounded-full w-3/4" />
                  <div className="h-3 bg-slate-200 rounded-full w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map(item => {
              const qty = getQty(item.id)
              const label = item.labels?.find(l => LABEL_CONFIG[l])
              const itemColor = categories.find(c => c.id === item.category_id)?.color || primary
              return (
                <div
                  key={item.id}
                  onClick={() => { setDetailItem(item); setDetailQty(1) }}
                  className="bg-white rounded-[16px] overflow-hidden border border-slate-100/80 shadow-sm active:scale-[0.97] transition-all"
                >
                  {/* Image */}
                  <div className="relative h-[110px] bg-slate-100">
                    <img
                      src={item.photo_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80'}
                      className="w-full h-full object-cover"
                    />
                    {/* Label badge */}
                    {label && (
                      <span
                        className="absolute top-2 left-2 text-[9px] font-black px-1.5 py-0.5 rounded-md"
                        style={{ background: LABEL_CONFIG[label].bg, color: LABEL_CONFIG[label].color }}
                      >
                        {LABEL_CONFIG[label].emoji} {label === 'best_seller' ? 'Terlaris' : label === 'new' ? 'Baru' : label === 'recommended' ? 'Pilihan' : 'Pedas'}
                      </span>
                    )}
                    {/* Favorite button */}
                    <button
                      onClick={e => toggleFavorite(item.id, e)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm active:scale-75 transition-transform"
                    >
                      <Heart size={11} className={favorites.includes(item.id) ? 'text-rose-500 fill-rose-500' : 'text-slate-400'} />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-2.5">
                    <p className="text-[12.5px] font-black text-slate-900 line-clamp-1 mb-0.5">{item.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium line-clamp-1 mb-2">
                      {item.description || merchantName}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-black" style={{ color: itemColor }}>
                        {formatRp(item.price)}
                      </span>
                      <div onClick={e => e.stopPropagation()}>
                        {qty === 0 ? (
                          <button
                            onClick={() => handleAddItem(item)}
                            className="h-7 px-3 rounded-full text-[11px] font-black text-white flex items-center gap-1"
                            style={{ background: itemColor }}
                          >
                            <Plus size={11} /> Tambah
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 border rounded-full px-1.5 py-0.5" style={{ borderColor: itemColor }}>
                            <button onClick={() => handleUpdateQty(item.id, qty - 1, qty)} className="w-5 h-5 rounded-full flex items-center justify-center" style={{ color: itemColor }}>
                              <Minus size={10} />
                            </button>
                            <span className="text-[12px] font-black min-w-[14px] text-center" style={{ color: itemColor }}>{qty}</span>
                            <button onClick={() => handleUpdateQty(item.id, qty + 1, qty)} className="w-5 h-5 rounded-full flex items-center justify-center text-white" style={{ background: itemColor }}>
                              <Plus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Empty */}
        {!loading && filteredItems.length === 0 && (
          <div className="flex flex-col items-center py-16 text-slate-400">
            <span className="text-5xl mb-3">🍽️</span>
            <p className="font-black text-slate-600 text-[14px]">Tidak ditemukan</p>
            <p className="text-[12px] mt-1 text-center">Coba kata kunci lain atau<br />pilih kategori "Semua"</p>
          </div>
        )}

        <div className="h-4" />
      </div>

      {/* ══ ACTIVE ORDER BAR ══════════════════════════════════════ */}
      {activeOrder && (
        <div className="fixed bottom-[72px] left-0 right-0 z-40 px-3">
          <button
            onClick={() => navigate(`/${merchantSlug}/${tableToken}/order/${activeOrder.id}/status`)}
            className="w-full flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-lg"
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: primary }}>
              <ClipboardList size={15} className="text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-[11px] font-black text-slate-900">Pesanan aktif #{activeOrder.order_number?.slice(-5)}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] font-semibold text-slate-500">
                  {activeOrder.status === 'created' ? 'Menunggu konfirmasi'
                    : activeOrder.status === 'confirmed' ? 'Pesanan dikonfirmasi'
                    : activeOrder.status === 'preparing' ? 'Sedang dimasak 🍳'
                    : 'Siap disajikan! 🔔'}
                </p>
              </div>
            </div>
            <ChevronRight size={14} className="text-slate-400" />
          </button>
        </div>
      )}

      {/* ══ STICKY CART BAR ═══════════════════════════════════════════ */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-3 bg-white border-t border-slate-200">
          <button
            onClick={() => navigate(`/${merchantSlug}/${tableToken}/cart`)}
            className={`w-full h-13 rounded-2xl flex items-center justify-between px-4 py-3 text-white shadow-lg active:scale-[0.98] transition-all ${
              cartBumping ? 'animate-cart-bump' : ''
            }`}
            style={{ background: '#10B981' }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart size={18} className="text-white" />
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-white rounded-full text-[9px] font-black flex items-center justify-center" style={{ color: '#F43F5E' }}>
                  {cartCount}
                </span>
              </div>
              <div className="text-left">
                <p className="text-[10px] text-white/80 font-semibold leading-none">Total pesanan</p>
                <p className="text-[15px] font-black leading-tight">{formatRp(cartTotal)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-xl">
              <span className="text-[12px] font-black">Checkout</span>
              <ChevronRight size={14} strokeWidth={2.5} />
            </div>
          </button>
        </div>
      )}

      {/* ══ DETAIL BOTTOM SHEET ═════════════════════════════════════ */}
      {detailItem && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end" onClick={() => setDetailItem(null)}>
          <div className="absolute inset-0 bg-black/60" />
          <div
            className="relative bg-white rounded-t-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative h-52 bg-slate-100 shrink-0">
              <img
                src={detailItem.photo_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <button
                onClick={() => setDetailItem(null)}
                className="absolute top-4 right-4 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
              {detailItem.labels && detailItem.labels.length > 0 && (
                <div className="absolute bottom-3 left-3 flex gap-1.5">
                  {detailItem.labels.filter(l => LABEL_CONFIG[l]).map(l => (
                    <span key={l} className="text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: LABEL_CONFIG[l].bg + 'dd', color: LABEL_CONFIG[l].color }}>
                      {LABEL_CONFIG[l].emoji} {l === 'best_seller' ? 'Terlaris' : l === 'new' ? 'Baru' : l === 'recommended' ? 'Pilihan' : 'Pedas'}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {(() => {
              const detailItemColor = categories.find(c => c.id === detailItem.category_id)?.color || '#6366F1'
              return (
                <>
                  <div className="p-4 overflow-y-auto">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h2 className="text-[20px] font-black text-slate-900 leading-tight flex-1">{detailItem.name}</h2>
                      <p className="text-[18px] font-black shrink-0" style={{ color: detailItemColor }}>{formatRp(detailItem.price)}</p>
                    </div>
                    <p className="text-[13px] text-slate-500 leading-relaxed">
                      {detailItem.description || 'Hidangan spesial yang disiapkan dengan bahan pilihan berkualitas tinggi.'}
                    </p>
                  </div>
                  <div className="p-4 border-t border-slate-100 flex items-center gap-3 bg-white">
                    <div className="flex items-center gap-3 bg-slate-100 rounded-2xl p-1.5">
                      <button
                        onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                        disabled={detailQty <= 1}
                        className="w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-30 transition-opacity"
                        style={{ background: detailQty > 1 ? detailItemColor : undefined, color: detailQty > 1 ? 'white' : '#94A3B8' }}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-[18px] font-black text-slate-900 min-w-[24px] text-center">{detailQty}</span>
                      <button
                        onClick={() => setDetailQty(detailQty + 1)}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                        style={{ background: detailItemColor }}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        for (let i = 0; i < detailQty; i++) {
                          addItem({ menu_item_id: detailItem.id, name: detailItem.name, price: detailItem.price })
                        }
                        setCartBumping(true)
                        toast.success(`${detailItem.name} ditambahkan!`, { duration: 1500 })
                        setDetailItem(null)
                      }}
                      className="flex-1 h-[52px] rounded-2xl font-black text-[14px] text-white flex items-center justify-between px-5 shadow-lg active:scale-[0.98] transition-all"
                      style={{ background: detailItemColor }}
                    >
                      <span>Tambahkan</span>
                      <span className="font-black opacity-90">{formatRp(detailItem.price * detailQty)}</span>
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* ══ FAVORITE SHEET ══════════════════════════════════════════ */}
      {favSheetOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end" onClick={() => setFavSheetOpen(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative bg-white rounded-t-3xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-rose-500 fill-rose-500" />
                <h3 className="font-black text-slate-900 text-[15px]">Menu Favoritmu</h3>
                <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-600 text-[10px] font-black flex items-center justify-center">{favorites.length}</span>
              </div>
              <button onClick={() => setFavSheetOpen(false)} className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
                <X size={14} className="text-slate-600" />
              </button>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1">
              {(menuData?.items ?? []).filter(i => favorites.includes(i.id)).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <Heart size={40} className="mb-3 opacity-30" />
                  <p className="text-[13px] font-semibold">Menu favorit sudah dihapus</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {(menuData?.items ?? []).filter(i => favorites.includes(i.id)).map(item => {
                    const qty = getQty(item.id)
                    const itemColor = categories.find(c => c.id === item.category_id)?.color || '#6366F1'
                    return (
                      <div key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                          <img src={item.photo_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80'} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-black text-slate-900 truncate">{item.name}</p>
                          <p className="text-[12px] font-black mt-0.5" style={{ color: itemColor }}>{formatRp(item.price)}</p>
                        </div>
                        <div onClick={e => e.stopPropagation()}>
                          {qty === 0 ? (
                            <button
                              onClick={() => { handleAddItem(item); toast.success('Ditambah!', { duration: 1000 }) }}
                              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
                              style={{ background: itemColor }}>
                              <Plus size={16} />
                            </button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button onClick={() => handleUpdateQty(item.id, qty - 1, qty)} className="w-7 h-7 rounded-full border-2 flex items-center justify-center" style={{ borderColor: itemColor, color: itemColor }}><Minus size={11} /></button>
                              <span className="text-[13px] font-black" style={{ color: itemColor }}>{qty}</span>
                              <button onClick={() => handleUpdateQty(item.id, qty + 1, qty)} className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ background: itemColor }}><Plus size={11} /></button>
                            </div>
                          )}
                        </div>
                        <button onClick={() => toggleFavorite(item.id)} className="w-7 h-7 flex items-center justify-center">
                          <Heart size={14} className="text-rose-500 fill-rose-500" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer CTA */}
            {cartCount > 0 && (
              <div className="px-5 py-4 border-t border-slate-100">
                <button onClick={() => { setFavSheetOpen(false); navigate(`/${merchantSlug}/${tableToken}/cart`) }}
                  className="w-full py-3.5 rounded-2xl font-black text-[13px] text-white flex items-center justify-center gap-2 transition active:scale-[0.98]"
                  style={{ background: '#6366F1' }}>
                  <ShoppingCart size={15} /> Lihat Keranjang ({cartCount} item)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ PROMO POPUP MODAL ══════════════════════════════════════ */}
      {showPromo && promoBanners && promoBanners.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 transition-opacity" onClick={() => setShowPromo(false)} />
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-sm pop-in relative z-10 border border-slate-100 flex flex-col">
            {/* Image */}
            <div className="relative h-48 bg-slate-100 shrink-0">
              <img
                src={promoBanners[0].image_url || 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=800&q=80'}
                className="w-full h-full object-cover"
                alt="Promo"
              />
              <button
                onClick={() => setShowPromo(false)}
                className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
            {/* Info */}
            <div className="p-5 text-center">
              <span className="inline-block px-3 py-1 bg-red-100 text-red-600 rounded-full text-[10px] font-black tracking-wider uppercase mb-2">
                Promo Spesial! 📣
              </span>
              <h3 className="text-[17px] font-black text-slate-900 leading-snug">
                {promoBanners[0].title}
              </h3>
              <p className="text-[12px] text-slate-500 mt-2 leading-relaxed">
                {promoBanners[0].description}
              </p>
              <button
                onClick={() => setShowPromo(false)}
                className="w-full h-11 rounded-2xl text-[13px] font-black text-white mt-5 transition-all shadow-md active:scale-95 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #EF4444, #F59E0B)' }}
              >
                Ambil Promonya!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

