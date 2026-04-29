import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Wallet, LogOut, Loader2, ArrowRightLeft } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export default function ShiftManagementPage() {
    const qc = useQueryClient()
    const { user } = useAuthStore()

    const { data: shiftData, isLoading } = useQuery({
        queryKey: ['current-shift'],
        queryFn: () => api.get('/cash-register/current').then(r => r.data)
    })

    const [closingAmount, setClosingAmount] = useState('')
    const [notes, setNotes] = useState('')
    
    // Add Log Modal
    const [isLogModalOpen, setIsLogModalOpen] = useState(false)
    const [logType, setLogType] = useState<'cash_in' | 'cash_out'>('cash_in')
    const [logAmount, setLogAmount] = useState('')
    const [logNotes, setLogNotes] = useState('')

    const closeShiftMutation = useMutation({
        mutationFn: () => api.post('/cash-register/close', {
            closing_amount: parseFloat(closingAmount),
            notes: notes
        }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['current-shift'] })
            toast.success('Shift berhasil ditutup!')
            setClosingAmount('')
            setNotes('')
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Gagal menutup shift')
    })

    const addLogMutation = useMutation({
        mutationFn: () => api.post('/cash-register/log', {
            transaction_type: logType,
            amount: parseFloat(logAmount),
            notes: logNotes
        }),
        onSuccess: () => {
            toast.success('Catatan kas berhasil ditambahkan')
            setIsLogModalOpen(false)
            setLogAmount('')
            setLogNotes('')
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Gagal menambah catatan')
    })

    if (isLoading) return <div className="p-8 flex items-center justify-center h-full"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>

    const shift = shiftData?.register

    if (!shift) {
        return (
            <div className="p-8 h-full flex items-center justify-center">
                <div className="text-center text-slate-500">
                    <Wallet size={48} className="mx-auto mb-4 opacity-20" />
                    <p>Shift belum dimulai. Silakan ke halaman POS untuk membuka kasir.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-8 max-w-3xl mx-auto">
            <div className="mb-10">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manajemen Laci Kasir</h1>
                <p className="text-slate-500 font-medium mt-1">Kelola pergerakan uang tunai dan akhiri shift Anda.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Info Shift */}
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Informasi Shift</h3>
                    
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs text-slate-500 font-bold mb-1">Kasir Bertugas</p>
                            <p className="font-bold text-slate-800">{user?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold mb-1">Waktu Buka</p>
                            <p className="font-bold text-slate-800">{new Date(shift.opened_at).toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold mb-1">Modal Awal (Cash in Drawer)</p>
                            <p className="font-bold text-emerald-600 text-lg">Rp {Number(shift.opening_amount).toLocaleString('id-ID')}</p>
                        </div>
                    </div>

                    <button onClick={() => setIsLogModalOpen(true)}
                        className="mt-8 w-full py-3 rounded-xl bg-slate-50 border-2 border-slate-200 hover:border-indigo-500 hover:text-indigo-600 font-bold text-slate-600 transition flex items-center justify-center gap-2">
                        <ArrowRightLeft size={16} /> Catat Uang Masuk / Keluar Manual
                    </button>
                </div>

                {/* Tutup Shift */}
                <div className="bg-rose-50 rounded-3xl p-8 border border-rose-100">
                    <h3 className="text-sm font-black text-rose-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <LogOut size={16} /> Akhiri Shift (Z-Report)
                    </h3>
                    
                    <div className="space-y-5 mb-8">
                        <div>
                            <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2 block">Uang Fisik Dihitung (Rp)</label>
                            <input type="number" value={closingAmount} onChange={e => setClosingAmount(e.target.value)}
                                placeholder="Total uang di laci saat ini..."
                                className="w-full px-4 py-3 rounded-2xl border-2 border-white bg-white focus:outline-none focus:border-rose-400 transition font-bold text-rose-700" />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2 block">Catatan Penutupan</label>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                                placeholder="Tulis alasan jika ada selisih uang..."
                                className="w-full px-4 py-3 rounded-2xl border-2 border-white bg-white focus:outline-none focus:border-rose-400 transition font-medium text-sm text-slate-700 resize-none" />
                        </div>
                    </div>

                    <button onClick={() => { if(confirm('Yakin ingin menutup shift kasir saat ini?')) closeShiftMutation.mutate() }} 
                        disabled={closeShiftMutation.isPending || !closingAmount}
                        className="w-full py-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black transition shadow-lg shadow-rose-200 disabled:opacity-50 flex items-center justify-center gap-2">
                        {closeShiftMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : 'TUTUP & REKAP KASIR'}
                    </button>
                </div>
            </div>

            {/* Modal Tambah Uang Masuk/Keluar Manual */}
            {isLogModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                        <h2 className="text-xl font-black text-slate-800 mb-6">Catat Uang Laci Manual</h2>
                        
                        <div className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Jenis Transaksi</label>
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button onClick={() => setLogType('cash_in')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${logType === 'cash_in' ? 'bg-white shadow text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}>Uang Masuk</button>
                                    <button onClick={() => setLogType('cash_out')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${logType === 'cash_out' ? 'bg-white shadow text-rose-600' : 'text-slate-500 hover:text-slate-700'}`}>Uang Keluar</button>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nominal (Rp)</label>
                                <input type="number" value={logAmount} onChange={e => setLogAmount(e.target.value)}
                                    placeholder="Contoh: 50000"
                                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition font-bold" />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Keterangan / Tujuan</label>
                                <input type="text" value={logNotes} onChange={e => setLogNotes(e.target.value)}
                                    placeholder="Contoh: Kembalian kurang ambil dari dompet owner"
                                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition text-sm font-medium" />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setIsLogModalOpen(false)} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition">Batal</button>
                            <button onClick={() => addLogMutation.mutate()} disabled={addLogMutation.isPending || !logAmount || !logNotes}
                                className="flex-1 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-lg shadow-indigo-200 disabled:opacity-50 flex items-center justify-center">
                                {addLogMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : 'Simpan Catatan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
