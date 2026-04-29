import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useCartStore } from '../store/cartStore'
import toast from 'react-hot-toast'
import { Phone, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react'

type Step = 'phone' | 'otp'

export default function OtpPage() {
  const { merchantSlug, tableToken } = useParams<{ merchantSlug: string; tableToken: string }>()
  const navigate = useNavigate()
  const { merchantName, brandColor, tableNumber, bannerUrl, merchantId } = useCartStore()
  const primaryColor = brandColor || '#00AA5B'

  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.replace(/\D/g, '').match(/^0?8\d{8,11}$/)) {
      toast.error('Format nomor salah. Contoh: 08123...')
      return
    }
    if (!merchantId) {
      toast.error('Informasi merchant tidak ditemukan. Scan QR ulang.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/customer/otp/send', { phone_number: phone, merchant_id: merchantId })
      setStep('otp')
      setCountdown(60)
      // In dev mode, show OTP in toast for convenience
      if (res.data?.dev_otp) toast.success(`💬 Dev OTP: ${res.data.dev_otp}`, { duration: 10000 })
      else toast.success('💬 Cek WhatsApp-mu!')
      setTimeout(() => inputRefs.current[0]?.focus(), 400)
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Aduh, gagal kirim OTP.')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (idx: number, val: string) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    
    // Auto focus next
    if (val && idx < 5) inputRefs.current[idx + 1]?.focus()
    // Auto verify
    if (next.every(v => v) && !next.includes('')) {
      verifyOtp(next.join(''))
    }
  }

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    }
  }

  const verifyOtp = async (code: string) => {
    setLoading(true)
    try {
      const { data } = await api.post('/customer/otp/verify', { 
        phone_number: phone, 
        merchant_id: merchantId,
        otp_code: code 
      })
      sessionStorage.setItem('customer_token', data.customer_token)
      sessionStorage.setItem('customer_name', data.customer?.name ?? phone)
      toast.success('Mantap, berhasil masuk! 🎉')
      const returnTo = sessionStorage.getItem('otp_return_to')
      sessionStorage.removeItem('otp_return_to')
      navigate(returnTo || `/${merchantSlug}/${tableToken}/menu`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Yah, kode OTP salah.')
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setLoading(true)
    try {
      const res = await api.post('/customer/otp/send', { phone_number: phone, merchant_id: merchantId })
      if (res.data?.dev_otp) toast.success(`Kode baru: ${res.data.dev_otp}`, { duration: 10000 })
      else toast.success('Kode OTP baru meluncur! 🚀')
      setCountdown(60)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch { 
      toast.error('Gagal kirim ulang. Coba lagi nanti.') 
    } finally { 
      setLoading(false) 
    }
  }

  const handleSkip = () => {
    sessionStorage.setItem('customer_token', 'dev-skip-token')
    const returnTo = sessionStorage.getItem('otp_return_to')
    sessionStorage.removeItem('otp_return_to')
    navigate(returnTo || `/${merchantSlug}/${tableToken}/menu`, { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden fade-in" style={{ '--brand': primaryColor } as any}>
      
      {/* FULL SCREEN BACKGROUND */}
      <div className="absolute inset-0 z-0 bg-slate-900"
           style={
              bannerUrl 
              ? { backgroundImage: `url(${bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
              : { background: `linear-gradient(135deg, ${primaryColor} 0%, #000000 100%)` }
           }>
         <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />
         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
      </div>

      {/* ── CONTENT GLASS CARD ── */}
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-2xl rounded-[2.5rem] p-7 shadow-2xl relative z-20 flex flex-col slide-up overflow-hidden border border-white/50" style={{ animationDelay: '0.1s' }}>
        
        {/* Floating details header over the card */}
        <div className="flex flex-col items-center text-center mb-8 border-b border-slate-100 pb-6 relative">
           <div className="w-16 h-16 rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-50 flex items-center justify-center text-3xl mb-4 pop-in">
             🍽️
           </div>
           <h1 className="text-slate-900 text-xl font-black tracking-tight">{merchantName || 'Selamat Datang'}</h1>
           <p className="font-bold text-xs mt-1" style={{ color: primaryColor }}>📍 Meja {tableNumber}</p>
        </div>
        
        {step === 'phone' ? (
          <div className="flex-1 flex flex-col fade-in">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">Minta Nomor HP Dong</h2>
            <p className="text-slate-500 text-sm mt-2 mb-8 font-medium leading-relaxed max-w-[260px]">
              Biar gampang ngabarin kalau pesanannya udah mateng. Nomornya aman!
            </p>
            
            <form onSubmit={handleSendOtp} className="flex-1 flex flex-col">
              <div className="group">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1 group-focus-within:text-slate-800 transition-colors">Nomor HP Kamu</label>
                <div className="flex items-center bg-slate-50 rounded-2xl border-2 border-slate-100 focus-within:bg-white focus-within:border-current focus-within:shadow-md transition-all overflow-hidden"
                     style={{ color: primaryColor }}>
                  <div className="pl-4 pr-3 py-4 flex items-center gap-2 border-r border-slate-200">
                     <span className="text-xl">🇮🇩</span>
                     <span className="font-bold text-slate-600">+62</span>
                  </div>
                  <input
                    type="tel" value={phone} 
                    onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} // only numbers
                    placeholder="81234567890" autoComplete="tel" required
                    className="flex-1 px-4 py-4 w-full bg-transparent text-slate-900 text-lg font-bold focus:outline-none placeholder-slate-300"
                  />
                </div>
              </div>

              <div className="mt-auto pt-8">
                <button type="submit" disabled={loading || !phone}
                  className="w-full py-4 rounded-2xl text-white font-black text-base shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 group"
                  style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}e6 100%)` }}>
                  {loading ? (
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>Login Sekarang <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></>
                  )}
                </button>

                <button onClick={handleSkip} type="button"
                  className="mt-6 w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors active:scale-95">
                  Lewati, ntar aja deh (buat dev)
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col px-1 fade-in">
             <div className="mb-8">
               <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">Cek WhatsApp Kamu</h2>
               <p className="text-slate-500 text-sm mt-3 font-medium leading-relaxed max-w-[280px]">
                 Kode rahasia udah meluncur ke <span className="font-black text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded ml-1">{phone}</span>.<br/>
                 Bukan nomor kamu? <button className="font-bold underline underline-offset-2 mt-1 decoration-dashed active:opacity-50" style={{ color: primaryColor }} onClick={() => { setStep('phone'); setOtp(['','','','','','']) }}>Yuk ganti</button>
               </p>
             </div>

            {/* OTP Boxes Gojek Style (Large) */}
            <div className="flex justify-between gap-2 mb-10">
              {otp.map((v, i) => (
                <input
                  key={i}
                  ref={el => { inputRefs.current[i] = el }}
                  type="text" inputMode="numeric" maxLength={1} value={v}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  onFocus={e => e.target.select()}
                  className={`w-[14%] aspect-[3/4] text-center text-3xl font-black rounded-2xl border-2 focus:outline-none transition-all duration-200 card-press
                     ${v ? 'border-current bg-opacity-10 shadow-md transform -translate-y-1' : 'border-slate-100 bg-slate-50 focus:bg-white focus:-translate-y-1'}`}
                  style={v ? { borderColor: primaryColor, backgroundColor: `${primaryColor}15`, color: primaryColor } : { color: primaryColor, borderColor: 'transparent' }}
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            <div className="mt-auto self-center text-center">
               {loading ? (
                 <div className="w-8 h-8 mx-auto border-4 border-slate-200 border-t-current rounded-full animate-spin" style={{ color: primaryColor }} />
               ) : countdown > 0 ? (
                 <p className="text-slate-400 font-semibold flex items-center gap-2 justify-center bg-slate-50 py-2 px-4 rounded-full border border-slate-100">
                   <ShieldCheck size={16} /> Belum terima? Tunggu {countdown}s
                 </p>
               ) : (
                 <button onClick={handleResend} disabled={loading} 
                         className="flex items-center gap-2 mx-auto font-black text-sm px-6 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors active:scale-95 border border-slate-200"
                         style={{ color: primaryColor }}>
                   <RefreshCw size={16} /> Kirim Ulang Kode
                 </button>
               )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
