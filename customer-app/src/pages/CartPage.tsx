import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useCartStore } from '../store/cartStore'
import toast from 'react-hot-toast'
import { ArrowLeft, Minus, Plus, Trash2, MessageSquare, Ticket, Coins, ChevronRight, CheckCircle2, ShoppingBag, Receipt, X, QrCode, Banknote, Building2, CreditCard } from 'lucide-react'

type PaymentMethod = 'cashier' | 'qris' | 'transfer'

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

export default function CartPage() {
  const { merchantSlug, tableToken } = useParams<{ merchantSlug: string; tableToken: string }>()
  const navigate = useNavigate()
  const { 
    items, merchantName, brandColor, tableNumber, 
    updateQty, updateNotes, clearCart,
    taxRate, serviceRate, isTaxEnabled, isServiceEnabled
  } = useCartStore()

  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cashier')
  const [notesItem, setNotesItem] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [qrisModal, setQrisModal] = useState<{ qr_url: string; order_id: string; order_number: string } | null>(null)
  const [transferModal, setTransferModal] = useState<{ order_id: string; order_number: string } | null>(null)

  const [menuItems, setMenuItems] = useState<any[]>([])
  useEffect(() => {
    if (merchantSlug) {
      api.get(`/public/menu/${merchantSlug}`)
        .then(r => setMenuItems(r.data.items || []))
        .catch(() => {})
    }
  }, [merchantSlug])

  const getItemColor = (menuItemId: string) => {
    const item = menuItems.find(i => i.id === menuItemId)
    if (!item) return '#6366F1'
    const name = item.name.toLowerCase()
    if (name.includes('minum') || name.includes('kopi') || name.includes('es') || name.includes('jus') || name.includes('drink') || name.includes('teh') || name.includes('tea')) return '#3B82F6' // Sky Blue
    if (name.includes('snack') || name.includes('cemilan') || name.includes('goreng') || name.includes('side') || name.includes('krupuk') || name.includes('kerupuk')) return '#8B5CF6' // Purple
    if (name.includes('makan') || name.includes('utama') || name.includes('nasi') || name.includes('mie') || name.includes('food') || name.includes('ayam') || name.includes('sate') || name.includes('bakso')) return '#EF4444' // Red / Crimson
    if (name.includes('dessert') || name.includes('manis') || name.includes('kue') || name.includes('roti') || name.includes('pisang')) return '#EC4899' // Pink / Rose
    if (name.includes('sayur') || name.includes('salad') || name.includes('sehat')) return '#10B981' // Emerald Green
    return '#F59E0B' // Amber
  }

  const getMethodColor = (val: PaymentMethod) => {
    if (val === 'qris') return '#10B981'
    if (val === 'transfer') return '#F43F5E'
    return '#6366F1'
  }

  // Token login & Poin
  const customerToken = sessionStorage.getItem('customer_token')
  const [pointsBalance, setPointsBalance] = useState(0)

  useEffect(() => {
    if (customerToken && customerToken !== 'dev-skip-token') {
      api.get('/public/customers/me/points', {
        headers: { 'X-Customer-Token': customerToken }
      })
        .then(r => setPointsBalance(r.data.points_balance || 0))
        .catch(() => setPointsBalance(0))
    }
  }, [customerToken])

  // Voucher & Poin usage
  const [voucherCode, setVoucherCode] = useState('')
  const [discountVoucher, setDiscountVoucher] = useState(0)
  const [pointsRedeemed, setPointsRedeemed] = useState('')
  const [checkingVoucher, setCheckingVoucher] = useState(false)
  const [voucherError, setVoucherError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const discountPoints = Number(pointsRedeemed) || 0
  const totalDiscount = Math.min(subtotal, discountVoucher + discountPoints)
  const afterDiscount = Math.max(0, subtotal - totalDiscount)

  const currentServiceRate = isServiceEnabled ? (serviceRate / 100) : 0
  const currentTaxRate = isTaxEnabled ? (taxRate / 100) : 0
  
  const serviceChargeAmount = afterDiscount * currentServiceRate
  const taxAmount = (afterDiscount + serviceChargeAmount) * currentTaxRate
  const grandTotal = afterDiscount + serviceChargeAmount + taxAmount

  const handleCheckVoucher = async () => {
    if(!voucherCode) return
    setCheckingVoucher(true)
    setVoucherError('')
    try {
      const { data } = await api.post('/public/promotions/validate', {
        merchant_slug: merchantSlug, code: voucherCode, subtotal
      })
      setDiscountVoucher(data.discount_amount)
      toast.success('Voucher berhasil dipasang! 🎉')
    } catch (err: any) {
      setDiscountVoucher(0)
      setVoucherError(err.response?.data?.message ?? 'Kupon tidak valid.')
    } finally {
      setCheckingVoucher(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error('Keranjang masih kosong.'); return }

    // Enforce login before ordering (for promos and customer tracking)
    if (!customerToken || customerToken === 'dev-skip-token') {
      toast('Silakan masukkan nomor HP terlebih dahulu untuk kemudahan pesanan & promo! 📱', { icon: '🔑', duration: 2500 })
      sessionStorage.setItem('otp_return_to', `/${merchantSlug}/${tableToken}/cart`)
      setTimeout(() => {
        navigate(`/${merchantSlug}/${tableToken}/otp`)
      }, 1000)
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/public/orders', {
        merchant_slug: merchantSlug,
        table_token: tableToken,
        order_type: orderType,
        payment_method: paymentMethod,
        voucher_code: discountVoucher > 0 ? voucherCode : undefined,
        points_redeemed: discountPoints > 0 ? discountPoints : undefined,
        items: items.map(i => ({
          menu_item_id: i.menu_item_id,
          quantity: i.quantity,
          notes: i.notes || undefined,
        })),
      })
      const orderId = data.order.id
      const orderNumber = data.order.order_number
      localStorage.setItem(`lastOrder_${merchantSlug}`, orderId)

      if (paymentMethod === 'qris') {
        // Try to generate QRIS from backend
        try {
          const qrisRes = await api.post(`/public/orders/${orderId}/payment/qris`)
          setQrisModal({ qr_url: qrisRes.data.qr_url, order_id: orderId, order_number: orderNumber })
        } catch {
          // If QRIS generation fails, fall back to status page
          toast.success('Pesanan diterima! Scan QRIS di kasir ya. 🚀')
          clearCart()
          navigate(`/${merchantSlug}/${tableToken}/order/${orderId}/status`, { replace: true })
          return
        }
      } else if (paymentMethod === 'transfer') {
        setTransferModal({ order_id: orderId, order_number: orderNumber })
        toast.success('Pesanan diterima! Selesaikan transfer ya. 📱')
      } else {
        clearCart()
        toast.success('Pesanan diterima! Bayar di kasir ya. 🚀')
        navigate(`/${merchantSlug}/${tableToken}/order/${orderId}/status`, { replace: true })
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Gagal membuat pesanan. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const primaryColor = brandColor || '#00AA5B' // Gojek green base

  if (items.length === 0 && !qrisModal && !transferModal) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-5 text-center fade-in">
        <div className="w-40 h-40 mb-6 relative">
          <div className="absolute inset-0 bg-slate-200 rounded-full animate-pulse opacity-50" />
          <div className="absolute inset-0 flex items-center justify-center text-6xl">🛒</div>
        </div>
        <h2 className="text-2xl font-black text-slate-800 mb-2">Keranjang Laper?</h2>
        <p className="text-slate-500 font-medium mb-8 max-w-[240px]">Yuk, pilih makanan dan minuman favoritmu sekarang!</p>
        <button onClick={() => navigate(-1)}
          className="w-full max-w-xs py-4 rounded-2xl text-white font-bold text-base transition-all active:scale-95 shadow-xl"
          style={{ background: primaryColor }}>
          Lihat Menu {merchantName}
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-40 font-sans fade-in" style={{ '--brand': primaryColor } as any}>
      
      {/* ── HEADER ── */}
      <div className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
            <ArrowLeft size={20} className="text-slate-800" />
          </button>
          <div className="flex-1">
            <h1 className="font-black text-slate-800 text-lg leading-tight">Konfirmasi Pesanan</h1>
            <p className="text-xs font-semibold text-slate-500">{merchantName}</p>
          </div>
          <div className="px-3 py-1 rounded-full text-xs font-black text-white shadow-sm pop-in bg-[#1E293B]">
            Meja {tableNumber}
          </div>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">
        
        {/* ── ORDER TYPE ── */}
        <div className="bg-white rounded-3xl p-5 shadow-sm stagger-item">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag size={18} className="text-slate-800" />
            <h2 className="font-bold text-slate-800">Opsi Pesanan</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { val: 'dine_in', label: 'Makan di Sini', icon: '🍽️' },
              { val: 'takeaway', label: 'Bawa Pulang', icon: '🥡' },
            ].map(({ val, label, icon }) => (
              <button key={val} onClick={() => setOrderType(val as typeof orderType)}
                className={`relative overflow-hidden p-4 rounded-2xl border-2 text-left transition-all duration-200 card-press ${
                  orderType === val ? 'border-current shadow-md' : 'border-slate-100 bg-slate-50 hover:border-slate-300'
                }`}
                style={orderType === val ? { borderColor: primaryColor, background: `${primaryColor}10` } : {}}>
                {orderType === val && (
                  <div className="absolute top-2 right-2 pop-in" style={{ color: primaryColor }}>
                    <CheckCircle2 size={16} className="fill-current text-white" />
                  </div>
                )}
                <div className="text-2xl mb-2">{icon}</div>
                <p className={`font-bold text-sm ${orderType === val ? 'text-slate-900' : 'text-slate-600'}`}>{label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ── PAYMENT METHOD ── */}
        <div className="bg-white rounded-3xl p-5 shadow-sm stagger-item" style={{ animationDelay: '0.05s' }}>
          <div className="flex items-center gap-2 mb-4">
            <CreditCard size={18} className="text-slate-800" />
            <h2 className="font-bold text-slate-800">Cara Bayar</h2>
          </div>
          <div className="space-y-2">
            {([
              { val: 'cashier', label: 'Bayar di Kasir', sub: 'Tunai · EDC · Sesuaikan di kasir', icon: Banknote, badge: null },
              { val: 'qris', label: 'QRIS Sekarang', sub: 'Scan QR dari HP kamu (GoPay, OVO, dll)', icon: QrCode, badge: 'Instan' },
              { val: 'transfer', label: 'Transfer Bank', sub: 'Transfer ke rekening merchant', icon: Building2, badge: null },
            ] as const).map(({ val, label, sub, icon: Icon, badge }) => (
              <button key={val} onClick={() => setPaymentMethod(val)}
                className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                  paymentMethod === val ? 'shadow-md' : 'border-slate-100 bg-slate-50'
                }`}
                style={paymentMethod === val ? { borderColor: getMethodColor(val), background: `${getMethodColor(val)}08` } : {}}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: paymentMethod === val ? `${getMethodColor(val)}18` : '#f1f5f9' }}>
                  <Icon size={18} style={{ color: paymentMethod === val ? getMethodColor(val) : '#94a3b8' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`font-bold text-[13px] ${paymentMethod === val ? 'text-slate-900' : 'text-slate-600'}`}>{label}</p>
                    {badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white animate-pulse" style={{ background: getMethodColor(val) }}>{badge}</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  paymentMethod === val ? 'border-current' : 'border-slate-300'
                }`} style={paymentMethod === val ? { borderColor: getMethodColor(val) } : {}}>
                  {paymentMethod === val && <div className="w-2.5 h-2.5 rounded-full" style={{ background: getMethodColor(val) }} />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── ORDER ITEMS ── */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden stagger-item" style={{ animationDelay: '0.1s' }}>
          <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-800">Pesananmu ({items.length})</h2>
            <button onClick={() => navigate(-1)} className="text-xs font-bold" style={{ color: primaryColor }}>
              + Tambah lagi
            </button>
          </div>
          
          <div className="divide-y divide-slate-100">
            {items.map(item => {
              const itemColor = getItemColor(item.menu_item_id)
              const photoUrl = menuItems.find(i => i.id === item.menu_item_id)?.photo_url
              return (
                <div key={item.menu_item_id} className="p-4 relative transition-colors hover:bg-slate-50">
                  <div className="flex gap-3">
                    {/* Photo */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-sm">
                      <img 
                        src={photoUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80'} 
                        className="w-full h-full object-cover" 
                        alt={item.name} 
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-800 text-[13px] leading-tight pr-4">{item.name}</h3>
                      <p className="font-black text-[12.5px] mt-1" style={{ color: itemColor }}>{formatRp(item.price)}</p>
                      
                      {/* Notes Inline Display */}
                      {item.notes && notesItem !== item.menu_item_id && (
                        <div className="bg-slate-50 rounded-lg px-2 py-1 mt-1.5 border border-slate-100">
                          <p className="text-[11px] text-slate-500 font-medium italic">"{item.notes}"</p>
                        </div>
                      )}

                      {/* Notes Input/Toggle */}
                      {notesItem === item.menu_item_id ? (
                        <div className="mt-2 animate-fade-in">
                          <textarea
                            defaultValue={item.notes}
                            onBlur={e => { updateNotes(item.menu_item_id, e.target.value); setNotesItem(null) }}
                            autoFocus
                            placeholder="Cth: Nasi setengah, sambal dipisah..."
                            rows={1}
                            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:bg-white transition-all resize-none shadow-inner"
                            style={{ '--tw-ring-color': itemColor } as any}
                          />
                          <p className="text-[9px] text-slate-400 mt-1 flex justify-end">Ketuk di luar untuk simpan</p>
                        </div>
                      ) : (
                        <button onClick={() => setNotesItem(item.menu_item_id)}
                          className="flex items-center gap-1 mt-2 text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors">
                          <MessageSquare size={10} />
                          <span className="underline decoration-slate-300 underline-offset-2">
                            {item.notes ? 'Ubah catatan' : 'Tambah catatan'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* QTY Control (Right side pill) */}
                    <div className="flex items-center gap-1.5 bg-slate-50 border rounded-full p-1 self-center h-8 shrink-0" style={{ borderColor: `${itemColor}30` }}>
                      <button onClick={() => updateQty(item.menu_item_id, item.quantity - 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors">
                        {item.quantity === 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                      </button>
                      <span className="font-black text-[12px] text-slate-800 min-w-[16px] text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(item.menu_item_id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white transition-all active:scale-90"
                        style={{ background: itemColor }}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── PROMOS & POINTS ── */}
        <div className="bg-white rounded-3xl shadow-sm p-4 stagger-item" style={{ animationDelay: '0.2s' }}>
          
          {/* Voucher */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-full flex items-center justify-center bg-rose-100">
                <Ticket size={12} className="text-rose-600" />
              </div>
              <p className="font-bold text-slate-800 text-sm">Punya kode promo?</p>
            </div>
            
            <div className="flex gap-2 relative">
              <input type="text" value={voucherCode} 
                onChange={e => {setVoucherCode(e.target.value.toUpperCase()); setDiscountVoucher(0); setVoucherError('')}} 
                disabled={discountVoucher > 0} 
                placeholder="Masukkan kode di sini"
                className="flex-1 px-4 py-3 rounded-2xl text-sm font-bold border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-300 disabled:opacity-50 transition-colors" />
              
              {discountVoucher > 0 ? (
                <button onClick={() => {setVoucherCode(''); setDiscountVoucher(0)}} 
                  className="px-5 rounded-2xl bg-rose-50 text-rose-600 text-sm font-bold hover:bg-rose-100 transition-colors active:scale-95">
                  Batal
                </button>
              ) : (
                <button onClick={handleCheckVoucher} disabled={checkingVoucher || !voucherCode} 
                  className="px-6 rounded-2xl text-white text-sm font-bold disabled:opacity-50 transition-all active:scale-95 shadow-md shadow-slate-200"
                  style={{ background: voucherCode ? primaryColor : '#94A3B8' }}>
                  Pakai
                </button>
              )}
            </div>
            {voucherError && <p className="text-rose-500 text-xs mt-2 ml-1 font-medium bg-rose-50 inline-block px-2 py-1 rounded pb-0.5">{voucherError}</p>}
            {discountVoucher > 0 && <p className="text-emerald-600 text-xs mt-2 ml-1 font-bold flex items-center gap-1"><CheckCircle2 size={12} /> Asik, hemat {formatRp(discountVoucher)}!</p>}
          </div>

          {/* Points (If Authenticated) */}
          {customerToken && customerToken !== 'dev-skip-token' && (
            <div className="border-t border-slate-100 pt-4 mt-4">
               <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center bg-amber-100">
                      <Coins size={12} className="text-amber-600" />
                    </div>
                    <p className="font-bold text-slate-800 text-sm">Pakai Saldo Loyalti</p>
                  </div>
                  <div className="bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                    <p className="text-xs font-bold text-slate-700">{formatRp(pointsBalance)} pts</p>
                  </div>
               </div>

              <input type="number" value={pointsRedeemed} onChange={e => setPointsRedeemed(e.target.value)} 
                min={0} max={pointsBalance} disabled={pointsBalance <= 0} 
                placeholder="Mau pakai berapa poin?"
                className="w-full px-4 py-3 rounded-2xl text-sm font-bold border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-400 disabled:opacity-50 transition-colors" />
            </div>
          )}
        </div>

        {/* ── PAYMENT SUMMARY (RECEIPT STYLE) ── */}
        <div className="relative mt-10 mb-8 stagger-item" style={{ animationDelay: '0.3s' }}>
          {/* Subtle saw-tooth top */}
          <div className="h-[6px] w-full absolute -top-[6px] left-0 drop-shadow-sm" style={{ backgroundImage: 'radial-gradient(circle at 50% 0, transparent 4px, white 5px)', backgroundSize: '12px 100%', backgroundRepeat: 'repeat-x' }} />
          
          <div className="bg-white px-6 pt-4 pb-6 shadow-sm border-x border-white relative z-10">
            <p className="font-black text-slate-800 text-base mb-6 flex items-center gap-2">
               <Receipt size={18} className="text-slate-400" /> Ringkasan Pembayaran
            </p>
            
            <div className="space-y-4">
              <div className="flex justify-between text-sm items-center">
                <span className="text-slate-500 font-medium">Harga ({items.reduce((s, i) => s + i.quantity, 0)} menu)</span>
                <span className="text-slate-800 font-bold">{formatRp(subtotal)}</span>
              </div>

              {discountVoucher > 0 && (
                 <div className="flex justify-between text-sm items-center bg-emerald-50 px-3 py-1.5 -mx-3 rounded-xl border border-emerald-100">
                   <span className="text-emerald-700 font-semibold flex items-center gap-1.5"><Ticket size={14}/> Diskon Promo</span>
                   <span className="text-emerald-700 font-black">-{formatRp(discountVoucher)}</span>
                 </div>
              )}

              {discountPoints > 0 && (
                 <div className="flex justify-between text-sm items-center bg-amber-50 px-3 py-1.5 -mx-3 rounded-xl border border-amber-100">
                   <span className="text-amber-600 font-semibold flex items-center gap-1.5"><Coins size={14}/> Poin Terpakai</span>
                   <span className="text-amber-600 font-black">-{formatRp(discountPoints)}</span>
                 </div>
              )}

              {(serviceChargeAmount > 0 || taxAmount > 0) && (
                 <div className="my-2" />
              )}

              {serviceChargeAmount > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-slate-500 font-medium">Biaya Layanan ({serviceRate}%)</span>
                  <span className="text-slate-800 font-bold">{formatRp(serviceChargeAmount)}</span>
                </div>
              )}

              {taxAmount > 0 && (
                <div className="flex justify-between text-sm items-center">
                  <span className="text-slate-500 font-medium">Pajak PB1 ({taxRate}%)</span>
                  <span className="text-slate-800 font-bold">{formatRp(taxAmount)}</span>
                </div>
              )}
            </div>

            <div className="border-t-2 border-dashed border-slate-200 mt-6 pt-5 flex justify-between items-end">
               <span className="font-black text-slate-800">Total</span>
               <span className="font-black text-2xl tracking-tighter leading-none" style={{ color: primaryColor }}>{formatRp(grandTotal)}</span>
            </div>
          </div>
          
          {/* Subtle saw-tooth bottom */}
          <div className="h-[6px] w-full absolute -bottom-[6px] left-0 drop-shadow-sm" style={{ backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 4px, white 5px)', backgroundSize: '12px 100%', backgroundRepeat: 'repeat-x' }} />
        </div>

        {/* ── LOGIN BANNER (OPTIONAL, NOT FORCED) ── */}
        {!customerToken && (
          <div className="rounded-[1.5rem] overflow-hidden border border-amber-200 shadow-sm stagger-item" style={{ animationDelay: '0.4s' }}>
            <div className="bg-[#6366F1] px-5 py-3 flex items-center gap-2">
              <span className="text-lg">🎁</span>
              <p className="text-white font-black text-[13px]">Daftar & Dapatkan Poin Loyalti</p>
            </div>
            <div className="bg-amber-50 px-5 py-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { icon: '⭐', label: 'Kumpulkan poin setiap pesan' },
                  { icon: '🎟️', label: 'Akses promo eksklusif member' },
                  { icon: '📋', label: 'Lacak riwayat pesananmu' },
                ].map(b => (
                  <div key={b.label} className="bg-white rounded-xl p-2.5 border border-amber-100">
                    <div className="text-xl mb-1">{b.icon}</div>
                    <p className="text-[9px] font-bold text-slate-600 leading-snug">{b.label}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  sessionStorage.setItem('otp_return_to', `/${merchantSlug}/${tableToken}/cart`)
                  navigate(`/${merchantSlug}/${tableToken}/otp`)
                }}
                className="w-full py-3 rounded-2xl text-white font-black text-[13px] transition active:scale-[0.98]"
                style={{ background: '#F43F5E' }}>
                Masuk / Daftar Sekarang →
              </button>
              <p className="text-center text-[11px] text-slate-400 font-medium">
                Mau lanjut tanpa daftar? Oke juga kok 👇
              </p>
            </div>
          </div>
        )}

        {/* ── INFO BOX — dynamic per payment method ── */}
        <div className="flex items-start gap-3 rounded-[1.5rem] p-4 stagger-item border" style={{ animationDelay: '0.5s',
          background: paymentMethod === 'qris' ? '#ecfdf5' : paymentMethod === 'transfer' ? '#fffbeb' : '#eff6ff',
          borderColor: paymentMethod === 'qris' ? '#a7f3d0' : paymentMethod === 'transfer' ? '#fde68a' : '#bfdbfe'
        }}>
          <span className="text-2xl shrink-0 mt-0.5">{paymentMethod === 'qris' ? '📲' : paymentMethod === 'transfer' ? '🏧' : '💳'}</span>
          <div>
            {paymentMethod === 'cashier' && <p className="text-[13px] text-blue-900 font-medium leading-relaxed">Bayar di <b>Kasir</b> setelah pesanan diterima. Bisa tunai, kartu, atau metode lain yang tersedia.</p>}
            {paymentMethod === 'qris' && <p className="text-[13px] text-emerald-900 font-medium leading-relaxed">Setelah menekan <b>Pesan</b>, kamu akan mendapat QR code untuk dibayar langsung dari HP. Cepat, tanpa antri di kasir!</p>}
            {paymentMethod === 'transfer' && <p className="text-[13px] text-amber-900 font-medium leading-relaxed">Info rekening akan muncul setelah kamu menekan <b>Pesan</b>. Transfer dan simpan buktinya, lalu tunjukkan ke kasir.</p>}
          </div>
        </div>

      </div>

      {/* ── FLOATING CHECKOUT BAR ── */}
      <div className="fixed bottom-6 left-5 right-5 z-40 bg-transparent slide-up">
        <button onClick={handlePlaceOrder} disabled={loading}
          className="w-full h-16 rounded-full text-white flex items-center justify-between px-2 shadow-[0_15px_30px_rgba(0,0,0,0.15)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:scale-100 relative overflow-hidden group border border-white/20"
          style={{ background: paymentMethod === 'qris' 
            ? '#10B981' 
            : paymentMethod === 'transfer' 
              ? '#F43F5E' 
              : '#6366F1' }}>
          {loading && (
             <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
             </div>
          )}
          <div className="bg-white/15 rounded-full h-12 px-5 flex flex-col justify-center text-left relative z-0">
             <p className="font-black text-[17px] leading-none tracking-tight">{formatRp(grandTotal)}</p>
          </div>
          <div className="flex justify-end items-center gap-2 pr-4 relative z-0">
             <span className="font-black text-sm tracking-widest drop-shadow-sm">
               {paymentMethod === 'qris' ? 'PESAN & BAYAR' : paymentMethod === 'transfer' ? 'PESAN SEKARANG' : 'PESAN'}
             </span>
             <div className="bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-sm group-hover:translate-x-1 transition-transform"
               style={{ color: paymentMethod === 'qris' ? '#059669' : paymentMethod === 'transfer' ? '#E11D48' : '#4F46E5' }}>
                 <ChevronRight size={18} strokeWidth={3.5} />
             </div>
          </div>
        </button>
      </div>

      {/* ══ QRIS MODAL ══════════════════════════════════════════════ */}
      {qrisModal && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70">
          <div className="bg-white rounded-t-3xl w-full max-w-sm pb-10 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-500 px-5 py-5 text-center">
              <p className="text-[11px] text-emerald-100 font-bold uppercase tracking-widest mb-1">Pesanan #{qrisModal.order_number}</p>
              <p className="text-white font-black text-xl">Scan QRIS untuk Bayar</p>
              <p className="text-emerald-100 text-[12px] mt-1">{formatRp(grandTotal)}</p>
            </div>
            <div className="flex flex-col items-center px-6 pt-6">
              <div className="w-52 h-52 rounded-2xl border-4 border-emerald-100 bg-slate-50 flex items-center justify-center overflow-hidden mb-4">
                {qrisModal.qr_url
                  ? <img src={qrisModal.qr_url} alt="QRIS" className="w-full h-full object-contain" />
                  : <div className="text-center p-4">
                      <QrCode size={64} className="text-slate-300 mx-auto mb-2" />
                      <p className="text-[11px] text-slate-400">QR akan muncul setelah dikonfirmasi kasir</p>
                    </div>
                }
              </div>
              <p className="text-[11px] text-slate-400 text-center mb-5">Gunakan GoPay, OVO, Dana, ShopeePay, atau m-banking manapun</p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => {
                    clearCart()
                    navigate(`/${merchantSlug}/${tableToken}/order/${qrisModal.order_id}/status`, { replace: true })
                  }}
                  className="flex-1 py-3 rounded-2xl font-bold text-[13px] bg-emerald-600 text-white active:scale-[0.98] transition">
                  Lihat Status Pesanan
                </button>
                <button
                  onClick={() => {
                    clearCart()
                    setQrisModal(null)
                    navigate(`/${merchantSlug}/${tableToken}/menu`)
                  }}
                  className="w-12 h-12 rounded-2xl border-2 border-slate-200 flex items-center justify-center text-slate-500">
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ TRANSFER MODAL ══════════════════════════════════════════ */}
      {transferModal && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70">
          <div className="bg-white rounded-t-3xl w-full max-w-sm pb-10 overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 to-orange-400 px-5 py-5 text-center">
              <p className="text-[11px] text-amber-100 font-bold uppercase tracking-widest mb-1">Pesanan #{transferModal.order_number}</p>
              <p className="text-white font-black text-xl">Info Transfer Bank</p>
              <p className="text-amber-100 text-[12px] mt-1">{formatRp(grandTotal)}</p>
            </div>
            <div className="px-6 pt-6 space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
                <div>
                  <p className="text-[10px] font-black text-amber-500 uppercase tracking-wider">Nama Bank</p>
                  <p className="font-bold text-slate-800 mt-0.5">— Cek dengan Kasir —</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-amber-500 uppercase tracking-wider">Jumlah Transfer</p>
                  <p className="font-black text-2xl text-amber-700 tracking-tight mt-0.5">{formatRp(grandTotal)}</p>
                </div>
              </div>
              <p className="text-[12px] text-slate-400 text-center">Transfer sesuai nominal di atas, lalu tunjukkan buktinya ke kasir.</p>
              <button
                onClick={() => {
                  clearCart()
                  navigate(`/${merchantSlug}/${tableToken}/order/${transferModal.order_id}/status`, { replace: true })
                }}
                className="w-full py-3.5 rounded-2xl font-bold text-[13px] text-white transition active:scale-[0.98]"
                style={{ background: primaryColor }}>
                Lihat Status Pesanan →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
