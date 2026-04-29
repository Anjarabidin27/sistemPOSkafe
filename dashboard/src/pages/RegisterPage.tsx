import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { 
  ShoppingBag, 
  Mail, 
  Lock, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft,
  Loader2, 
  CheckCircle2,
  Store,
  Phone,
  Zap,
  Globe,
  Star
} from 'lucide-react'

export default function RegisterPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore(s => s.setAuth)

    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        merchant_name: '',
        phone: '',
    })

    const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        if (form.password !== form.password_confirmation) {
            toast.error('Konfirmasi password tidak cocok.')
            return
        }

        setLoading(true)
        try {
            const { data } = await api.post('/auth/register', form)
            setAuth(data.token, data.user)
            toast.success('Pendaftaran berhasil! Selamat datang di ekosistem Smart POS.', {
                icon: '🚀',
                style: { borderRadius: '24px', background: '#0f172a', color: '#fff', fontSize: '14px', fontWeight: 'bold' }
            })
            navigate('/dashboard')
        } catch (err: any) {
            const msg = err.response?.data?.message ?? 'Gagal mendaftar. Silakan coba lagi.'
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-['Outfit'] overflow-hidden relative">
            
            {/* Soft UI Background Decor */}
            <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-indigo-50/50 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-blue-50/50 rounded-full blur-[120px] pointer-events-none" />

            {/* Main Premium Floating Card */}
            <div className="w-full max-w-[1000px] flex flex-col md:flex-row bg-white/60 backdrop-blur-2xl rounded-[3.5rem] border border-white/80 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.06)] overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-700">
                
                {/* Visual Sidebar: The "Inspiration" side */}
                <div className="hidden md:flex md:w-[42%] bg-indigo-600 p-12 flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl transition-transform duration-1000 group-hover:scale-110" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400 rounded-full -ml-32 -mb-32 blur-3xl opacity-30" />
                    
                    <div className="relative z-10">
                        <Link to="/login" className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full mb-12 hover:bg-white/20 transition-all">
                             <ArrowLeft size={14} className="text-white" />
                             <span className="text-[10px] font-black uppercase tracking-widest text-white">Ke Portal Login</span>
                        </Link>
                        
                        <h2 className="text-4xl font-black text-white leading-[1.15] mb-8 italic">
                          Start your <span className="text-indigo-100 underline decoration-indigo-300 decoration-wavy decoration-2 underline-offset-8">Legacy</span> here.
                        </h2>

                        <div className="space-y-6">
                            <div className="flex gap-4 items-center">
                                <div className="p-3 bg-white/10 rounded-2xl text-white"><Star size={20} fill="currentColor" /></div>
                                <div>
                                   <p className="text-white font-bold text-sm tracking-tight italic text-lg uppercase">#1 Integrated POS</p>
                                   <p className="text-indigo-100 text-[12px] opacity-70">Sistem terintegrasi untuk bisnis masa kini.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10">
                         <div className="p-6 bg-indigo-700/40 rounded-3xl border border-white/10 backdrop-blur-md">
                             <div className="flex gap-1 mb-4">
                                 {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="#fff" className="text-indigo-400" />)}
                             </div>
                             <p className="text-white text-sm font-medium leading-relaxed italic opacity-90 mb-6">"Dashboard-nya bersih, fiturnya komplit, dan sangat intuitif. Sangat premium!"</p>
                             <div className="flex items-center gap-3">
                                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica" alt="user" className="w-10 h-10 rounded-full bg-slate-200" />
                                 <p className="text-xs font-bold text-white uppercase tracking-widest">Elena Joy / CEO OF JOY COFFEE</p>
                             </div>
                         </div>
                    </div>
                </div>

                {/* Main Registration Content */}
                <div className="flex-1 p-8 sm:p-14 lg:p-20 relative bg-white/40 overflow-y-auto max-h-[90vh]">
                    
                    {/* Header with Custom Human-centric Message */}
                    <div className="mb-10 lg:hidden flex items-center gap-2 text-indigo-600">
                         <ShoppingBag size={24} />
                         <span className="font-black text-lg">Smart POS</span>
                    </div>

                    <div className="mb-12">
                         <div className="flex items-center gap-2 mb-4">
                             <div className={`h-1 rounded-full transition-all duration-700 ${step === 1 ? 'w-10 bg-indigo-600' : 'w-4 bg-emerald-500'}`} />
                             <div className={`h-1 rounded-full transition-all duration-700 ${step === 2 ? 'w-10 bg-indigo-600' : 'w-4 bg-slate-200'}`} />
                         </div>
                         <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Expand with us</h1>
                         <p className="text-slate-500 font-medium leading-relaxed">Bergabung dalam ekosistem bisnis modern dalam 60 detik.</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                        {step === 1 ? (
                            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                                <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Personal Identity</label>
                                    <input type="text" value={form.name} onChange={e => set('name', e.target.value)} required
                                      placeholder="Nama Lengkap Anda"
                                      className="w-full px-6 py-4.5 rounded-3xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 focus:outline-none transition-all duration-300 font-semibold text-slate-800" />
                                </div>

                                <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Email Business</label>
                                    <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required
                                      placeholder="nama@restoran.id"
                                      className="w-full px-6 py-4.5 rounded-3xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 focus:outline-none transition-all duration-300 font-semibold text-slate-800" />
                                </div>

                                <div className="space-y-1.5 focus-within:translate-x-1 transition-transform text-lg italic">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 font-mono">Mobile (WA)</label>
                                    <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} required
                                      placeholder="0812..."
                                      className="w-full px-6 py-4.5 rounded-3xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 focus:outline-none transition-all duration-300 font-semibold text-slate-800" />
                                </div>

                                <button type="button" onClick={() => (form.name && form.email && form.phone) ? setStep(2) : toast.error('Mohon isi semua data ya.')}
                                    className="w-full py-5 rounded-3xl bg-slate-950 hover:bg-indigo-600 text-white font-black text-sm uppercase tracking-[0.3em] transition-all transform active:scale-[0.97] shadow-2xl shadow-slate-100 flex items-center justify-center gap-3 group">
                                    Lanjut Langkah Terakhir <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 italic">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">The Brand Name</label>
                                    <input type="text" value={form.merchant_name} onChange={e => set('merchant_name', e.target.value)} required
                                      placeholder="Contoh: Kopi Malabar"
                                      className="w-full px-6 py-4.5 rounded-3xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 focus:outline-none transition-all duration-300 font-semibold text-slate-800" />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                     <div className="space-y-1.5">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Pass Key</label>
                                        <input type="password" value={form.password} onChange={e => set('password', e.target.value)} required minLength={8}
                                            placeholder="••••••••"
                                            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Confirm</label>
                                        <input type="password" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} required
                                            placeholder="••••••••"
                                            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm" />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={() => setStep(1)}
                                        className="px-6 py-5 rounded-3xl border border-slate-100 text-slate-400 hover:bg-slate-50 transition-all">
                                        <ArrowLeft size={20} />
                                    </button>
                                    <button type="submit" disabled={loading}
                                        className="flex-1 py-5 rounded-3xl bg-slate-950 hover:bg-indigo-600 text-white font-black text-sm uppercase tracking-[0.3em] transition-all transform active:scale-[0.97] shadow-2xl shadow-slate-100 flex items-center justify-center gap-3 overflow-hidden relative group">
                                        {loading ? <Loader2 size={24} className="animate-spin" /> : 'Selesaikan Pendaftaran'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>

                    <div className="mt-12 text-center">
                         <p className="text-slate-500 font-bold text-sm tracking-tight text-lg italic">
                            Sudah memiliki node? {' '}
                            <Link to="/login" className="text-indigo-600 hover:text-indigo-800 underline decoration-indigo-200 underline-offset-8 decoration-2 ornament transition-all">Masuk Kembali</Link>
                         </p>
                    </div>
                </div>

            </div>
        </div>
    )
}
