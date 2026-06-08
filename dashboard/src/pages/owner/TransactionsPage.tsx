import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  Banknote,
  QrCode
} from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default function TransactionsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['transactions', page, search, status],
    queryFn: async () => {
      const { data } = await api.get('/orders', {
        params: { page, search, status }
      })
      return data
    }
  })

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100'
      case 'cancelled': return 'bg-rose-50 text-rose-600 border-rose-100'
      case 'ready': return 'bg-indigo-50 text-indigo-600 border-indigo-100'
      case 'preparing': return 'bg-amber-50 text-amber-600 border-amber-100'
      default: return 'bg-slate-50 text-slate-500 border-slate-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 size={14} />
      case 'cancelled': return <XCircle size={14} />
      case 'preparing':
      case 'ready': return <Clock size={14} />
      default: return <Clock size={14} />
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return <Banknote size={14} className="text-orange-500" />
      case 'qris': return <QrCode size={14} className="text-indigo-500" />
      case 'bank_transfer': return <CreditCard size={14} className="text-emerald-500" />
      default: return <Banknote size={14} className="text-slate-400" />
    }
  }

  const handleExport = async () => {
    try {
      const resp = await api.get('/analytics/transactions/export', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([resp.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `laporan-transaksi-${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      toast.error('Gagal mengekspor data.')
    }
  }

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Riwayat Transaksi</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Pantau semua pesanan dan status pembayaran.</p>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
             onClick={handleExport}
             className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm active:scale-95">
             <Download size={18} /> Export CSV
           </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari No. Pesanan atau Pelanggan..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium"
          />
        </div>
        
        <select 
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none text-sm font-bold text-slate-700 bg-white min-w-[150px]"
        >
          <option value="">Semua Status</option>
          <option value="completed">Selesai</option>
          <option value="ready">Siap Disajikan</option>
          <option value="preparing">Dapur</option>
          <option value="cancelled">Dibatalkan</option>
        </select>

        <button className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition">
          <Filter size={18} />
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu & ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pelanggan / Meja</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Bayar</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Metode</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-4 h-16 bg-slate-50/30"></td>
                  </tr>
                ))
              ) : ordersData?.data?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                        <Calendar size={32} />
                      </div>
                      <p className="text-slate-500 font-bold">Belum ada transaksi ditemukan.</p>
                    </div>
                  </td>
                </tr>
              ) : ordersData?.data?.map((order: any) => (
                <tr key={order.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-slate-900">#{order.order_number}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                      {format(new Date(order.created_at), 'dd MMM yyyy, HH:mm', { locale: id })}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs">
                        {order.customer?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                         <p className="text-sm font-bold text-slate-700">{order.customer?.name || 'Walk-in'}</p>
                         <p className="text-[10px] text-slate-400 font-medium">Meja {order.table?.table_number || '-'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-slate-900">Rp {order.grand_total.toLocaleString('id-ID')}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{order.items?.length || 0} item</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg w-fit border border-slate-100">
                      {getMethodIcon(order.payment?.method)}
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">{order.payment?.method || 'PENDING'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border w-fit text-[10px] font-black uppercase tracking-wider ${getStatusStyle(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedOrder(order)} title="Detail" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                        <Eye size={18} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {ordersData?.total > 0 && (
          <div className="p-6 border-t border-slate-50 flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium">
              Menampilkan <span className="font-bold text-slate-900">{ordersData.from} - {ordersData.to}</span> dari <span className="font-bold text-slate-900">{ordersData.total}</span> transaksi
            </p>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              {[...Array(ordersData.last_page)].map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${page === i + 1 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                onClick={() => setPage(p => Math.min(ordersData.last_page, p + 1))}
                disabled={page === ordersData.last_page}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Detail Pesanan</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">#{selectedOrder.order_number}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 shadow-sm transition">
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-8 max-h-[60vh] overflow-y-auto space-y-8">
              {/* Items List */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Daftar Item</h4>
                <div className="space-y-3">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 shrink-0">{item.quantity}x</span>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{item.item_name_snapshot}</p>
                          {item.notes && <p className="text-[10px] text-slate-400 italic">"{item.notes}"</p>}
                        </div>
                      </div>
                      <p className="text-sm font-black text-slate-900">Rp {item.subtotal.toLocaleString('id-ID')}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status & Payment Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Pelanggan</p>
                  <p className="text-sm font-bold text-slate-700">{selectedOrder.customer?.name || 'Walk-in / Tamu'}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Meja</p>
                  <p className="text-sm font-bold text-slate-700">Meja {selectedOrder.table?.table_number || '-'}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Kasir / User</p>
                  <p className="text-sm font-bold text-slate-700">{selectedOrder.kasir?.name || 'Self Order / QR'}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Waktu Selesai</p>
                  <p className="text-sm font-bold text-slate-700">{selectedOrder.updated_at ? format(new Date(selectedOrder.updated_at), 'HH:mm') : '-'}</p>
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="space-y-3 pt-6 border-t border-slate-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="text-slate-800 font-bold">Rp {selectedOrder.subtotal.toLocaleString('id-ID')}</span>
                </div>
                {selectedOrder.discount_amount > 0 && (
                  <div className="flex justify-between text-sm text-rose-600">
                    <span className="font-medium">Diskon</span>
                    <span className="font-bold">- Rp {selectedOrder.discount_amount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                {selectedOrder.service_charge_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Service Charge</span>
                    <span className="text-slate-800 font-bold">Rp {selectedOrder.service_charge_amount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Pajak (PPN)</span>
                  <span className="text-slate-800 font-bold">Rp {selectedOrder.tax_amount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between pt-3 border-t-2 border-slate-100 border-dashed">
                  <span className="text-lg font-black text-slate-900">Total Akhir</span>
                  <span className="text-xl font-black text-indigo-600 underline decoration-indigo-200 underline-offset-4">
                    Rp {selectedOrder.grand_total.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 flex gap-4">
               <button onClick={() => window.print()} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-700 hover:bg-slate-100 transition shadow-sm flex items-center justify-center gap-2">
                 <Download size={18} /> Cetak Struk
               </button>
               <button onClick={() => setSelectedOrder(null)} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-sm font-black hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">
                 Tutup
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
