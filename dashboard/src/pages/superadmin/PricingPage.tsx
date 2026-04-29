import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { CreditCard, Save, CheckCircle2, Zap, Rocket, Building2, Loader2 } from 'lucide-react'

interface Plan {
  id: string; name: string; slug: string; description: string; price: number
  features: string[]; is_active: boolean
}

const PLAN_ICONS: Record<string, any> = {
  lite: Zap,
  pro: Rocket,
  enterprise: Building2,
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

export default function PricingPage() {
  const qc = useQueryClient()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ price: 0, description: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => api.get('/super-admin/plans').then(r => r.data),
  })

  const plans: Plan[] = data?.plans ?? []

  const updateMutation = useMutation({
    mutationFn: (payload: any) => api.put(`/super-admin/plans/${editingId}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['plans'] })
      setEditingId(null)
      toast.success('Paket berhasil diperbarui.')
    },
    onError: () => toast.error('Gagal memperbarui paket.')
  })

  const startEdit = (p: Plan) => {
    setEditingId(p.id)
    setEditForm({ price: p.price, description: p.description })
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manajemen Harga Platform</h1>
        <p className="text-slate-500 text-sm mt-1">Atur biaya berlangganan dan fitur untuk setiap paket</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" /></div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const Icon = PLAN_ICONS[plan.slug] || Zap
            const isEditing = editingId === plan.id

            return (
              <div key={plan.id} className={`bg-white rounded-3xl border-2 transition-all p-6 ${isEditing ? 'border-indigo-500 shadow-xl ring-4 ring-indigo-50' : 'border-slate-100 hover:border-indigo-200'}`}>
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${plan.slug === 'pro' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon size={24} />
                  </div>
                  {plan.slug === 'pro' && <span className="text-[10px] font-bold uppercase tracking-widest bg-indigo-100 text-indigo-600 px-2 py-1 rounded-lg">Paling Laris</span>}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                
                {isEditing ? (
                   <div className="space-y-4">
                     <div>
                       <label className="text-xs font-bold text-slate-400 uppercase">Harga Per Bulan (Rp)</label>
                       <input type="number" value={editForm.price} onChange={e => setEditForm(f => ({...f, price: parseInt(e.target.value)}))}
                        className="w-full mt-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-bold" />
                     </div>
                     <div>
                       <label className="text-xs font-bold text-slate-400 uppercase">Deskripsi Singkat</label>
                       <textarea value={editForm.description} onChange={e => setEditForm(f => ({...f, description: e.target.value}))} rows={2}
                        className="w-full mt-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm resize-none" />
                     </div>
                     <div className="flex gap-2">
                       <button onClick={() => updateMutation.mutate(editForm)} disabled={updateMutation.isPending}
                        className="flex-1 bg-indigo-600 text-white py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                        {updateMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan
                       </button>
                       <button onClick={() => setEditingId(null)} className="flex-1 border border-slate-200 py-2 rounded-xl font-bold text-sm text-slate-500">Batal</button>
                     </div>
                   </div>
                ) : (
                  <>
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-3xl font-extrabold text-slate-900">{formatRp(plan.price)}</span>
                      <span className="text-slate-400 text-sm">/bulan</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-6 min-h-[40px] leading-relaxed">{plan.description}</p>
                    <button onClick={() => startEdit(plan)}
                      className="w-full py-3 rounded-2xl border-2 border-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-50 transition flex items-center justify-center gap-2">
                      Edit Detail Paket
                    </button>
                  </>
                )}

                <div className="mt-8 pt-8 border-t border-slate-50 space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Apa yang didapatkan:</p>
                  {(plan.features || []).map((feat, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                      <span className="text-sm text-slate-600">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Info platform revenue */}
      <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h4 className="text-xl font-bold flex items-center gap-2">
              <CreditCard className="text-indigo-400" /> Kelola Penagihan Merchant
            </h4>
            <p className="text-indigo-200 text-sm mt-2 max-w-lg">
              Sistem akan secara otomatis mengirimkan tagihan email dan membatasi akses merchant jika masa aktif habis. 
              Gunakan Dashboard Merchant Detail untuk memberikan diskon khusus per merchant.
            </p>
          </div>
          <button className="bg-white text-indigo-900 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-50 transition shadow-xl shrink-0">
             Log Penagihan Platform
          </button>
        </div>
      </div>
    </div>
  )
}
