import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { CheckCircle, RefreshCw, Bell, BellOff, Clock, ChefHat, Utensils, XCircle, Package } from 'lucide-react'

const STATUS_LABELS: Record<string, string> = {
    created: 'Pesanan Baru', confirmed: 'Dikonfirmasi', preparing: 'Diproses',
    ready: 'Siap Antar', completed: 'Selesai', cancelled: 'Dibatal'
}
const STATUS_COLORS: Record<string, string> = {
    created:   'bg-rose-100 text-rose-700 border-rose-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    preparing: 'bg-orange-100 text-orange-700 border-orange-200',
    ready:     'bg-emerald-100 text-emerald-700 border-emerald-200',
    completed: 'bg-slate-100 text-slate-500 border-slate-200',
    cancelled: 'bg-slate-100 text-slate-400 border-slate-200',
}
const STATUS_ICON: Record<string, React.ReactNode> = {
    created:   <Bell size={14} />,
    confirmed: <CheckCircle size={14} />,
    preparing: <ChefHat size={14} />,
    ready:     <Package size={14} />,
    completed: <CheckCircle size={14} />,
    cancelled: <XCircle size={14} />,
}
const NEXT_STATUS: Record<string, string> = {
    created: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'completed',
}
const NEXT_LABEL: Record<string, string> = {
    created: '✓ Konfirmasi', confirmed: '👨‍🍳 Proses', preparing: '🔔 Siap', ready: '✅ Selesai',
}
const NEXT_COLOR: Record<string, string> = {
    created: 'bg-blue-600 hover:bg-blue-700', confirmed: 'bg-orange-500 hover:bg-orange-600',
    preparing: 'bg-emerald-500 hover:bg-emerald-600', ready: 'bg-slate-800 hover:bg-slate-900',
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }
function timeAgo(dateStr: string) {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
    if (diff < 60) return `${diff}d lalu`
    if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`
    return `${Math.floor(diff / 3600)}j lalu`
}

// Kolom untuk tampilan kanban
const QUEUE_STATUSES = ['created', 'confirmed', 'preparing', 'ready']

export default function OrderQueuePage() {
    const qc = useQueryClient()
    const [soundEnabled, setSoundEnabled] = useState(true)
    const [view, setView] = useState<'kanban' | 'list'>('kanban')
    const prevCountRef = useRef(0)
    const audioCtxRef = useRef<AudioContext | null>(null)

    const { data, isLoading } = useQuery({
        queryKey: ['orders-active'],
        queryFn: () => api.get('/orders?active_only=true&per_page=100').then(r => r.data),
        refetchInterval: 5000,
    })

    const updateStatus = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            api.patch(`/orders/${id}/status`, { status }),
        onSuccess: (_, vars) => {
            qc.invalidateQueries({ queryKey: ['orders-active'] })
            toast.success(`Pesanan diperbarui → ${STATUS_LABELS[vars.status]}`)
        },
        onError: () => toast.error('Gagal update status.'),
    })

    const cancelOrder = useMutation({
        mutationFn: (id: string) => api.patch(`/orders/${id}/status`, { status: 'cancelled', cancellation_reason: 'Dibatalkan oleh kasir' }),
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders-active'] }); toast.success('Pesanan dibatalkan.') },
        onError: () => toast.error('Gagal membatalkan.'),
    })

    // Sound notification for new orders (Ding-Dong double-frequency store chime)
    const playBeep = () => {
        try {
            if (!audioCtxRef.current) audioCtxRef.current = new AudioContext()
            const ctx = audioCtxRef.current
            
            // Ding note (High bright bell sound)
            const osc1 = ctx.createOscillator()
            const harmonic1 = ctx.createOscillator()
            const gain1 = ctx.createGain()
            
            osc1.connect(gain1)
            harmonic1.connect(gain1)
            gain1.connect(ctx.destination)
            
            osc1.frequency.setValueAtTime(987.77, ctx.currentTime) // B5
            harmonic1.frequency.setValueAtTime(1975.54, ctx.currentTime) // Harmonic B6
            
            gain1.gain.setValueAtTime(0, ctx.currentTime)
            gain1.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.04) // Soft attack
            gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38) // Natural decay
            
            osc1.start(ctx.currentTime)
            harmonic1.start(ctx.currentTime)
            osc1.stop(ctx.currentTime + 0.45)
            harmonic1.stop(ctx.currentTime + 0.45)
            
            // Dong note (Warm, delayed)
            const osc2 = ctx.createOscillator()
            const harmonic2 = ctx.createOscillator()
            const gain2 = ctx.createGain()
            
            osc2.connect(gain2)
            harmonic2.connect(gain2)
            gain2.connect(ctx.destination)
            
            osc2.frequency.setValueAtTime(783.99, ctx.currentTime + 0.22) // G5
            harmonic2.frequency.setValueAtTime(1567.98, ctx.currentTime + 0.22) // Harmonic G6
            
            gain2.gain.setValueAtTime(0, ctx.currentTime + 0.22)
            gain2.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.26)
            gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.68)
            
            osc2.start(ctx.currentTime + 0.22)
            harmonic2.start(ctx.currentTime + 0.22)
            osc2.stop(ctx.currentTime + 0.75)
            harmonic2.stop(ctx.currentTime + 0.75)
        } catch (_) {}
    }

    useEffect(() => {
        const orders = data?.data ?? []
        const newCount = orders.filter((o: any) => o.status === 'created').length
        if (newCount > prevCountRef.current && prevCountRef.current !== -1 && soundEnabled) {
            playBeep()
            if (newCount > prevCountRef.current) toast('🔔 Pesanan baru masuk!', { icon: '🍽️', duration: 3000 })
        }
        prevCountRef.current = newCount
    }, [data])

    const orders: any[] = data?.data ?? []
    const activeOrders = orders.filter(o => !['completed', 'cancelled'].includes(o.status))

    const byStatus = (status: string) => activeOrders.filter(o => o.status === status)

    const OrderCard = ({ order }: { order: any }) => (
        <div className={`bg-white rounded-2xl border-2 shadow-sm p-4 flex flex-col gap-3 transition-all hover:shadow-md ${
            order.status === 'created' ? 'border-rose-300 new-order-glow bg-rose-50/10' : 'border-slate-100'
        }`}>
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <p className="font-black text-slate-800 text-[13px]">{order.order_number}</p>
                        {order.status === 'created' && (
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                        )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                        {order.table ? `Meja ${order.table.table_number}` : '🥡 Take Away'}
                        {' · '}{timeAgo(order.created_at)}
                    </p>
                </div>
                <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border ${STATUS_COLORS[order.status]}`}>
                    {STATUS_ICON[order.status]} {STATUS_LABELS[order.status]}
                </span>
            </div>

            {/* Items */}
            <div className="space-y-1 border-t border-slate-50 pt-2">
                {order.items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-[12px]">
                        <span className="text-slate-700 font-medium truncate max-w-[150px]">{item.item_name_snapshot}</span>
                        <span className="text-slate-400 font-bold shrink-0">×{item.quantity}</span>
                    </div>
                ))}
                {order.notes && (
                    <p className="text-[11px] text-slate-400 italic mt-1 bg-slate-50 px-2 py-1 rounded-lg">📝 {order.notes}</p>
                )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-black text-indigo-600 text-[13px]">{formatRp(order.grand_total)}</span>
                <div className="flex items-center gap-1.5">
                    {order.status !== 'completed' && order.status !== 'cancelled' && (
                        <button
                            onClick={() => { if (confirm('Batalkan pesanan ini?')) cancelOrder.mutate(order.id) }}
                            className="px-2 py-1 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 text-[10px] font-bold transition"
                        >
                            ✕ Batal
                        </button>
                    )}
                    {NEXT_STATUS[order.status] && (
                        <button
                            onClick={() => updateStatus.mutate({ id: order.id, status: NEXT_STATUS[order.status] })}
                            disabled={updateStatus.isPending}
                            className={`px-3 py-1.5 rounded-xl text-white text-[11px] font-black transition active:scale-95 ${NEXT_COLOR[order.status]}`}
                        >
                            {NEXT_LABEL[order.status]}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )

    return (
        <div className="p-6 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-5 shrink-0">
                <div>
                    <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                        <Utensils size={20} className="text-indigo-500" />
                        Antrean Pesanan
                        {activeOrders.length > 0 && (
                            <span className="ml-1 bg-indigo-100 text-indigo-700 text-[11px] font-black px-2 py-0.5 rounded-full">
                                {activeOrders.length} aktif
                            </span>
                        )}
                    </h1>
                    <p className="text-slate-400 text-[12px] mt-0.5 flex items-center gap-1.5">
                        <Clock size={11} /> Auto-refresh 5 detik
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {/* View toggle */}
                    <div className="flex rounded-xl border border-slate-200 overflow-hidden">
                        <button onClick={() => setView('kanban')} className={`px-3 py-1.5 text-[11px] font-bold transition ${view === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>Kanban</button>
                        <button onClick={() => setView('list')} className={`px-3 py-1.5 text-[11px] font-bold transition ${view === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>List</button>
                    </div>
                    {/* Sound toggle */}
                    <button
                        onClick={() => { setSoundEnabled(!soundEnabled); toast(soundEnabled ? 'Notifikasi suara dimatikan' : 'Notifikasi suara aktif', { icon: soundEnabled ? '🔕' : '🔔' }) }}
                        className={`p-2 rounded-xl border transition ${soundEnabled ? 'border-indigo-200 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400'}`}
                    >
                        {soundEnabled ? <Bell size={15} /> : <BellOff size={15} />}
                    </button>
                    {/* Refresh */}
                    <button onClick={() => qc.invalidateQueries({ queryKey: ['orders-active'] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold transition">
                        <RefreshCw size={13} /> Refresh
                    </button>
                </div>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex-1 flex justify-center items-center">
                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : activeOrders.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-slate-300">
                    <CheckCircle size={56} className="mb-4" />
                    <p className="font-black text-slate-500 text-lg">Semua beres!</p>
                    <p className="text-slate-400 text-sm mt-1">Tidak ada pesanan aktif saat ini.</p>
                </div>
            ) : view === 'kanban' ? (
                /* ── KANBAN VIEW ── */
                <div className="flex-1 overflow-x-auto">
                    <div className="flex gap-4 h-full min-w-max pb-2">
                        {QUEUE_STATUSES.map(status => {
                            const cols = byStatus(status)
                            return (
                                <div key={status} className="w-72 flex flex-col">
                                    <div className={`flex items-center justify-between px-3 py-2 rounded-t-xl border-b-2 mb-2 ${STATUS_COLORS[status]}`}>
                                        <span className="flex items-center gap-1.5 font-black text-[12px]">
                                            {STATUS_ICON[status]} {STATUS_LABELS[status]}
                                        </span>
                                        <span className="font-black text-[11px]">{cols.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-3">
                                        {cols.length === 0 ? (
                                            <div className="text-center py-8 text-slate-300 text-[12px] font-medium border-2 border-dashed border-slate-100 rounded-xl">
                                                Kosong
                                            </div>
                                        ) : cols.map(order => (
                                            <OrderCard key={order.id} order={order} />
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            ) : (
                /* ── LIST VIEW ── */
                <div className="flex-1 overflow-y-auto">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {activeOrders.map((order: any) => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
