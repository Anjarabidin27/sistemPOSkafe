import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import {
    LayoutDashboard, UtensilsCrossed, LayoutGrid,
    Tag, Users, ShoppingCart, ClipboardList, LogOut, ShoppingBag,
    Building, Settings, Package, Wallet, CreditCard, Store,
    ChevronLeft, ChevronRight, Bell, Search, Globe
} from 'lucide-react'

const ownerNav = [
    { group: 'Utama', items: [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/transactions', icon: CreditCard, label: 'Transaksi' },
    ]},
    { group: 'Operasional', items: [
        { to: '/menu', icon: UtensilsCrossed, label: 'Menu & Produk' },
        { to: '/inventory', icon: Package, label: 'Inventori' },
        { to: '/tables', icon: LayoutGrid, label: 'Meja & QR' },
        { to: '/orders', icon: ClipboardList, label: 'Antrean Pesanan' },
    ]},
    { group: 'Bisnis', items: [
        { to: '/customers', icon: Users, label: 'Pelanggan' },
        { to: '/promotions', icon: Tag, label: 'Promosi' },
        { to: '/expenses', icon: Wallet, label: 'Pengeluaran' },
    ]},
    { group: 'Pengaturan', items: [
        { to: '/kasirs', icon: ShoppingBag, label: 'Akun Kasir' },
        { to: '/outlets', icon: Store, label: 'Outlet' },
        { to: '/settings', icon: Settings, label: 'Pengaturan' },
    ]},
]

const kasirNav = [
    { group: 'Kasir', items: [
        { to: '/pos', icon: ShoppingCart, label: 'POS' },
        { to: '/orders', icon: ClipboardList, label: 'Antrean Pesanan' },
        { to: '/shift', icon: Wallet, label: 'Laci Kasir' },
    ]},
]

const superAdminNav = [
    { group: 'Super Admin', items: [
        { to: '/super-admin', icon: Building, label: 'Merchant' },
        { to: '/super-admin/pricing', icon: Settings, label: 'Harga Platform' },
        { to: '/super-admin/landing-page', icon: Globe, label: 'Atur Landing Page' },
    ]},
]

const PAGE_TITLES: Record<string, string> = {
    '/dashboard': 'Dashboard', '/menu': 'Menu & Produk', '/inventory': 'Inventori',
    '/expenses': 'Pengeluaran', '/transactions': 'Transaksi', '/customers': 'Pelanggan',
    '/tables': 'Meja & QR', '/promotions': 'Promosi', '/kasirs': 'Akun Kasir',
    '/outlets': 'Outlet', '/settings': 'Pengaturan', '/pos': 'POS Kasir',
    '/orders': 'Antrean Pesanan', '/shift': 'Laci Kasir',
    '/super-admin': 'Super Admin', '/super-admin/pricing': 'Harga Platform',
    '/super-admin/landing-page': 'Atur Landing Page',
}

