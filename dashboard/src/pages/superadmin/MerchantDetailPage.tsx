import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { 
  Building, Mail, Phone, Calendar, CreditCard, 
  ArrowLeft, CheckCircle, XCircle, Loader2, 
  TrendingUp, ShoppingBag, ShieldCheck
} from 'lucide-react'

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

export default function MerchantDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [updatingSub, setUpdatingSub] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['merchant-detail', id],
    queryFn: () => api.get(`/super-admin/merchants/${id}`).then(r => r.data),
  })

  const toggleMutation = useMutation({
    mutationFn: () => api.patch(`/super-admin/merchants/${id}/toggle`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['merchant-detail', id] })
      qc.invalidateQueries({ queryKey: ['super-admin-merchants'] })
      toast.success('Status merchant diperbarui.')
    },
    onError: () => toast.error('Gagal mengubah status.')
  })

  if (isLoading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
  if (error || !data) return <div className="p-8 text-center text-red-500">Merchant tidak ditemukan.</div>

  const m = data.merchant
  const stats = { revenue: data.total_revenue, orders: data.total_orders }
  const sub = m.subscription ?? {}

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-slate-100 transition text-slate-500">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{m.name}</h1>
          <p className="text-slate-500 text-sm">ID: {m.id}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Info & Stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</p>
                  <p className="text-slate-700 font-medium truncate">{m.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Telepon</p>
                  <p className="text-slate-700 font-medium">{m.phone || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bergabung</p>
                  <p className="text-slate-700 font-medium">{new Date(m.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status Platform</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mt-1 ${m.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                    {m.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-50 grid sm:grid-cols-2 gap-4">
               <div className="bg-indigo-50/50 rounded-2xl p-5">
                  <div className="flex items-center gap-3 text-indigo-600 mb-2">
                    <TrendingUp size={18} />
                    <span className="text-xs font-bold uppercase">Total Revenue</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{formatRp(stats.revenue)}</p>
               </div>
               <div className="bg-orange-50/50 rounded-2xl p-5">
                  <div className="flex items-center gap-3 text-orange-600 mb-2">
                    <ShoppingBag size={18} />
                    <span className="text-xs font-bold uppercase">Total Pesanan</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stats.orders} <span className="text-sm font-medium text-slate-400">order</span></p>
               </div>
            </div>
          </div>

          {/* Subscription History (Stub) */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
             <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
               <CreditCard size={20} className="text-indigo-500" /> Riwayat Penagihan
             </h3>
             <div className="space-y-4">
                <div className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0">
                   <div>
                     <p className="font-semibold text-slate-800">Paket {sub.plan?.name || 'Lite'}</p>
                     <p className="text-xs text-slate-400">Pembayaran berhasil · 1 Maret 2026</p>
                   </div>
                   <div className="text-right">
                     <p className="font-bold text-slate-900">{formatRp(sub.plan?.price || 0)}</p>
                     <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase">Lunas</span>
                   </div>
                </div>
                <p className="text-xs text-center text-slate-400 italic">Hanya menampilkan 5 data terakhir</p>
             </div>
          </div>
        </div>

        {/* Right: Actions & Subscription Manage */}
        <div className="space-y-6">
          {/* Status Box */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm text-center">
            <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${m.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
               {m.status === 'active' ? <CheckCircle size={32} /> : <XCircle size={32} />}
            </div>
            <h4 className="font-bold text-slate-800 text-lg">Merchant {m.status === 'active' ? 'Aktif' : 'Nonaktif'}</h4>
            <p className="text-sm text-slate-500 mt-1 mb-6">Akses merchant ke dashboard dapat dikontrol dari sini.</p>
            
            <button onClick={() => toggleMutation.mutate()} disabled={toggleMutation.isPending}
              className={`w-full py-3 rounded-2xl font-bold text-sm transition shadow-lg ${m.status === 'active' ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-100' : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-100'}`}>
              {toggleMutation.isPending ? <Loader2 className="animate-spin mx-auto" size={20} /> : (m.status === 'active' ? 'Nonaktifkan Merchant' : 'Aktifkan Merchant')}
            </button>
          </div>

          {/* Subscription Plan manage */}
          <div className="bg-slate-900 rounded-3xl p-8 text-white">
            <div className="flex items-center justify-between mb-8">
               <h4 className="font-bold">Status Berlangganan</h4>
               <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider">{sub.status || 'TRIAL'}</span>
            </div>
            
            <div className="space-y-1 mb-8">
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Paket Saat Ini</p>
               <h2 className="text-3xl font-extrabold">{sub.plan?.name || 'LITE'}</h2>
               <p className="text-indigo-300 text-sm font-medium">Berakhir: {sub.expires_at ? new Date(sub.expires_at).toLocaleDateString() : '14 hari dari sekarang'}</p>
            </div>

            <button onClick={() => toast.error('Fitur ganti paket menyusul.')}
              className="w-full py-3 rounded-2xl bg-white text-slate-900 font-bold text-sm hover:bg-slate-100 transition shadow-xl">
              Ganti Paket / Perpanjang
            </button>
            <p className="text-center text-slate-500 text-[10px] mt-4 leading-relaxed">Perubahan paket akan segera dikonfirmasi kepada merchant via email otomatis.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
