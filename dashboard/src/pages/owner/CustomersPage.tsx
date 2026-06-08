import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import { 
  Search, 
  Mail, 
  Phone, 
  Award,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Filter,
  History
} from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default function CustomersPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data: customersData, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: async () => {
      const { data } = await api.get('/customers', {
        params: { page, search }
      })
      return data
    }
  })

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pelanggan & Loyalitas</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Kelola data pelanggan dan pantau poin reward mereka.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari Nama, Email, atau No. WA..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium"
          />
        </div>
        <button className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition">
          <Filter size={18} />
        </button>
      </div>

      {/* Customer Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="bg-slate-100 rounded-3xl h-60 animate-pulse"></div>
          ))
        ) : customersData?.data?.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400">
            <p className="text-4xl mb-3">👥</p>
            <p className="font-bold">Belum ada pelanggan terdaftar.</p>
          </div>
        ) : customersData?.data?.map((customer: any) => (
          <div key={customer.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-6 hover:translate-y-[-4px] transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors uppercase">
                  {customer.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 leading-tight">{customer.name}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">MEMBER SINCE {format(new Date(customer.created_at), 'MMM yyyy')}</p>
                </div>
              </div>
              <button className="p-2 text-slate-300 hover:text-slate-600 rounded-lg transition">
                <MoreVertical size={18} />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                <Mail size={16} className="text-slate-300" />
                <span className="truncate">{customer.email || '-'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500 text-sm font-bold">
                <Phone size={16} className="text-slate-300" />
                <span>{customer.phone_number || '-'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500 text-xs font-bold">
                <History size={16} className="text-slate-300" />
                <span>Kunjungan Terakhir: {customer.last_visit_at ? format(new Date(customer.last_visit_at), 'dd MMM yyyy', { locale: id }) : 'Baru'}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
               <div className="p-3 bg-white rounded-xl text-indigo-600 shadow-sm ring-4 ring-indigo-50">
                  <Award size={20} />
               </div>
               <div>
                  <p className="text-[10px] text-indigo-400 font-black uppercase tracking-wider">Total Reward Points</p>
                  <p className="text-xl font-black text-indigo-900">{customer.points_balance || 0} Poin</p>
               </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between text-xs">
               <div className="text-slate-400 font-bold">
                 TOTAL ORDERS: <span className="text-slate-900">{customer.total_orders || 0}</span>
               </div>
               <div className="text-slate-400 font-bold">
                 TOTAL SPEND: <span className="text-indigo-600 font-black">Rp {(customer.total_spend || 0).toLocaleString('id-ID')}</span>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {customersData?.total > 0 && (
          <div className="mt-10 flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium italic">
              * Pelanggan terdaftar otomatis saat scan QR dan login OTP pertama kali.
            </p>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              {[...Array(customersData.last_page)].map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${page === i + 1 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                onClick={() => setPage(p => Math.min(customersData.last_page, p + 1))}
                disabled={page === customersData.last_page}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
    </div>
  )
}
