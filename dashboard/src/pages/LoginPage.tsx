import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { 
  Coffee, 
  ChevronRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  ShoppingCart,
  Database,
  ArrowRight,
  Loader2,
  CheckCircle,
  Zap,
  ShieldCheck,
  MousePointer2
} from 'lucide-react'

export default function LoginPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore(s => s.setAuth)
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading] = useState(false)
    const [role, setRole] = useState<'owner' | 'kasir' | 'admin'>('owner')

    const roles = {
        owner: {
            title: 'Kontrol Owner',
            email: 'owner@kafebudi.id',
            desc: 'Pantau omset & stok produk.',
            icon: <LayoutDashboard size={20} />,
            color: 'bg-indigo-600',
            glow: 'shadow-indigo-500/20'
        },
        kasir: {
            title: 'POS Kasir',
            email: 'kasir@kafebudi.id',
            desc: 'Transaksi cepat & antrean.',
            icon: <ShoppingCart size={20} />,
            color: 'bg-emerald-600',
            glow: 'shadow-emerald-500/20'
        },
        admin: {
            title: 'Infrastruktur',
            email: 'admin@smartpos.id',
            desc: 'Pengaturan platform global.',
            icon: <Database size={20} />,
            color: 'bg-fuchsia-600',
            glow: 'shadow-fuchsia-500/20'
        }
    }

    const selectRole = (r: keyof typeof roles) => {
        setRole(r)
        setForm({ email: roles[r].email, password: 'password' })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const { data } = await api.post('/auth/login', form)
            setAuth(data.token, data.user)
            toast.success(`Akses disetujui. Selamat datang kembali!`)
            if (data.user.role === 'super_admin') navigate('/super-admin')
            else if (data.user.role === 'kasir') navigate('/pos')
            else navigate('/dashboard')
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Gagal masuk. Periksa email & password.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen w-screen bg-slate-50 flex items-center justify-center p-4 lg:p-8 font-['Outfit'] overflow-y-auto selection:bg-slate-900 selection:text-white">
            
            {/* INOVASI : Zero Scroll Viewport Design */}
            <div className="w-full max-w-[1100px] h-auto lg:h-[680px] flex flex-col lg:flex-row bg-white rounded-[2.5rem] shadow-[0_32px_128px_-32px_rgba(0,0,0,0.12)] border border-white overflow-hidden relative my-6 lg:my-0">
                
                {/* Visual HUD (Side) - Fixed Height constraints */}
                <div className="hidden lg:flex lg:w-[40%] bg-slate-950 p-10 flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_0%_0%,#1e1b4b_0%,transparent_50%)] opacity-40" />
                    
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-10 group cursor-default">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center rotate-3 group-hover:rotate-12 transition-transform shadow-xl">
                                 <Coffee className="text-slate-950" size={24} />
                             </div>
                             <span className="text-xl font-black text-white tracking-tight uppercase">Smart POS</span>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-4xl font-black text-white leading-tight tracking-tight italic">
                               Manajemen <br /> <span className="text-slate-400">Lebih Mudah.</span>
                            </h2>
                            <div className="space-y-4">
                                <div className="flex gap-4 items-center group">
                                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white"><Zap size={16} /></div>
                                    <p className="text-slate-400 text-sm font-medium">Sinkronisasi Awan Otomatis</p>
                                </div>
                                <div className="flex gap-4 items-center group">
                                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white"><ShieldCheck size={16} /></div>
                                    <p className="text-slate-400 text-sm font-medium">Keamanan Tingkat Enterprise</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Role Selection HUD - Compact */}
                    <div className="relative z-10 space-y-3">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] ml-1">PILIH AKUN DEMO</p>
                        <div className="space-y-2">
                             {(['owner', 'kasir', 'admin'] as const).map(r => (
                                 <button key={r} onClick={() => selectRole(r)}
                                    className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all duration-300 ${role === r ? 'bg-white/10 border-white/20 shadow-xl' : 'border-transparent hover:bg-white/5 opacity-50 hover:opacity-100'}`}>
                                    <div className="flex items-center gap-3 text-left">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${roles[r].color}`}>
                                             {roles[r].icon}
                                        </div>
                                        <div>
                                            <h5 className="text-white text-xs font-bold uppercase tracking-wider">{roles[r].title}</h5>
                                            <p className="text-slate-500 text-[10px]">{roles[r].desc}</p>
                                        </div>
                                    </div>
                                    {role === r && <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                                 </button>
                             ))}
                        </div>
                    </div>
                </div>

                {/* Main Interaction Form - Optimized vertical spacing */}
                <div className="flex-1 p-6 sm:p-10 lg:p-14 flex flex-col justify-center relative bg-white overflow-hidden lg:max-h-full">
                    <div className="mb-6 lg:mb-8">
                        <div className="flex items-center gap-2 mb-2 lg:hidden">
                             <Coffee className="text-slate-950" size={20} />
                             <span className="font-black">SMART POS</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-1 tracking-tight">Portal Masuk</h3>
                        <p className="text-slate-400 font-medium text-sm">Masuk untuk mengelola operasional hari ini.</p>
                    </div>

                    {/* Mobile-only Quick Account Select */}
                    <div className="lg:hidden mb-6 bg-slate-50/50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2.5 ml-1 text-center">Pilih Akun Demo (Ketuk Cepat)</p>
                        <div className="grid grid-cols-3 gap-2">
                             {(['owner', 'kasir', 'admin'] as const).map(r => (
                                 <button key={r} type="button" onClick={() => selectRole(r)}
                                    className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all duration-300 active:scale-95 ${
                                        role === r 
                                        ? 'bg-slate-950 border-slate-950 text-white shadow-md' 
                                        : 'border-slate-200/60 bg-white text-slate-600 hover:bg-slate-50'
                                    }`}>
                                    <div className={`p-1.5 rounded-lg ${role === r ? 'bg-white/20 text-white' : `${roles[r].color} text-white`}`}>
                                         {roles[r].icon}
                                    </div>
                                    <span className="text-[9px] font-black uppercase tracking-wider">{r}</span>
                                 </button>
                             ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 animate-in slide-in-from-right-4 duration-700">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Alamat Email Terdaftar</label>
                            <input
                                type="email" required
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                                placeholder="nama@merchant.id"
                                className="w-full px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300 font-bold text-slate-800 text-sm sm:text-base"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center ml-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Kata Sandi Keamanan</label>
                                <button type="button" className="text-[10px] font-black text-slate-300 hover:text-slate-950 transition-colors uppercase tracking-[0.1em]">Lupa Kata Sandi?</button>
                            </div>
                            <div className="relative group">
                                <input
                                    type={showPass ? 'text' : 'password'} required
                                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                                    placeholder="••••••••"
                                    className="w-full px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-slate-900 focus:outline-none transition-all duration-300 font-bold text-slate-800 pr-14 text-sm sm:text-base"
                                />
                                <button type="button" onClick={() => setShowPass(!showPass)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-950 transition-all">
                                    {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-4 sm:py-5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-[0.4em] transition-all transform active:scale-[0.98] shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 group relative overflow-hidden"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    <span>Masuk Sekarang</span>
                                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <Link to="/register" className="text-[12px] font-bold text-slate-400 hover:text-slate-950 flex items-center gap-2 group italic">
                             Belum bermitra? <span className="text-slate-950 group-hover:underline">Daftar Bisnis Baru</span> <ArrowRight size={14} />
                        </Link>
                        <div className="flex items-center gap-3">
                             <div className="flex items-center gap-1.5">
                                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">V2.4 Cloud</span>
                             </div>
                             <div className="w-px h-3 bg-slate-200" />
                             <CheckCircle size={10} className="text-slate-300" />
                        </div>
                    </div>
                </div>

                {/* INOVASI : Ambient Edge Accent */}
                <div className="absolute top-0 right-0 h-full w-1.5 bg-gradient-to-b from-indigo-500 via-emerald-500 to-fuchsia-500 opacity-20 hidden lg:block" />
            </div>

            {/* Corner Metadata - Total 0 scroll on 768px height and above */}
            <div className="fixed bottom-4 right-10 flex items-center gap-3 opacity-30 select-none pointer-events-none">
                 <MousePointer2 size={12} />
                 <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">Smart_POS_Industrial_Standard</span>
            </div>
        </div>
    )
}
