import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import {
  ShoppingCart, Trash2, CreditCard, Banknote, Building2,
  CheckCircle2, Printer, X, LockKeyhole, Loader2,
  Search, Plus, Minus
} from 'lucide-react'

interface CartItem { id: string; name: string; price: number; quantity: number; notes: string }

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }
function formatK(n: number) { return n >= 1000000 ? `${(n / 1000000).toFixed(1)}jt` : n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}` }

const QUICK_AMOUNTS = [50000, 100000, 50000, 20000]

export default function PosPage() {
  const qc = useQueryClient()
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [paymentModal, setPaymentModal] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'bank_transfer'>('cash')
  const [cashReceived, setCashReceived] = useState('')
  const [orderNotes, setOrderNotes] = useState('')
  const [createdOrder, setCreatedOrder] = useState<any>(null)
  const [qrisModal, setQrisModal] = useState(false)
  const [successModal, setSuccessModal] = useState(false)
  const [openingAmount, setOpeningAmount] = useState('')

  const { data: menuData } = useQuery({ queryKey: ['menu'], queryFn: () => api.get('/menu').then(r => r.data) })
  const { data: catData } = useQuery({ queryKey: ['categories'], queryFn: () => api.get('/categories').then(r => r.data) })
  const { data: merchantData } = useQuery({ queryKey: ['merchant-settings'], queryFn: () => api.get('/merchant/settings').then(r => r.data) })
  const { data: shiftData, isLoading: shiftLoading } = useQuery({
    queryKey: ['current-shift'],
    queryFn: () => api.get('/cash-register/current').then(r => r.data)
  })

  const openShiftMutation = useMutation({
    mutationFn: () => api.post('/cash-register/open', { opening_amount: parseFloat(openingAmount), notes: 'Buka kasir' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['current-shift'] }); toast.success('Kasir dibuka!') },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Gagal membuka shift'),
  })

  const allItems = menuData?.items ?? []
  const categories = catData?.categories ?? []
  const merchant = merchantData?.merchant || {}

  const items = allItems.filter((i: any) => {
    const matchCat = !selectedCategory || i.category_id === selectedCategory
    const matchSearch = !search || i.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const addToCart = (item: any) => {
    if (!item.is_available) return
    setCart(c => {
      const ex = c.find(ci => ci.id === item.id)
      if (ex) return c.map(ci => ci.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci)
      return [...c, { id: item.id, name: item.name, price: item.price, quantity: 1, notes: '' }]
    })
  }

  const adjustQty = (id: string, delta: number) =>
    setCart(c => c.map(ci => ci.id === id ? { ...ci, quantity: ci.quantity + delta } : ci).filter(ci => ci.quantity > 0))

  const removeItem = (id: string) => setCart(c => c.filter(ci => ci.id !== id))

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const taxRate = merchant.is_tax_enabled ? (merchant.tax_rate / 100) : 0
  const serviceRate = merchant.is_service_charge_enabled ? (merchant.service_charge_rate / 100) : 0
  const serviceCharge = Math.round(subtotal * serviceRate)
  const tax = Math.round((subtotal + serviceCharge) * taxRate)
  const grandTotal = subtotal + serviceCharge + tax
  const change = cashReceived ? Math.floor((parseFloat(cashReceived) || 0) - grandTotal) : 0
  const totalQty = cart.reduce((s, i) => s + i.quantity, 0)

  const createOrderMutation = useMutation({
    mutationFn: () => api.post('/orders', {
      order_type: 'dine_in',
      notes: orderNotes,
      items: cart.map(i => ({ menu_item_id: i.id, quantity: i.quantity, notes: i.notes })),
    }),
    onSuccess: ({ data }) => {
      const order = data.order
      setCreatedOrder(order)
      if (paymentMethod === 'cash') {
        api.post(`/orders/${order.id}/payment/cash`, { cash_received: parseFloat(cashReceived) })
          .then(() => { setSuccessModal(true); setPaymentModal(false) })
          .catch(() => toast.error('Gagal proses pembayaran tunai.'))
      } else if (paymentMethod === 'qris') {
        api.post(`/orders/${order.id}/payment/qris`).then(r => {
          setCreatedOrder({ ...order, qr_url: r.data.qr_url })
          setQrisModal(true); setPaymentModal(false)
        }).catch(() => toast.error('Gagal generate QRIS.'))
      } else {
        setSuccessModal(true); setPaymentModal(false)
      }
    },
    onError: () => toast.error('Gagal membuat pesanan.'),
  })

  const resetAll = () => { setCart([]); setPaymentModal(false); setQrisModal(false); setSuccessModal(false); setCreatedOrder(null); setCashReceived(''); setOrderNotes('') }

  const printReceipt = (order: any) => {
    const win = window.open('', '_blank')
    if (!win) return
    const date = new Date().toLocaleString('id-ID')
    win.document.write(`
      <html><head><title>Struk #${order.id.slice(0, 8)}</title>
      <style>
        body{font-family:'Courier New',monospace;width:300px;margin:0 auto;padding:20px;font-size:13px}
        .c{text-align:center}.d{border-bottom:1px dashed #000;margin:10px 0}
        .r{display:flex;justify-content:space-between}.b{font-weight:bold}
      </style></head><body>
      <div class="c"><h2 style="margin:0;text-transform:uppercase">${merchant.name || 'SMART POS'}</h2>
      <p style="margin:4px 0;font-size:11px">${date}</p>
      <p style="margin:0;font-size:11px">Order: #${order.order_number || order.id.slice(0, 8)}</p>
      ${order.table ? `<p style="margin:2px 0;font-size:11px;font-weight:bold">MEJA: ${order.table.table_number}</p>` : ''}
      ${order.customer?.name ? `<p style="margin:2px 0;font-size:11px;font-weight:bold">NAMA: ${order.customer.name}</p>` : ''}
      </div>
      <div class="d"></div>
      ${cart.map(i => `<div class="r"><span>${i.quantity}x ${i.name}</span><span>${(i.price * i.quantity).toLocaleString('id-ID')}</span></div>`).join('')}
      <div class="d"></div>
      <div class="r"><span>Subtotal</span><span>${subtotal.toLocaleString('id-ID')}</span></div>
      ${serviceCharge > 0 ? `<div class="r"><span>Service (${merchant.service_charge_rate}%)</span><span>${serviceCharge.toLocaleString('id-ID')}</span></div>` : ''}
      ${tax > 0 ? `<div class="r"><span>Pajak (${merchant.tax_rate}%)</span><span>${tax.toLocaleString('id-ID')}</span></div>` : ''}
      <div class="d"></div>
      <div class="r b"><span>TOTAL</span><span>${grandTotal.toLocaleString('id-ID')}</span></div>
      <div class="r"><span>Metode</span><span style="text-transform:uppercase">${paymentMethod}</span></div>
      ${paymentMethod === 'cash' ? `<div class="r"><span>Bayar</span><span>${parseFloat(cashReceived).toLocaleString('id-ID')}</span></div><div class="r"><span>Kembali</span><span>${change.toLocaleString('id-ID')}</span></div>` : ''}
      <div class="d"></div>
      <p class="c" style="margin-top:16px">Terima Kasih!<br>Selamat Menikmati 🙏</p>
      <script>window.onload=()=>{window.print();window.close()}</script>
      </body></html>`)
    win.document.close()
  }

  /* ── LOADING ── */
  if (shiftLoading) return (
    <div className="h-screen flex items-center justify-center bg-slate-900">
      <Loader2 className="animate-spin text-indigo-400" size={36} />
    </div>
  )

  /* ── BUKA KASIR ── */
  if (!shiftData?.register) return (
    <div className="h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <LockKeyhole size={28} className="text-indigo-600" />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-1">Kasir Terkunci</h2>
        <p className="text-slate-400 text-[13px] mb-6">Masukkan modal awal untuk mulai bertugas</p>
        <div className="text-left mb-5">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 block">Modal Awal (Rp)</label>
          <input type="number" value={openingAmount} onChange={e => setOpeningAmount(e.target.value)}
            placeholder="Contoh: 150000"
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition text-lg font-bold" />
        </div>
        <button onClick={() => openShiftMutation.mutate()} disabled={openShiftMutation.isPending || !openingAmount}
          className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-lg disabled:opacity-50 flex justify-center items-center gap-2">
          {openShiftMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
          Buka Kasir
        </button>
      </div>
    </div>
  )

  /* ══ MAIN POS ══════════════════════════════════════════════════════════════ */
  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">

      {/* ────────────────── LEFT: MENU PANEL ────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar: search + category tabs */}
        <div className="bg-white border-b border-slate-200 shrink-0">
          {/* Search */}
          <div className="px-4 pt-3 pb-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari menu..."
                className="w-full pl-9 pr-3 py-2.5 text-[13px] font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:bg-white transition placeholder-slate-400" />
              {search && <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X size={12} /></button>}
            </div>
          </div>
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 px-4 pb-3 overflow-x-auto scrollbar-hide">
            <button onClick={() => setSelectedCategory(null)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition border ${!selectedCategory ? 'bg-indigo-600 text-white border-transparent' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'}`}>
              Semua
              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${!selectedCategory ? 'bg-white/20' : 'bg-slate-100'}`}>{allItems.length}</span>
            </button>
            {categories.map((c: any) => {
              const count = allItems.filter((i: any) => i.category_id === c.id).length
              const active = selectedCategory === c.id
              return (
                <button key={c.id} onClick={() => setSelectedCategory(active ? null : c.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition border ${active ? 'text-white border-transparent' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'}`}
                  style={active ? { background: c.color || '#6366f1' } : {}}>
                  {c.icon || '🍽️'} {c.name}
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${active ? 'bg-white/20' : 'bg-slate-100'}`}>{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Menu Items — compact grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
              <span className="text-4xl">🔍</span>
              <p className="text-[13px] font-semibold">Tidak ada menu ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
              {items.map((item: any) => {
                const inCart = cart.find(ci => ci.id === item.id)
                return (
                  <button key={item.id} onClick={() => addToCart(item)} disabled={!item.is_available}
                    className={`relative bg-white rounded-xl border text-left transition group active:scale-95 overflow-hidden
                      ${!item.is_available ? 'opacity-50 cursor-not-allowed border-slate-100' : 'border-slate-200/60 hover:border-indigo-300 hover:shadow-md cursor-pointer'}
                      ${inCart ? 'border-indigo-400 ring-2 ring-indigo-100' : ''}`}>
                    {/* Image / Placeholder */}
                    <div className="relative h-24 bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden">
                      {item.photo_url
                        ? <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                        : <span className="text-3xl opacity-40">🍽️</span>}
                      {!item.is_available && <div className="absolute inset-0 bg-black/30 flex items-center justify-center"><span className="text-white text-[9px] font-black bg-black/50 px-2 py-0.5 rounded">HABIS</span></div>}
                      {/* Cart count badge */}
                      {inCart && (
                        <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shadow">
                          {inCart.quantity}
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-2 mb-1">{item.name}</p>
                      <p className="text-[12px] font-black text-indigo-600">{formatRp(item.price)}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ────────────────── RIGHT: CART & ORDER ────────────────── */}
      <div className="w-[300px] bg-white border-l border-slate-200 flex flex-col shrink-0">

        {/* Cart Header */}
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart size={16} className="text-indigo-500" />
            <span className="text-[13px] font-black text-slate-900">Pesanan</span>
            {totalQty > 0 && (
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center">{totalQty}</span>
            )}
          </div>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} className="flex items-center gap-1 text-[10px] font-bold text-rose-500 hover:text-rose-700 transition">
              <Trash2 size={11} /> Hapus
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-3 px-6">
              <ShoppingCart size={36} className="opacity-50" />
              <p className="text-[12px] font-semibold text-center">Tap menu di kiri untuk tambah ke pesanan</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-2 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold text-slate-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-indigo-500 font-semibold">{formatRp(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => adjustQty(item.id, -1)}
                      className="w-6 h-6 rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-600 text-slate-500 flex items-center justify-center transition">
                      <Minus size={10} />
                    </button>
                    <span className="text-[12px] font-bold w-5 text-center">{item.quantity}</span>
                    <button onClick={() => addToCart(item)}
                      className="w-6 h-6 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-600 flex items-center justify-center transition">
                      <Plus size={10} />
                    </button>
                  </div>
                  <div className="text-right shrink-0 min-w-[52px]">
                    <p className="text-[11px] font-black text-slate-700">{formatRp(item.price * item.quantity)}</p>
                    <button onClick={() => removeItem(item.id)} className="text-slate-300 hover:text-rose-500 transition mt-0.5">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Notes */}
        {cart.length > 0 && (
          <div className="px-4 pb-2 pt-1 shrink-0">
            <input value={orderNotes} onChange={e => setOrderNotes(e.target.value)}
              placeholder="Catatan pesanan (opsional)..."
              className="w-full px-3 py-2 text-[11px] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/50 text-slate-600 placeholder-slate-300" />
          </div>
        )}

        {/* Totals & Pay Button */}
        <div className="border-t border-slate-100 px-4 py-3 space-y-2 shrink-0">
          {cart.length > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{totalQty} item</span>
                <span>{formatRp(subtotal)}</span>
              </div>
              {serviceCharge > 0 && (
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Service ({merchant.service_charge_rate}%)</span>
                  <span>{formatRp(serviceCharge)}</span>
                </div>
              )}
              {tax > 0 && (
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Pajak ({merchant.tax_rate}%)</span>
                  <span>{formatRp(tax)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
                <span className="text-[12px] font-black text-slate-700">Total</span>
                <span className="text-[18px] font-black text-indigo-600 tracking-tight">{formatRp(grandTotal)}</span>
              </div>
            </div>
          )}

          <button onClick={() => setPaymentModal(true)} disabled={cart.length === 0}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[13px] shadow-lg shadow-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2">
            <CreditCard size={15} />
            {cart.length === 0 ? 'Pilih Menu dulu' : `Bayar ${formatK(grandTotal)}`}
          </button>
        </div>
      </div>

      {/* ══ PAYMENT MODAL ══════════════════════════════════════════════════════ */}
      {paymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-[15px] font-black text-slate-900">Konfirmasi Pembayaran</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{totalQty} item · {formatRp(grandTotal)}</p>
              </div>
              <button onClick={() => setPaymentModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-500"><X size={16} /></button>
            </div>

            <div className="px-5 py-4 space-y-4">
              {/* Total display */}
              <div className="bg-indigo-50 rounded-xl p-4 text-center">
                <p className="text-[11px] text-indigo-400 font-semibold mb-1">Total yang harus dibayar</p>
                <p className="text-3xl font-black text-indigo-700 tracking-tight">{formatRp(grandTotal)}</p>
              </div>

              {/* Method selector */}
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Metode Pembayaran</p>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    ['cash', 'Tunai', Banknote],
                    ['qris', 'QRIS', CreditCard],
                    ['bank_transfer', 'Transfer', Building2],
                  ] as const).map(([m, label, Icon]) => (
                    <button key={m} onClick={() => setPaymentMethod(m)}
                      className={`py-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition ${paymentMethod === m ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                      <Icon size={18} className={paymentMethod === m ? 'text-indigo-600' : 'text-slate-400'} />
                      <span className={`text-[10px] font-black ${paymentMethod === m ? 'text-indigo-700' : 'text-slate-500'}`}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cash input */}
              {paymentMethod === 'cash' && (
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Uang Diterima (Rp)</p>
                  <input type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none text-xl font-black text-right transition" />
                  {/* Quick amount buttons */}
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {[grandTotal, ...QUICK_AMOUNTS].slice(0, 4).map(amt => (
                      <button key={amt} onClick={() => setCashReceived(String(Math.ceil(amt / 1000) * 1000))}
                        className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 text-[10px] font-bold transition">
                        {amt === grandTotal ? 'Pas' : formatK(Math.ceil(amt / 1000) * 1000)}
                      </button>
                    ))}
                  </div>
                  {cashReceived && (
                    <div className={`mt-2 px-3 py-2 rounded-xl flex justify-between items-center text-[12px] font-bold ${change >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
                      <span>{change >= 0 ? '✅ Kembalian' : '⚠️ Kurang'}</span>
                      <span>{formatRp(Math.abs(change))}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirm button */}
            <div className="px-5 pb-5">
              <button onClick={() => createOrderMutation.mutate()}
                disabled={createOrderMutation.isPending || (paymentMethod === 'cash' && (!cashReceived || change < 0))}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[13px] transition shadow-lg disabled:opacity-40 flex items-center justify-center gap-2">
                {createOrderMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                {createOrderMutation.isPending ? 'Memproses...' : 'Konfirmasi Pembayaran'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ QRIS MODAL ════════════════════════════════════════════════════════ */}
      {qrisModal && createdOrder?.qr_url && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xs shadow-2xl text-center overflow-hidden">
            <div className="bg-indigo-600 px-5 py-4">
              <p className="text-[11px] text-indigo-200 font-semibold">Total Pembayaran</p>
              <p className="text-2xl font-black text-white">{formatRp(grandTotal)}</p>
            </div>
            <div className="p-6">
              <p className="text-[12px] font-bold text-slate-500 mb-4">Scan QR dengan aplikasi e-wallet/m-banking</p>
              <div className="w-44 h-44 mx-auto rounded-2xl border-4 border-indigo-100 overflow-hidden flex items-center justify-center bg-slate-50">
                <img src={createdOrder.qr_url} alt="QRIS" className="w-full h-full object-contain" />
              </div>
              <p className="text-[10px] text-slate-300 mt-3 font-medium">QR berlaku 15 menit</p>
              <div className="flex gap-2 mt-5">
                <button onClick={() => printReceipt(createdOrder)} className="flex-1 py-2.5 rounded-xl border border-indigo-300 text-indigo-600 font-bold text-[12px] hover:bg-indigo-50 transition flex items-center justify-center gap-1.5">
                  <Printer size={14} /> Struk
                </button>
                <button onClick={resetAll} className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-[12px] hover:bg-indigo-700 transition">
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ SUCCESS MODAL ══════════════════════════════════════════════════════ */}
      {successModal && createdOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xs shadow-2xl text-center p-7">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-[18px] font-black text-slate-900 mb-1">Pembayaran Berhasil!</h3>
            <p className="text-[12px] text-slate-400 mb-1">Order #{createdOrder.id.slice(0, 8)}</p>
            {paymentMethod === 'cash' && change >= 0 && (
              <div className="bg-emerald-50 rounded-xl px-4 py-3 my-4">
                <p className="text-[11px] text-emerald-600 font-semibold">Kembalian</p>
                <p className="text-2xl font-black text-emerald-700">{formatRp(change)}</p>
              </div>
            )}
            <div className="space-y-2 mt-5">
              <button onClick={() => printReceipt(createdOrder)}
                className="w-full py-2.5 rounded-xl border-2 border-indigo-100 text-indigo-600 font-bold text-[12px] hover:bg-indigo-50 transition flex items-center justify-center gap-2">
                <Printer size={14} /> Cetak Struk
              </button>
              <button onClick={resetAll}
                className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-[12px] hover:bg-indigo-700 transition">
                Pesanan Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
