import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import { useNavigate } from 'react-router-dom'
import {
    Building2, Users, TrendingUp, ShoppingBag, Search,
    ChevronRight, ArrowUpRight, Globe, Clock, CheckCircle2, XCircle, AlertCircle
} from 'lucide-react'

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

const STATUS_META: Record<string, { label: string; bg: string; text: string; icon: any }> = {
    active:   { label: 'Aktif',    bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
    trial:    { label: 'Trial',    bg: 'bg-blue-50',    text: 'text-blue-700',    icon: Clock },
    inactive: { label: 'Nonaktif', bg: 'bg-slate-100',  text: 'text-slate-500',   icon: XCircle },
    expired:  { label: 'Expired',  bg: 'bg-rose-50',    text: 'text-rose-700',    icon: AlertCircle },
}

export default function SuperAdminPage() {
    const navigate = useNavigate()
    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('')

    const { data: metrics } = useQuery({
        queryKey: ['platform-metrics'],
        queryFn: () => api.get('/super-admin/metrics').then(r => r.data),
        refetchInterval: 60_000,
    })

    const { data: merchantsData, isLoading } = useQuery({
        queryKey: ['super-admin-merchants'],
        queryFn: () => api.get('/super-admin/merchants').then(r => r.data),
    })

    const m = metrics ?? {}
    const allMerchants: any[] = merchantsData?.data ?? []

    const filtered = allMerchants.filter(mer => {
        const matchSearch = !search || mer.name.toLowerCase().includes(search.toLowerCase()) || mer.email?.toLowerCase().includes(search.toLowerCase())
        const matchStatus = !filterStatus || mer.status === filterStatus
        return matchSearch && matchStatus
    })

    return (
        <div className="p-6 space-y-6">

            {/* ── HEADER ── */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[11px] font-semibold text-slate-400 mb-0.5">Platform Management</p>
                    <h1 className="text-xl font-black text-slate-900">Overview Semua Merchant</h1>
                </div>
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[12px] font-bold text-slate-600">Platform Online</span>
                </div>
            </div>

            {/* ── KPI CARDS ── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                    { label: 'Merchant Aktif',  value: m.active_merchants ?? 0,         icon: Building2,    accent: '#6366f1', sub: `${m.total_merchants ?? 0} total merchant` },
                    { label: 'Merchant Trial',  value: m.trial_merchants ?? 0,           icon: Clock,        accent: '#f59e0b', sub: 'Masa trial berjalan' },
                    { label: 'Order Bulan Ini', value: (m.mtd_orders ?? 0).toLocaleString('id-ID'), icon: ShoppingBag, accent: '#10b981', sub: 'Transaksi MTD' },
                    { label: 'MRR Platform',    value: formatRp(m.mrr ?? 0),            icon: TrendingUp,   accent: '#8b5cf6', sub: 'Monthly Recurring Revenue' },
                ].map(({ label, value, icon: Icon, accent, sub }) => (
                    <div key={label} className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}18` }}>
                                <Icon size={17} style={{ color: accent }} />
                            </div>
                            <ArrowUpRight size={14} className="text-slate-300" />
                        </div>
                        <p className="text-[11px] font-semibold text-slate-400 mb-1">{label}</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tight leading-none">{value}</p>
                        <p className="text-[11px] text-slate-400 mt-1.5">{sub}</p>
                    </div>
                ))}
            </div>

            {/* ── MERCHANT TABLE ── */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                {/* Table header + filters */}
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 flex-wrap">
                    <div>
                        <h2 className="text-[14px] font-black text-slate-900">Daftar Merchant</h2>
                        <p className="text-[11px] text-slate-400 mt-0.5">{filtered.length} dari {allMerchants.length} merchant</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2 flex-wrap">
                        {/* Search */}
                        <div className="relative">
                            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Cari merchant..."
                                className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 w-44"
                            />
                        </div>
                        {/* Status filter */}
                        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                            className="pl-3 pr-7 py-2 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 bg-white appearance-none">
                            <option value="">Semua Status</option>
                            <option value="active">✅ Aktif</option>
                            <option value="trial">🕐 Trial</option>
                            <option value="inactive">⚫ Nonaktif</option>
                            <option value="expired">🔴 Expired</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px]">
                        <thead>
                            <tr className="bg-slate-50/60 border-b border-slate-100">
                                <th className="px-5 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider">Merchant</th>
                                <th className="px-5 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-5 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider">Paket</th>
                                <th className="px-5 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Order</th>
                                <th className="px-5 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider">Slug</th>
                                <th className="px-5 py-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-[13px]">Memuat data...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-12">
                                    <p className="text-slate-400 text-[13px]">Tidak ada merchant ditemukan</p>
                                </td></tr>
                            ) : filtered.map((merchant: any) => {
                                const s = STATUS_META[merchant.status] ?? STATUS_META.inactive
                                const StatusIcon = s.icon
                                return (
                                    <tr key={merchant.id} className="group hover:bg-slate-50/60 transition-colors cursor-pointer" onClick={() => navigate(`/super-admin/merchants/${merchant.id}`)}>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-[12px] font-black text-white shrink-0">
                                                    {merchant.name?.charAt(0).toUpperCase() || 'M'}
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-bold text-slate-900">{merchant.name}</p>
                                                    <p className="text-[11px] text-slate-400">{merchant.email ?? '—'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black ${s.bg} ${s.text}`}>
                                                <StatusIcon size={10} />
                                                {s.label}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="text-[12px] font-semibold text-slate-600">
                                                {merchant.subscription?.plan?.name ?? <span className="text-slate-300">—</span>}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="text-[13px] font-black text-indigo-600">{(merchant.orders_count ?? 0).toLocaleString('id-ID')}</span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                                                <Globe size={11} />
                                                <code className="font-mono">{merchant.slug}</code>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex justify-end">
                                                <button className="opacity-0 group-hover:opacity-100 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[11px] font-bold transition-opacity hover:bg-indigo-100">
                                                    Detail <ChevronRight size={12} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── QUICK STATS BOTTOM ── */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Merchant Baru Bulan Ini', value: m.new_merchants_mtd ?? 0, emoji: '🆕' },
                    { label: 'Outlet Tambahan Aktif',   value: m.active_addons ?? 0,     emoji: '🏪' },
                    { label: 'Exp. Minggu Ini',         value: m.expiring_soon ?? 0,     emoji: '⏳' },
                ].map(item => (
                    <div key={item.label} className="bg-white rounded-2xl p-4 border border-slate-200/60 shadow-sm flex items-center gap-4">
                        <span className="text-2xl">{item.emoji}</span>
                        <div>
                            <p className="text-xl font-black text-slate-900">{item.value}</p>
                            <p className="text-[11px] text-slate-400 font-medium">{item.label}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