export default function DashboardLayout() {
    const { user, logout } = useAuthStore()
    const navigate = useNavigate()
    const location = useLocation()
    const [collapsed, setCollapsed] = useState(false)
    const [newOrderCount, setNewOrderCount] = useState(0)

    const navGroups = user?.role === 'super_admin' ? superAdminNav
        : user?.role === 'kasir' ? kasirNav : ownerNav

    // Kasir guard: jangan biarkan kasir di halaman owner
    useEffect(() => {
        if (user?.role === 'kasir' && location.pathname === '/dashboard') {
            navigate('/pos', { replace: true })
        }
    }, [user, location.pathname])

    // Poll antrean pesanan baru untuk badge notifikasi
    useEffect(() => {
        if (!user || user.role === 'super_admin') return
        const poll = () => {
            api.get('/orders?active_only=true&per_page=50')
                .then(r => {
                    const orders = r.data?.data ?? []
                    const newOnes = orders.filter((o: any) => o.status === 'created').length
                    setNewOrderCount(newOnes)
                })
                .catch(() => {})
        }
        poll()
        const t = setInterval(poll, 10000)
        return () => clearInterval(t)
    }, [user])

    const handleLogout = async () => {
        try { await api.post('/auth/logout') } catch (_) { }
        logout(); navigate('/login')
        toast.success('Berhasil logout.')
    }

    const currentTitle = PAGE_TITLES[location.pathname] || 'Smart POS'
    const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

    return (
        <div className="flex h-screen bg-[#F8F9FC] font-sans overflow-hidden">

            {/* ═══ SIDEBAR ═══════════════════════════════════════════════════ */}
            <aside className={`${collapsed ? 'w-[68px]' : 'w-[240px]'} flex flex-col bg-white border-r border-slate-200/60 transition-all duration-200 shrink-0 relative z-30 shadow-[2px_0_12px_rgba(0,0,0,0.04)]`}>
                
                {/* Logo area */}
                <div className={`flex items-center ${collapsed ? 'justify-center px-3' : 'gap-3 px-5'} py-5 border-b border-slate-100`}>
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200">
                        <ShoppingBag size={16} className="text-white" />
                    </div>
                    {!collapsed && (
                        <div>
                            <p className="text-[13px] font-black text-slate-900 leading-none">Smart POS</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">{user?.merchant?.name || 'Platform'}</p>
                        </div>
                    )}
                </div>

                {/* Nav groups */}
                <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5 scrollbar-hide">
                    {navGroups.map(group => (
                        <div key={group.group} className="mb-1">
                            {!collapsed && (
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.12em] px-2 py-2 mt-2">
                                    {group.group}
                                </p>
                            )}
                            {group.items.map(({ to, icon: Icon, label }) => (
                                <NavLink
                                    key={to} to={to}
                                    end={to === '/super-admin' || to === '/dashboard'}
                                    className={({ isActive }) =>
                                        `flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all mb-0.5 relative group ${
                                            isActive
                                                ? 'bg-indigo-50 text-indigo-700 font-bold'
                                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {isActive && (
                                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-r-full" />
                                            )}
                                            <Icon size={16} className="shrink-0" />
                                            {!collapsed && (
                                                <span className="flex-1 flex items-center justify-between">
                                                    {label}
                                                    {to === '/orders' && newOrderCount > 0 && (
                                                        <span className="ml-1 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center px-1 animate-pulse">
                                                            {newOrderCount}
                                                        </span>
                                                    )}
                                                </span>
                                            )}
                                            {collapsed && (
                                                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl transition-opacity">
                                                    {label}
                                                    {to === '/orders' && newOrderCount > 0 && (
                                                        <span className="ml-1.5 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{newOrderCount}</span>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>

                {/* User + Logout */}
                <div className="border-t border-slate-100 p-2.5">
                    {!collapsed && (
                        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-1 bg-slate-50">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-[10px] font-black text-white shrink-0">
                                {initials}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-bold text-slate-800 truncate">{user?.name}</p>
                                <p className="text-[10px] text-slate-400 capitalize">{user?.role?.replace('_', ' ')}</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'} px-3 py-2.5 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-[13px] font-semibold w-full transition-colors`}
                    >
                        <LogOut size={15} />
                        {!collapsed && 'Keluar'}
                    </button>
                </div>

                {/* Collapse toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all z-10 text-slate-500 hover:text-slate-800"
                >
                    {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
                </button>
            </aside>

            {/* ═══ MAIN CONTENT AREA ══════════════════════════════════════════ */}
            <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Top Bar */}
                <header className="h-[60px] bg-white border-b border-slate-200/60 px-6 flex items-center justify-between shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center gap-3">
                        <h1 className="text-[15px] font-black text-slate-900">{currentTitle}</h1>
                        <span className="text-slate-300 text-xs">·</span>
                        <span className="text-[11px] text-slate-400 font-medium">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5">
                            <Search size={13} className="text-slate-400" />
                            <input
                                placeholder="Cari apapun..."
                                className="text-[12px] bg-transparent text-slate-700 placeholder-slate-400 focus:outline-none w-36"
                            />
                        </div>
                        <button className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                            <Bell size={16} />
                            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full" />
                        </button>
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-[10px] font-black text-white">
                            {initials}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-auto bg-[#F8F9FC]">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
