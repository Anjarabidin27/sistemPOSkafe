import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts'
import { Download, TrendingUp, Users, ShoppingBag, CreditCard, Calendar } from 'lucide-react'

const COLORS = ['#6366f1', '#f97316', '#22c55e', '#a855f7', '#ef4444']

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

function StatCard({ label, value, icon: Icon, color, sub }: {
  label: string; value: string | number; icon: any; color: string; sub?: string
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-slate-500 text-xs font-medium truncate">{label}</p>
        <p className="text-slate-900 text-xl font-bold mt-0.5">{value}</p>
        {sub && <p className="text-slate-400 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const today = new Date().toISOString().split('T')[0]
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

  const [from, setFrom] = useState(firstOfMonth)
  const [to, setTo] = useState(today)
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'customers'>('overview')

  const { data: dashData } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: () => api.get('/analytics/dashboard').then(r => r.data),
    refetchInterval: 60000,
  })

  const { data: topItemsData, isLoading: loadingItems } = useQuery({
    queryKey: ['analytics-top-items', from, to],
    queryFn: () => api.get('/analytics/top-items', { params: { from, to, limit: 10 } }).then(r => r.data),
  })

  const { data: customerData } = useQuery({
    queryKey: ['analytics-customers'],
    queryFn: () => api.get('/analytics/customer-insights').then(r => r.data),
  })

  const revenueChart = dashData?.revenue_chart ?? []
  const payBreakdown = dashData?.payment_breakdown ?? []
  const today_d = dashData?.today ?? {}
  const topItems = topItemsData?.items ?? []
  const custSummary = customerData?.summary ?? {}
  const topCustomers = customerData?.top_customers ?? []

  // CSV export
  const exportCSV = () => {
    const rows = [['Item', 'Terjual', 'Revenue'], ...topItems.map((i: any) => [i.name, i.total_sold, i.total_revenue])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `laporan-${from}-${to}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const TAB_CLASSES = 'px-4 py-2 rounded-xl text-sm font-semibold transition'

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics & Laporan</h1>
          <p className="text-slate-500 text-sm mt-1">Pantau performa bisnis Anda secara real-time</p>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition">
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'items', label: 'Top Item' },
          { id: 'customers', label: 'Pelanggan' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`${TAB_CLASSES} ${activeTab === tab.id ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Date Range (only for items tab) */}
      {activeTab === 'items' && (
        <div className="flex gap-3 items-center flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
            <Calendar size={14} className="text-slate-400" />
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="text-sm focus:outline-none" />
            <span className="text-slate-400 text-sm">—</span>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} className="text-sm focus:outline-none" />
          </div>
        </div>
      )}

      {/* ─── Tab: OVERVIEW ─── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Hari Ini */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Hari Ini</p>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard label="Pendapatan" value={formatRp(today_d.revenue ?? 0)} icon={TrendingUp} color="bg-indigo-500" />
              <StatCard label="Total Order" value={today_d.orders ?? 0} icon={ShoppingBag} color="bg-orange-500" />
              <StatCard label="Rata-rata Order" value={formatRp(today_d.aov ?? 0)} icon={CreditCard} color="bg-emerald-500" />
              <StatCard label="Pelanggan Baru" value={today_d.new_customers ?? 0} icon={Users} color="bg-violet-500" />
            </div>
          </div>

          <div className="grid xl:grid-cols-3 gap-6">
            {/* Revenue Chart 7 Hari */}
            <div className="xl:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h2 className="font-semibold text-slate-800 mb-4">Revenue 7 Hari Terakhir</h2>
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: unknown) => formatRp(v as number)} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#revGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Payment Breakdown */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h2 className="font-semibold text-slate-800 mb-4">Metode Pembayaran</h2>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={payBreakdown} dataKey="count" nameKey="method" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                    {payBreakdown.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend formatter={(v: string) => (({ cash: 'Tunai', qris: 'QRIS', bank_transfer: 'Transfer' } as Record<string, string>)[v] ?? v)} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend counts */}
              <div className="space-y-2 mt-2">
                {payBreakdown.map((p: any, i: number) => (
                  <div key={p.method} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-slate-600">{({ cash: 'Tunai', qris: 'QRIS', bank_transfer: 'Transfer' } as Record<string, string>)[p.method] ?? p.method}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{p.count}x</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Orders per day bar chart */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h2 className="font-semibold text-slate-800 mb-4">Jumlah Order per Hari</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ─── Tab: TOP ITEMS ─── */}
      {activeTab === 'items' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <p className="font-semibold text-slate-800">Item Terlaris</p>
            <p className="text-xs text-slate-400">{from} — {to}</p>
          </div>
          {loadingItems ? (
            <div className="flex justify-center py-12">
              <div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : topItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-4xl mb-3">📦</p>
              <p className="text-sm">Tidak ada data untuk periode ini</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {topItems.map((item: any, idx: number) => {
                const maxSold = topItems[0]?.total_sold || 1
                const pct = (item.total_sold / maxSold) * 100
                return (
                  <div key={idx} className="px-5 py-4 flex items-center gap-4">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-slate-100 text-slate-600' : idx === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-400'}`}>
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">{item.total_sold} terjual</span>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-indigo-600 shrink-0">{formatRp(item.total_revenue)}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── Tab: CUSTOMERS ─── */}
      {activeTab === 'customers' && (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Pelanggan', value: custSummary.total_customers ?? 0, color: 'bg-indigo-50 text-indigo-700' },
              { label: 'Baru Bulan Ini', value: custSummary.new_this_month ?? 0, color: 'bg-emerald-50 text-emerald-700' },
              { label: 'Returning', value: custSummary.returning_this_month ?? 0, color: 'bg-orange-50 text-orange-700' },
            ].map(s => (
              <div key={s.label} className={`${s.color} rounded-2xl p-5 text-center`}>
                <p className="text-3xl font-bold">{s.value}</p>
                <p className="text-xs font-semibold mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          {/* Top customers */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <p className="font-semibold text-slate-800">Top Pelanggan</p>
            </div>
            <div className="divide-y divide-slate-50">
              {topCustomers.map((c: any, i: number) => (
                <div key={c.id} className="px-5 py-3.5 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm">{c.name || c.phone_number}</p>
                    <p className="text-slate-400 text-xs">{c.phone_number} · {c.total_orders} pesanan</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-indigo-600">{formatRp(c.total_spend ?? 0)}</p>
                    {c.last_visit_at && <p className="text-xs text-slate-400">{new Date(c.last_visit_at).toLocaleDateString('id-ID')}</p>}
                  </div>
                </div>
              ))}
              {topCustomers.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-sm">Belum ada data pelanggan.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
