import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts'
import {
    TrendingUp, ShoppingBag, AlertTriangle,
    Clock, Wallet, CreditCard, ArrowRight, ArrowUpRight, ArrowDownRight,
    Package, Users, Zap, ChefHat
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }
function formatK(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}jt`
    if (n >= 1_000) return `${(n / 1000).toFixed(0)}rb`
    return String(n)
}

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Selesai' },
    preparing: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'Dimasak' },
    confirmed: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Konfirmasi' },
    created: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Baru' },
    cancelled: { bg: 'bg-rose-50', text: 'text-rose-700', label: 'Batal' },
}

function StatCard({ label, value, sub, icon: Icon, trend, accent = '#6366f1' }: {
    label: string; value: string; sub?: string;
    icon: any; trend?: number; accent?: string
}) {
    const isUp = (trend ?? 0) >= 0
    return (
        <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}18` }}>
                    <Icon size={17} style={{ color: accent }} />
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {isUp ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            <p className="text-[11px] font-semibold text-slate-400 mb-1">{label}</p>
            <p className="text-2xl font-black text-slate-900 tracking-tight leading-none">{value}</p>
            {sub && <p className="text-[11px] text-slate-400 mt-1.5 font-medium">{sub}</p>}
        </div>
    )
}

export default function DashboardHome() {
    const navigate = useNavigate()
    const { user } = useAuthStore()
    const { data, isLoading } = useQuery({
        queryKey: ['analytics-dashboard'],
        queryFn: () => api.get('/analytics/dashboard').then(r => r.data),
        refetchInterval: 30_000,
    })

    if (isLoading) return (
        <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-[3px] border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-[13px] text-slate-400 font-medium">Memuat data...</p>
            </div>
        </div>
    )

    const today = data?.today ?? {}
    const yesterday = data?.yesterday ?? {}
    const chart = data?.revenue_chart ?? []
    const topItems = data?.top_items ?? []
    const hourly = data?.hourly_trend ?? []
    const recentOrders = data?.recent_orders ?? []

    const getTrend = (cur: number, prev: number) => {
        if (!prev) return 0
        return Math.round(((cur - prev) / prev) * 100)
    }

    const hour = new Date().getHours()
    const greeting = hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 18 ? 'Selamat Sore' : 'Selamat Malam'

    return (
        <div className="p-6 space-y-6 max-w-[1400px] mx-auto">

            {/* ── GREETING BAR ── */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 mb-0.5">{greeting}, 👋</p>
                    <h2 className="text-xl font-black text-slate-900">{user?.name?.split(' ')[0] || 'Owner'} — Ringkasan Hari Ini</h2>
                </div>
                <div className="flex items-center gap-2 bg-white border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[12px] font-bold text-slate-700">Live · {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                </div>
            </div>

            {/* ── KPI CARDS — 4 kolom ── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    label="Pendapatan Hari Ini"
                    value={formatK(today.revenue ?? 0)}
                    sub={`Bulan ini: ${formatK(data?.month?.revenue ?? 0)}`}
                    icon={TrendingUp}
                    trend={getTrend(today.revenue, yesterday.revenue)}
                    accent="#6366f1"
                />
                <StatCard
                    label="Pesanan Hari Ini"
                    value={String(today.orders ?? 0)}
                    sub={`Kemarin: ${yesterday.orders ?? 0} pesanan`}
                    icon={ShoppingBag}
                    trend={getTrend(today.orders, yesterday.orders)}
                    accent="#10b981"
                />
                <StatCard
                    label="Laba Bersih"
                    value={formatK(today.profit ?? 0)}
                    sub={`Bulan ini: ${formatK(data?.month?.profit ?? 0)}`}
                    icon={Wallet}
                    accent="#f59e0b"
                />
                <StatCard
                    label="Stok Menipis"
                    value={`${data?.inventory?.low_stock_count ?? 0} item`}
                    sub="Perlu restock segera"
                    icon={AlertTriangle}
                    accent={data?.inventory?.low_stock_count > 0 ? '#ef4444' : '#94a3b8'}
                />
            </div>

            {/* ── CHARTS ROW ── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

                {/* Revenue Area Chart */}
                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h3 className="text-[14px] font-black text-slate-900">Tren Pendapatan</h3>
                            <p className="text-[11px] text-slate-400 font-medium mt-0.5">7 hari terakhir</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <div className="w-2 h-2 rounded-full bg-indigo-500" />
                            Revenue
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={chart} margin={{ top: 4, right: 0, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.12} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" axisLine={false} tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 600, fill: '#94a3b8' }} dy={8} />
                            <YAxis axisLine={false} tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 600, fill: '#94a3b8' }}
                                tickFormatter={v => formatK(v)} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: '10px 14px', fontSize: '12px' }}
                                formatter={(v: any) => [formatRp(v), 'Pendapatan']}
                                labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}
                            />
                            <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#gradRev)" strokeWidth={3} dot={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Hourly Sales Bar */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-1">
                        <Clock size={14} className="text-indigo-400" />
                        <h3 className="text-[14px] font-black text-white">Jam Sibuk</h3>
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-4">Pola transaksi hari ini</p>
                    <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={hourly.length > 0 ? hourly : [{hour:'08',count:8},{hour:'12',count:45},{hour:'14',count:32},{hour:'19',count:61}]} barSize={20}>
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                {(hourly.length > 0 ? hourly : Array(4).fill({})).map((_: any, i: number, arr: any[]) => (
                                    <Cell key={i} fill={i === arr.length - 1 ? '#818cf8' : '#1e293b'} />
                                ))}
                            </Bar>
                            <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#475569' }} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                                content={({ active, payload }) => {
                                    if (active && payload?.length) return (
                                        <div className="bg-indigo-600 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg shadow-lg">
                                            {payload[0].value} pesanan
                                        </div>
                                    )
                                    return null
                                }}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-3 bg-slate-800/80 rounded-xl p-3 border border-slate-700/50">
                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Prediksi jam ramai</p>
                        <p className="text-[12px] font-bold text-indigo-300 mt-1">Pukul 19:00 – 21:00 WIB</p>
                    </div>
                </div>
            </div>

            {/* ── BOTTOM ROW — Top Products + Shortcuts + Recent Orders ── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 pb-4">

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-5">
                    <h3 className="text-[14px] font-black text-slate-900 mb-4">⚡ Pintasan Cepat</h3>
                    <div className="grid grid-cols-2 gap-2.5">
                        {[
                            { label: 'Tambah Menu', icon: ChefHat, to: '/menu', color: '#6366f1' },
                            { label: 'Lihat Pesanan', icon: ShoppingBag, to: '/orders', color: '#10b981' },
                            { label: 'Stok Produk', icon: Package, to: '/inventory', color: '#f59e0b' },
                            { label: 'Data Pelanggan', icon: Users, to: '/customers', color: '#06b6d4' },
                            { label: 'Buat Promo', icon: Zap, to: '/promotions', color: '#ec4899' },
                            { label: 'Laporan', icon: CreditCard, to: '/transactions', color: '#8b5cf6' },
                        ].map(item => (
                            <button
                                key={item.to}
                                onClick={() => navigate(item.to)}
                                className="flex flex-col items-start gap-2 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all text-left group"
                            >
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${item.color}18` }}>
                                    <item.icon size={14} style={{ color: item.color }} />
                                </div>
                                <p className="text-[11px] font-bold text-slate-700 group-hover:text-slate-900 leading-tight">{item.label}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Top Items */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[14px] font-black text-slate-900">🏆 Menu Terlaris</h3>
                        <span className="text-[10px] text-slate-400 font-medium">Hari Ini</span>
                    </div>
                    {topItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-slate-300">
                            <ShoppingBag size={32} className="mb-3 opacity-40" />
                            <p className="text-[12px] font-medium">Belum ada data penjualan</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {topItems.slice(0, 5).map((item: any, idx: number) => {
                                const max = topItems[0]?.total_sold || 1
                                const pct = Math.round((item.total_sold / max) * 100)
                                const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4']
                                return (
                                    <div key={idx} className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-slate-300 w-4 text-center">{idx + 1}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="text-[12px] font-bold text-slate-800 truncate">{item.name}</p>
                                                <span className="text-[10px] font-black ml-2 shrink-0" style={{ color: colors[idx] }}>{item.total_sold}x</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: colors[idx] }} />
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[14px] font-black text-slate-900">Pesanan Terbaru</h3>
                        <button
                            onClick={() => navigate('/transactions')}
                            className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                        >
                            Semua <ArrowRight size={12} />
                        </button>
                    </div>
                    {recentOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-slate-300">
                            <Clock size={32} className="mb-3 opacity-40" />
                            <p className="text-[12px] font-medium">Belum ada pesanan hari ini</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {recentOrders.slice(0, 5).map((order: any) => {
                                const s = STATUS_COLORS[order.status] ?? STATUS_COLORS.created
                                return (
                                    <div
                                        key={order.id}
                                        onClick={() => navigate('/transactions')}
                                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-[11px] font-black text-indigo-600 shrink-0">
                                            #{order.order_number?.slice(-3) || '---'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[12px] font-bold text-slate-800 truncate">
                                                {order.customer?.name || 'Tamu'}
                                            </p>
                                            <p className="text-[11px] font-semibold text-slate-400">{formatRp(order.grand_total)}</p>
                                        </div>
                                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${s.bg} ${s.text}`}>
                                            {s.label}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
