import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { CheckCircle2, Clock, ChefHat, Bell, XCircle, ChevronLeft, Receipt, Copy, Star, Plus, Share2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

interface Order {
  id: string; order_number: string; status: string; grand_total: number; created_at: string
  order_type?: string
  table?: { table_number: string }
  items?: Array<{ item_name_snapshot: string; quantity: number; subtotal: number; notes: string }>
  payment?: { status: string; method: string; amount: number }
  merchant?: {
    name: string; brand_color: string; slug?: string
    bank_name?: string; bank_account_no?: string; bank_account_name?: string
    is_transfer_enabled?: boolean;
  }
}

const STATUS_FLOW = ['created', 'confirmed', 'preparing', 'ready', 'completed']

const STATUS_INFO: Record<string, { label: string; desc: string; icon: React.ReactNode; color: string; bg: string; emoji: string }> = {
  created:   { label: 'Menunggu Konfirmasi', desc: 'Kasir sedang memeriksa pesananmu.',            icon: <Clock size={24}/>,        color: '#6366f1', bg: '#e0e7ff', emoji: '⏳' },
  confirmed: { label: 'Pesanan Diterima',    desc: 'Hore! Pesanan dikonfirmasi oleh kasir.',        icon: <CheckCircle2 size={24}/>, color: '#3b82f6', bg: '#dbeafe', emoji: '✅' },
  preparing: { label: 'Sedang Dimasak',      desc: 'Makananmu sedang disiapkan dengan cinta 🍳',    icon: <ChefHat size={24}/>,      color: '#f97316', bg: '#ffedd5', emoji: '🍳' },
  ready:     { label: 'Siap Disajikan!',     desc: 'Makanan siap! Sebentar lagi sampai ke mejamu.', icon: <Bell size={24}/>,         color: '#10b981', bg: '#d1fae5', emoji: '🔔' },
  completed: { label: 'Selesai',             desc: 'Selamat menikmati hidanganmu! 😋',              icon: <CheckCircle2 size={24}/>, color: '#059669', bg: '#ecfdf5', emoji: '🎉' },
  cancelled: { label: 'Dibatalkan',          desc: 'Yah, pesanan dibatalkan. Hubungi kasir.',       icon: <XCircle size={24}/>,      color: '#ef4444', bg: '#fee2e2', emoji: '❌' },
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

const getItemColorByName = (name: string) => {
  const n = name.toLowerCase()
  if (n.includes('minum') || n.includes('kopi') || n.includes('es') || n.includes('jus') || n.includes('drink') || n.includes('teh') || n.includes('tea')) return '#3B82F6' // Sky Blue
  if (n.includes('snack') || n.includes('cemilan') || n.includes('goreng') || n.includes('side') || n.includes('krupuk') || n.includes('kerupuk')) return '#8B5CF6' // Purple
  if (n.includes('makan') || n.includes('utama') || n.includes('nasi') || n.includes('mie') || n.includes('food') || n.includes('ayam') || n.includes('sate') || n.includes('bakso')) return '#EF4444' // Red / Crimson
  if (n.includes('dessert') || n.includes('manis') || n.includes('kue') || n.includes('roti') || n.includes('pisang')) return '#EC4899' // Pink / Rose
  if (n.includes('sayur') || n.includes('salad') || n.includes('sehat')) return '#10B981' // Emerald Green
  return '#F59E0B' // Amber
}


export default function OrderStatusPage() {
  const { merchantSlug, tableToken, orderId } = useParams<{ merchantSlug: string; tableToken: string; orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const fetchOrder = () => {
    if (!orderId) return
    api.get(`/public/orders/${orderId}/status`)
      .then(r => {
        const ord = r.data.order
        setOrder(ord)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrder()
    const interval = setInterval(fetchOrder, 5000)
    return () => clearInterval(interval)
  }, [orderId])

  const handleManualRefresh = () => {
    setRefreshing(true)
    setTimeout(() => { fetchOrder(); setRefreshing(false) }, 800)
  }

  const handleRating = (star: number) => {
    setRating(star)
    setRatingSubmitted(true)
    toast.success(star >= 4 ? 'Makasih banyak! ❤️' : 'Terima kasih feedbackmu!', { duration: 2000 })
    // POST rating to backend (non-blocking)
    api.post(`/public/orders/${orderId}/rating`, { rating: star }).catch(() => {})
  }

  const handleShare = async () => {
    const text = `Lagi makan di ${order?.merchant?.name}! Pesanan #${order?.order_number.slice(-6)} sedang ${STATUS_INFO[order?.status || 'created']?.emoji} ${STATUS_INFO[order?.status || 'created']?.label}`
    if (navigator.share) {
      navigator.share({ title: 'Status Pesananku', text }).catch(() => {})
    } else {
      navigator.clipboard.writeText(text)
      toast.success('Teks disalin!')
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center fade-in">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-bold animate-pulse">Memuat pesanan...</p>
      </div>
    </div>
  )

  if (!order) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-5 text-center fade-in">
      <div className="w-32 h-32 bg-slate-200 rounded-full flex items-center justify-center text-5xl mb-6">😕</div>
      <h2 className="text-2xl font-black text-slate-800 mb-2">Pesanan Hilang</h2>
      <p className="text-slate-500 font-medium mb-8">Maaf, kami tidak dapat menemukan pesanan ini.</p>
      <button onClick={() => navigate(-1)} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold shadow-xl">Kembali</button>
    </div>
  )

  const info = STATUS_INFO[order.status] ?? STATUS_INFO.created
  const currentStep = STATUS_FLOW.indexOf(order.status)
  const isDone = order.status === 'completed'
  const isCancelled = order.status === 'cancelled'
  const primaryColor = order.merchant?.brand_color || '#00AA5B'
  const menuUrl = `/${merchantSlug}/${tableToken}/menu`

  return (
    <div className="min-h-screen bg-slate-100 pb-10 font-sans fade-in" style={{ '--brand': primaryColor } as any}>

      {/* ── HEADER ── */}
      <div className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(menuUrl)} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronLeft size={24} className="text-slate-800" />
          </button>
          <div className="flex-1">
            <h1 className="font-black text-slate-800 text-lg leading-tight">Status Pesanan</h1>
            <p className="text-xs font-semibold text-slate-500">{order.merchant?.name}</p>
          </div>
          <button onClick={handleManualRefresh} className={`p-2 rounded-full hover:bg-slate-100 transition-colors ${refreshing ? 'animate-spin' : ''}`}>
            <RefreshCw size={16} className="text-slate-500" />
          </button>
          <button onClick={handleShare} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
            <Share2 size={16} className="text-slate-500" />
          </button>
          <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-700 flex items-center gap-1">
            <Receipt size={12}/> #{order.order_number.slice(-5)}
          </div>
        </div>
      </div>

      <div className="px-4 py-5 space-y-4">

        {/* ── HERO STATUS ── */}
        <div className="bg-white rounded-3xl p-6 shadow-sm relative overflow-hidden stagger-item text-center">
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-violet-600 via-rose-500 to-amber-500" />
          <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg pop-in relative"
            style={{ background: info.color, color: 'white' }}>
            {info.icon}
            {!isDone && !isCancelled && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-white rounded-full flex items-center justify-center p-1 shadow">
                <div className="w-full h-full bg-blue-500 rounded-full animate-ping" />
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">{info.label}</h2>
          <p className="text-slate-500 font-medium text-sm mt-2 max-w-[250px] mx-auto">{info.desc}</p>
          {!isDone && !isCancelled && (
            <div className="inline-flex items-center gap-2 mt-4 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Update</span>
            </div>
          )}
        </div>

        {/* ── PROGRESS TRACKER ── */}
        {!isCancelled && (
          <div className="bg-white rounded-3xl shadow-sm p-6 stagger-item" style={{ animationDelay: '0.1s' }}>
            <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
              <Clock size={16} className="text-slate-400" /> Lacak Pesanan
            </h3>
            <div className="space-y-0 relative">
              <div className="absolute left-[15px] top-[20px] bottom-[20px] w-0.5 bg-slate-100" />
              {STATUS_FLOW.map((s, idx) => {
                const done = currentStep >= idx || isDone
                const active = currentStep === idx && !isDone
                const step = STATUS_INFO[s]
                return (
                  <div key={s} className="relative flex items-start gap-4 pb-6 last:pb-0">
                    <div className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 shadow-sm"
                      style={{ background: done ? primaryColor : (active ? '#FFF' : '#F1F5F9'), border: active ? `2px solid ${primaryColor}` : 'none' }}>
                      {done ? <CheckCircle2 size={16} className="text-white pop-in" />
                        : active ? <div className="w-3 h-3 rounded-full pop-in" style={{ background: primaryColor }} />
                        : <span className="text-xs font-bold text-slate-400">{idx + 1}</span>}
                    </div>
                    <div className="pt-1.5">
                      <p className={`text-sm font-bold transition-colors ${done || active ? 'text-slate-800' : 'text-slate-400'}`}>{step.label}</p>
                      {active && <p className="text-xs text-slate-500 mt-1 slide-up font-medium leading-relaxed max-w-[200px]">{step.desc}</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── DIGITAL RECEIPT ── */}
        <div className="relative mt-8 mb-6 stagger-item" style={{ animationDelay: '0.2s' }}>
          <div className="h-[6px] w-full absolute -top-[6px] left-0" style={{ backgroundImage: 'radial-gradient(circle at 50% 0, transparent 4px, white 5px)', backgroundSize: '12px 100%', backgroundRepeat: 'repeat-x' }} />
          <div className="bg-white px-6 pt-5 pb-6 shadow-sm border-x border-white relative z-10">
            <div className="flex justify-between items-center mb-6 border-b border-dashed border-slate-200 pb-4">
              <h3 className="font-black text-slate-800 flex items-center gap-2"><Receipt size={18} className="text-slate-400"/> Struk Digital</h3>
              <div className="flex items-center gap-2">
                {order.order_type && (
                  <span className="text-[10px] font-bold px-2 py-1 bg-slate-50 rounded-lg border border-slate-100 text-slate-500">
                    {order.order_type === 'dine_in' ? '🍽️ Dine In' : '🥡 Takeaway'}
                  </span>
                )}
                <span className="text-[11px] font-bold px-2 py-1 bg-slate-50 rounded-lg shadow-sm border border-slate-100 text-slate-600">
                  {order.items?.length || 0} items
                </span>
              </div>
            </div>
            <div className="space-y-4">
              {order.items?.map((item, i) => {
                const itemColor = getItemColorByName(item.item_name_snapshot)
                return (
                  <div key={i} className="flex gap-3">
                    <div className="w-7 h-7 border rounded-lg flex items-center justify-center shrink-0" 
                      style={{ borderColor: `${itemColor}30`, background: `${itemColor}10` }}>
                      <span className="text-[11px] font-black" style={{ color: itemColor }}>{item.quantity}x</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-sm leading-tight pr-4">{item.item_name_snapshot}</p>
                      {item.notes && <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 inline-block px-2 py-0.5 rounded-md">"{item.notes}"</p>}
                      <p className="text-[13px] font-black mt-1" style={{ color: itemColor }}>{formatRp(item.subtotal)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="border-t-[3px] border-dashed border-slate-200 mt-6 pt-5 flex justify-between items-end">
              <div>
                <span className="font-bold text-slate-500 block text-[10px] uppercase tracking-widest mb-1.5">Total Tagihan</span>
                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  order.payment?.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                }`}>
                  {order.payment?.status === 'paid' ? '✅ Lunas' : '⏳ Belum Bayar'}
                </span>
              </div>
              <span className="font-black text-2xl tracking-tighter leading-none text-slate-800">{formatRp(order.grand_total)}</span>
            </div>
          </div>
          <div className="h-[6px] w-full absolute -bottom-[6px] left-0" style={{ backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 4px, white 5px)', backgroundSize: '12px 100%', backgroundRepeat: 'repeat-x' }} />
        </div>

        {/* ── TRANSFER INFO ── */}
        {order.payment?.method === 'transfer' && order.merchant?.is_transfer_enabled && !isDone && (
          <div className="bg-slate-900 rounded-3xl p-6 shadow-xl relative overflow-hidden stagger-item" style={{ animationDelay: '0.3s' }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
            <div className="flex items-center justify-between mb-5 relative z-10">
              <h3 className="text-white font-black text-lg tracking-tight">Info Transfer</h3>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 bg-indigo-900/50 px-2 py-1 rounded-lg border border-indigo-700/50">Transfer Bank</span>
            </div>
            <div className="space-y-3 relative z-10">
              <div className="bg-white/15 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Bank Tujuan</p>
                <p className="text-white font-black text-base">{order.merchant.bank_name}</p>
              </div>
              <div className="bg-white/15 rounded-2xl p-4 border border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Nomor Rekening</p>
                  <p className="text-2xl font-black tracking-wider text-indigo-300 font-mono">{order.merchant.bank_account_no}</p>
                </div>
                <button onClick={() => { navigator.clipboard.writeText(order.merchant?.bank_account_no || ''); toast.success('Disalin!') }}
                  className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition active:scale-90">
                  <Copy size={16} className="text-white" />
                </button>
              </div>
              <div className="bg-white/15 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Jumlah</p>
                <p className="text-2xl font-black text-white">{formatRp(order.grand_total)}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── RATING CARD (setelah selesai) ── */}
        {isDone && (
          <div className="bg-white rounded-3xl p-6 shadow-sm stagger-item" style={{ animationDelay: '0.3s' }}>
            <div className="text-center mb-4">
              <p className="font-black text-slate-900 text-[15px]">Gimana pengalamanmu? 😊</p>
              <p className="text-slate-400 text-[12px] mt-1">Bantu kami terus berkembang</p>
            </div>
            {ratingSubmitted ? (
              <div className="text-center py-3">
                <div className="text-4xl mb-2">{rating >= 4 ? '🥰' : rating >= 3 ? '😊' : '😕'}</div>
                <p className="font-bold text-slate-700 text-[13px]">
                  {rating >= 4 ? 'Makasih! Senang bisa melayanimu ❤️' : rating >= 3 ? 'Terima kasih feedbacknya!' : 'Maaf ya, kami akan terus improve!'}
                </p>
              </div>
            ) : (
              <div className="flex justify-center gap-3">
                {[1, 2, 3, 4, 5].map(star => (
                  <button key={star}
                    onClick={() => handleRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform active:scale-75 hover:scale-125">
                    <Star size={36} className="transition-colors"
                      fill={(hoverRating || rating) >= star ? '#FBBF24' : 'transparent'}
                      stroke={(hoverRating || rating) >= star ? '#FBBF24' : '#CBD5E1'} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── CTA SETELAH SELESAI / BATAL ── */}
        {(isDone || isCancelled) && (
          <div className="space-y-3 stagger-item" style={{ animationDelay: '0.4s' }}>
            <button onClick={() => navigate(menuUrl)}
              className="w-full py-4 rounded-2xl text-white font-black text-[14px] flex items-center justify-center gap-2 transition active:scale-[0.98] shadow-lg"
              style={{ background: 'linear-gradient(135deg, #6366F1, #EC4899)' }}>
              <Plus size={18} strokeWidth={2.5} /> Pesan Lagi
            </button>
            <button onClick={() => navigate(menuUrl)}
              className="w-full py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-[13px] flex items-center justify-center gap-2 transition active:scale-[0.98]">
              <ChefHat size={16} /> Lihat Menu
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
