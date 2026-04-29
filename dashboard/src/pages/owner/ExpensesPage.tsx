import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Wallet, Plus, Trash2, Calendar, FileText, PieChart } from 'lucide-react'

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

const CATEGORIES = [
    { id: 'labor', label: 'Gaji / Upah', icon: '👤', color: 'bg-blue-100 text-blue-700' },
    { id: 'utility', label: 'Listrik & Air', icon: '⚡', color: 'bg-amber-100 text-amber-700' },
    { id: 'rent', label: 'Sewa Tempat', icon: '🏠', color: 'bg-indigo-100 text-indigo-700' },
    { id: 'supplies', label: 'Bahan Baku', icon: '🛒', color: 'bg-emerald-100 text-emerald-700' },
    { id: 'other', label: 'Lain-lain', icon: '📦', color: 'bg-slate-100 text-slate-700' },
]

export default function ExpensesPage() {
    const qc = useQueryClient()
    const [modal, setModal] = useState(false)
    const [form, setForm] = useState({ title: '', category: 'supplies', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' })

    const { data, isLoading } = useQuery({
        queryKey: ['expenses'],
        queryFn: () => api.get('/expenses').then(r => r.data)
    })

    const createMutation = useMutation({
        mutationFn: (vars: any) => api.post('/expenses', vars),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['expenses'] })
            toast.success('Pengeluaran dicatat.')
            setModal(false)
            setForm({ title: '', category: 'supplies', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' })
        },
        onError: () => toast.error('Gagal mencatat pengeluaran.')
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => api.delete(`/expenses/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['expenses'] })
            toast.success('Dihapus.')
        }
    })

    const totalExpense = (data?.data ?? []).reduce((s: number, e: any) => s + parseFloat(e.amount), 0)

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Pengeluaran Operasional</h1>
                    <p className="text-slate-500 text-sm mt-1">Catat biaya harian untuk menghitung laba bersih.</p>
                </div>
                <button onClick={() => setModal(true)}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold hover:shadow-lg hover:bg-slate-800 transition shadow-indigo-100">
                    <Plus size={18} /> Catat Pengeluaran
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center shrink-0">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Pengeluaran</p>
                        <p className="text-2xl font-black text-rose-600 font-mono tracking-tight">{formatRp(totalExpense)}</p>
                    </div>
                </div>
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                        <PieChart size={24} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Jumlah Transaksi</p>
                        <p className="text-2xl font-black text-slate-800 font-mono tracking-tight">{data?.total ?? 0} Kali</p>
                    </div>
                </div>
                <div className="bg-indigo-600 rounded-3xl p-6 shadow-xl shadow-indigo-100 hidden md:flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 text-white rounded-2xl flex items-center justify-center shrink-0">
                        <FileText size={24} />
                    </div>
                    <div>
                        <p className="text-xs text-white/70 font-bold uppercase tracking-wider">Export Laporan</p>
                        <p className="text-lg font-bold text-white">Generate PDF/Excel</p>
                    </div>
                </div>
            </div>

            {/* List Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Tanggal</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Kategori</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Judul / Deskripsi</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Jumlah (IDR)</th>
                            <th className="px-6 py-4 text-center"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {isLoading ? (
                            [1,2,3].map(i => <tr key={i}><td colSpan={5} className="py-8 animate-pulse bg-slate-50/30"></td></tr>)
                        ) : (data?.data ?? []).length === 0 ? (
                            <tr><td colSpan={5} className="py-20 text-center text-slate-400">Belum ada catatan pengeluaran.</td></tr>
                        ) : data.data.map((item: any) => {
                            const cat = CATEGORIES.find(c => c.id === item.category)
                            return (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition duration-150">
                                    <td className="px-6 py-4 text-sm font-bold text-slate-800 font-mono italic">
                                        {new Date(item.expense_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${cat?.color}`}>
                                            <span>{cat?.icon}</span> {cat?.label}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-bold text-slate-800">{item.title}</p>
                                        {item.notes && <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{item.notes}</p>}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-black text-rose-600 font-mono italic">
                                        -{formatRp(item.amount)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => window.confirm('Hapus pencatatan ini?') && deleteMutation.mutate(item.id)}
                                            className="p-2.5 rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition duration-200">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal Create */}
            {modal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-8 shadow-2xl scale-in overflow-y-auto max-h-[95vh] custom-scroll">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Catat Pengeluaran</h3>
                                <p className="text-slate-500 text-sm mt-0.5 font-medium">Isi detail operasional toko Anda.</p>
                            </div>
                            <button onClick={() => setModal(false)} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-400 transition">×</button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] block mb-2.5 pl-1">Judul / Nama Biaya</label>
                                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition text-slate-800 font-bold placeholder:text-slate-300"
                                    placeholder="Contoh: Belanja Sayur Mingguan" />
                            </div>

                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] block mb-2.5 pl-1">Kategori</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {CATEGORIES.map(c => (
                                        <button key={c.id} onClick={() => setForm({ ...form, category: c.id })}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition text-left ${form.category === c.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-md shadow-indigo-50' : 'border-slate-100 text-slate-500 hover:border-slate-200'}`}>
                                            <span className="text-xl shrink-0">{c.icon}</span>
                                            <span className="text-sm font-black tracking-tight">{c.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-1">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] block mb-2.5 pl-1">Tanggal</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input type="date" value={form.expense_date} onChange={e => setForm({ ...form, expense_date: e.target.value })}
                                            className="w-full pl-11 pr-4 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition text-slate-800 font-bold" />
                                    </div>
                                </div>
                                <div className="col-span-1">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] block mb-2.5 pl-1">Nominal (IDR)</label>
                                    <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                                        className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition text-slate-800 font-black text-lg placeholder:text-slate-300"
                                        placeholder="0" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] block mb-2.5 pl-1">Catatan</label>
                                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 transition h-20 resize-none font-medium placeholder:text-slate-300 text-slate-700"
                                    placeholder="Detail tambahan jika ada..."></textarea>
                            </div>

                            <button onClick={() => createMutation.mutate(form)}
                                disabled={createMutation.isPending || !form.title || !form.amount}
                                className="w-full py-5 rounded-2xl bg-indigo-600 text-white font-black text-lg hover:shadow-2xl hover:bg-indigo-700 hover:scale-[1.02] transition-all disabled:opacity-50 mt-2">
                                {createMutation.isPending ? 'Mencatat...' : 'Simpan Pencatatan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
