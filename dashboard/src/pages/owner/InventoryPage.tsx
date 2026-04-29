import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { 
    Package, AlertTriangle, History, ArrowUpRight, 
    ArrowDownLeft, Settings2, Search, Filter 
} from 'lucide-react'

function formatQty(n: number) { return Number(n).toLocaleString('id-ID') }

export default function InventoryPage() {
    const qc = useQueryClient()
    const [search, setSearch] = useState('')
    const [selectedItem, setSelectedItem] = useState<any>(null)
    const [adjustModal, setAdjustModal] = useState(false)
    const [historyModal, setHistoryModal] = useState(false)

    // Form adjust stock
    const [adjustForm, setAdjustForm] = useState({ type: 'in', quantity: '', note: '' })

    const { data, isLoading } = useQuery({
        queryKey: ['inventory'],
        queryFn: () => api.get('/inventory').then(r => r.data)
    })

    const { data: historyData, isLoading: historyLoading } = useQuery({
        queryKey: ['inventory-history', selectedItem?.id],
        queryFn: () => api.get(`/inventory/${selectedItem.id}/history`).then(r => r.data),
        enabled: !!selectedItem && historyModal
    })

    const adjustMutation = useMutation({
        mutationFn: (vars: any) => api.post(`/inventory/${selectedItem.id}/adjust`, vars),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['inventory'] })
            toast.success('Stok diperbarui.')
            setAdjustModal(false)
            setAdjustForm({ type: 'in', quantity: '', note: '' })
        },
        onError: () => toast.error('Gagal update stok.')
    })

    const items = (data?.items ?? []).filter((i: any) => 
        i.name.toLowerCase().includes(search.toLowerCase()))

    const lowStockCount = (data?.items ?? []).filter((i: any) => 
        i.stock_quantity <= i.low_stock_threshold).length

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Manajemen Inventori</h1>
                    <p className="text-slate-500 text-sm mt-1">Pantau stok bahan baku dan produk Anda.</p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2 flex items-center gap-3">
                        <AlertTriangle size={18} className="text-amber-500" />
                        <div>
                            <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider">Stok Menipis</p>
                            <p className="text-lg font-bold text-amber-700">{lowStockCount} Item</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Cari item..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition">
                    <Filter size={16} /> Filter
                </button>
            </div>

            {/* Grid Items */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1,2,3,4,5,6].map(i => <div key={i} className="h-40 bg-slate-100 rounded-2xl" />)}
                </div>
            ) : items.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <Package size={48} className="mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500 font-medium">Tidak ada item yang dilacak stoknya.</p>
                    <p className="text-slate-400 text-sm mt-1">Aktifkan 'Lacak Stok' di menu Edit Produk.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item: any) => {
                        const isLow = item.stock_quantity <= item.low_stock_threshold
                        return (
                            <div key={item.id} className={`bg-white rounded-2xl shadow-sm border transition-all hover:shadow-md p-5 ${isLow ? 'border-amber-200 ring-2 ring-amber-50' : 'border-slate-100'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
                                        📦
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setSelectedItem(item); setHistoryModal(true) }}
                                            className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition">
                                            <History size={18} />
                                        </button>
                                        <button onClick={() => { setSelectedItem(item); setAdjustModal(true) }}
                                            className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition">
                                            <Settings2 size={18} />
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg truncate">{item.name}</h3>
                                    <div className="flex items-baseline gap-2 mt-2">
                                        <span className={`text-3xl font-black ${isLow ? 'text-amber-600' : 'text-indigo-600'}`}>
                                            {formatQty(item.stock_quantity)}
                                        </span>
                                        <span className="text-slate-400 font-medium text-sm">Unit</span>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2">
                                        <span className="text-slate-500 font-medium tracking-wide uppercase">Batas Minimum</span>
                                        <span className="font-bold text-slate-700">{formatQty(item.low_stock_threshold)}</span>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Modal Adjustment */}
            {adjustModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl scale-in">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Update Stok: {selectedItem?.name}</h3>
                            <button onClick={() => setAdjustModal(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Jenis Perubahan</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { val: 'in', label: 'Tambah', icon: ArrowUpRight, color: 'emerald' },
                                        { val: 'out', label: 'Kurangi', icon: ArrowDownLeft, color: 'rose' },
                                        { val: 'adjustment', label: 'Set Baru', icon: Settings2, color: 'indigo' },
                                    ].map(type => (
                                        <button key={type.val}
                                            onClick={() => setAdjustForm({ ...adjustForm, type: type.val })}
                                            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition ${adjustForm.type === type.val ? `border-${type.color}-500 bg-${type.color}-50 text-${type.color}-700` : 'border-slate-100 text-slate-400 hover:border-slate-200'}`}>
                                            <type.icon size={18} />
                                            <span className="text-xs font-bold">{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Jumlah</label>
                                <input type="number" 
                                    value={adjustForm.quantity} onChange={e => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
                                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition text-lg font-bold" 
                                    placeholder="Masukkan angka..." />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Catatan (Opsional)</label>
                                <textarea 
                                    value={adjustForm.note} onChange={e => setAdjustForm({ ...adjustForm, note: e.target.value })}
                                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition resize-none h-20" 
                                    placeholder="Alasan perubahan..."></textarea>
                            </div>

                            <button onClick={() => adjustMutation.mutate(adjustForm)}
                                disabled={adjustMutation.isPending || !adjustForm.quantity}
                                className="w-full py-4 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition disabled:opacity-50">
                                {adjustMutation.isPending ? 'Memproses...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal History */}
            {historyModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Riwayat Stok</h3>
                                <p className="text-slate-500 text-sm">{selectedItem?.name}</p>
                            </div>
                            <button onClick={() => setHistoryModal(false)} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-400 transition">×</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {historyLoading ? (
                                <div className="space-y-4">
                                    {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-50 rounded-2xl animate-pulse" />)}
                                </div>
                            ) : (historyData?.data ?? []).length === 0 ? (
                                <div className="text-center py-10 text-slate-400">Belum ada riwayat pergerakan stok.</div>
                            ) : (
                                <div className="space-y-3">
                                    {historyData.data.map((log: any) => (
                                        <div key={log.id} className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                                log.type === 'in' ? 'bg-emerald-100 text-emerald-600' : 
                                                log.type === 'out' || log.type === 'sale' ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'
                                            }`}>
                                                {log.type === 'in' ? <ArrowUpRight size={18} /> : 
                                                 log.type === 'out' || log.type === 'sale' ? <ArrowDownLeft size={18} /> : <Settings2 size={18} />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start">
                                                    <p className="font-bold text-slate-800 capitalize">{log.type}</p>
                                                    <p className="text-xs text-slate-400 font-medium">{new Date(log.created_at).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                                <p className="text-sm text-slate-500 truncate">{log.note || log.reference_type || '-'}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className={`font-black ${log.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                    {log.type === 'in' ? '+' : '-'}{formatQty(log.quantity)}
                                                </p>
                                                <p className="text-xs font-bold text-slate-400">Sisa: {formatQty(log.stock_after)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
