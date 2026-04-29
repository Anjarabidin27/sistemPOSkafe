import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { CheckCircle, RefreshCw } from 'lucide-react'

const STATUS_LABELS: Record<string, string> = {
    created: 'Baru', confirmed: 'Dikonfirmasi', preparing: 'Diproses',
    ready: 'Siap', completed: 'Selesai', cancelled: 'Dibatal'
}
const STATUS_COLORS: Record<string, string> = {
    created: 'bg-slate-100 text-slate-600', confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-orange-100 text-orange-700', ready: 'bg-emerald-100 text-emerald-700',
    completed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-600',
}
const NEXT_STATUS: Record<string, string> = {
    created: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'completed',
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

export default function OrderQueuePage() {
    const qc = useQueryClient()
    const { data, isLoading } = useQuery({
        queryKey: ['orders-active'],
        queryFn: () => api.get('/orders?active_only=true').then(r => r.data),
        refetchInterval: 5000,
    })

    const updateStatus = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            api.patch(`/orders/${id}/status`, { status }),
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders-active'] }); toast.success('Status diperbarui.') },
        onError: () => toast.error('Gagal update status.'),
    })

    const orders = data?.data ?? []

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Antrean Pesanan</h1>
                    <p className="text-slate-500 text-sm">Auto-refresh setiap 5 detik</p>
                </div>
                <button onClick={() => qc.invalidateQueries({ queryKey: ['orders-active'] })}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm transition">
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <CheckCircle size={48} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Tidak ada pesanan aktif</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {orders.map((order: any) => (
                        <div key={order.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <p className="font-bold text-slate-800">{order.order_number}</p>
                                    <p className="text-sm text-slate-400">Meja {order.table?.table_number ?? 'Take Away'}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                                    {STATUS_LABELS[order.status]}
                                </span>
                            </div>
                            <div className="space-y-1 mb-4">
                                {order.items?.map((item: any) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-slate-600">{item.item_name_snapshot}</span>
                                        <span className="text-slate-400 font-medium">x{item.quantity}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                <span className="font-bold text-indigo-600">{formatRp(order.grand_total)}</span>
                                {NEXT_STATUS[order.status] && (
                                    <button onClick={() => updateStatus.mutate({ id: order.id, status: NEXT_STATUS[order.status] })}
                                        disabled={updateStatus.isPending}
                                        className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold transition">
                                        → {STATUS_LABELS[NEXT_STATUS[order.status]]}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
