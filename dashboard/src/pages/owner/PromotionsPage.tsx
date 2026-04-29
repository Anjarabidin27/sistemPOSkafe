import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Loader2, Tag, Calendar, Percent } from 'lucide-react'

interface Promotion {
  id: string; name: string; description: string; type: string
  value: number; min_order: number; max_discount: number
  code: string | null; is_active: boolean; usage_count: number; usage_limit: number | null
  start_date: string | null; end_date: string | null
  outlet_id: string | null; outlet: { id: string; name: string } | null
}

interface Outlet {
  id: string; name: string; is_primary: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  percentage: 'Persentase (%)',
  fixed_amount: 'Nominal Tetap (Rp)',
  bundle: 'Bundle / Paket',
}

const TYPE_COLORS: Record<string, string> = {
  percentage: 'bg-indigo-100 text-indigo-700',
  fixed_amount: 'bg-emerald-100 text-emerald-700',
  bundle: 'bg-amber-100 text-amber-700',
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

/* ─── Form Modal ─────────────────────────────────────────── */
function PromotionModal({ promo, onClose, onSaved }: { promo?: Promotion | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!promo
  const [form, setForm] = useState({
    name: promo?.name ?? '',
    description: promo?.description ?? '',
    type: promo?.type ?? 'percentage',
    discount_value: (promo as any)?.discount_value?.toString() ?? '',
    code: promo?.code ?? '',
    minimum_order_amount: (promo as any)?.minimum_order_amount?.toString() ?? '0',
    max_total_uses: promo?.usage_limit?.toString() ?? '',
    starts_at: promo?.start_date?.slice(0, 10) ?? '',
    ends_at: promo?.end_date?.slice(0, 10) ?? '',
    outlet_id: promo?.outlet_id ?? '',
  })
  const [saving, setSaving] = useState(false)

  const { data: outletsData } = useQuery({
    queryKey: ['outlets'],
    queryFn: () => api.get('/outlets').then(r => r.data),
  })
  const outlets: Outlet[] = outletsData?.outlets ?? []

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = {
        name: form.name,
        description: form.description || null,
        type: form.type,
        discount_value: parseFloat(form.discount_value),
        minimum_order_amount: parseFloat(form.minimum_order_amount) || 0,
        max_total_uses: form.max_total_uses ? parseInt(form.max_total_uses) : null,
        code: form.code || null,
        outlet_id: form.outlet_id || null,
        starts_at: form.starts_at || null,
        ends_at: form.ends_at || null,
      }
      if (isEdit) await api.put(`/promotions/${promo!.id}`, payload)
      else await api.post('/promotions', payload)
      toast.success(isEdit ? 'Promosi diperbarui.' : 'Promosi dibuat.')
      onSaved()
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(', ')
        : err?.response?.data?.message || 'Gagal menyimpan promosi.'
      toast.error(msg)
    }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold text-slate-800">{isEdit ? 'Edit Promosi' : 'Buat Promosi Baru'}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Nama Promosi *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required
              placeholder="Diskon Akhir Pekan"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Deskripsi</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Tipe Diskon</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm">
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                Nilai {form.type === 'percentage' ? '(%)' : '(Rp)'} *
              </label>
              <input type="number" min="0" value={form.discount_value} onChange={e => set('discount_value', e.target.value)} required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Min. Order (Rp)</label>
              <input type="number" min="0" value={form.minimum_order_amount} onChange={e => set('minimum_order_amount', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Maks. Penggunaan</label>
              <input type="number" min="1" value={form.max_total_uses} onChange={e => set('max_total_uses', e.target.value)}
                placeholder="Tidak terbatas"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Kode Promo (Opsional)</label>
            <input value={form.code} onChange={e => set('code', e.target.value.toUpperCase())}
              placeholder="Contoh: WEEKEND20"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm font-mono" />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Spesifik Outlet</label>
            <select value={form.outlet_id} onChange={e => set('outlet_id', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm appearance-none bg-white">
              <option value="">Semua Outlet (Global)</option>
              {outlets.map(o => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Mulai</label>
              <input type="date" value={form.starts_at} onChange={e => set('starts_at', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Berakhir</label>
              <input type="date" value={form.ends_at} onChange={e => set('ends_at', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-slate-600 text-sm hover:bg-slate-50">Batal</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? 'Simpan' : 'Buat Promosi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function PromotionsPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editPromo, setEditPromo] = useState<Promotion | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['promotions'],
    queryFn: () => api.get('/promotions').then(r => r.data),
  })

  const promotions: Promotion[] = data?.promotions ?? []
  const activeCount = promotions.filter(p => p.is_active).length

  const toggleMutation = useMutation({
    mutationFn: (p: Promotion) =>
      p.is_active ? api.post(`/promotions/${p.id}/deactivate`) : api.post(`/promotions/${p.id}/activate`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['promotions'] }) },
    onError: () => toast.error('Gagal mengubah status promosi.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/promotions/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['promotions'] }); toast.success('Promosi dihapus.') },
    onError: () => toast.error('Gagal menghapus promosi.'),
  })

  const handleSaved = () => {
    qc.invalidateQueries({ queryKey: ['promotions'] })
    setShowModal(false); setEditPromo(null)
  }

  const isExpired = (p: Promotion) => p.end_date ? new Date(p.end_date) < new Date() : false
  const isLimitReached = (p: Promotion) => p.usage_limit ? p.usage_count >= p.usage_limit : false

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Promosi</h1>
          <p className="text-slate-500 text-sm mt-1">{promotions.length} promosi · {activeCount} aktif</p>
        </div>
        <button onClick={() => { setEditPromo(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition">
          <Plus size={15} /> Buat Promosi
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={28} className="text-indigo-500 animate-spin" /></div>
      ) : promotions.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Tag size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-slate-600">Belum ada promosi</p>
          <p className="text-sm mt-1">Buat promosi untuk menarik lebih banyak pelanggan</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {promotions.map(p => {
            const expired = isExpired(p)
            const limitReached = isLimitReached(p)
            const statusBadge = expired ? 'Expired' : limitReached ? 'Limit' : p.is_active ? 'Aktif' : 'Nonaktif'
            const badgeClass = expired || limitReached ? 'bg-red-100 text-red-600' : p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'

            return (
              <div key={p.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition hover:shadow-md ${p.is_active && !expired ? 'border-indigo-100' : 'border-slate-100'}`}>
                {/* Top accent */}
                <div className={`h-1.5 ${p.is_active && !expired ? 'bg-gradient-to-r from-indigo-500 to-violet-500' : 'bg-slate-200'}`} />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 truncate">{p.name}</p>
                      {p.description && <p className="text-slate-400 text-xs mt-0.5 line-clamp-2">{p.description}</p>}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${badgeClass}`}>{statusBadge}</span>
                  </div>

                  {/* Value */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`p-1.5 rounded-lg ${TYPE_COLORS[p.type] ?? 'bg-slate-100 text-slate-600'}`}>
                      <Percent size={14} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-800">
                        {p.type === 'percentage' ? `${p.value}%` : formatRp(p.value)}
                      </p>
                      <p className="text-xs text-slate-400">{TYPE_LABELS[p.type] ?? p.type}</p>
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className="space-y-1.5 text-xs text-slate-500 mb-4">
                    {p.outlet && (
                      <div className="flex items-center gap-2 text-indigo-600 font-medium mb-1">
                        <Tag size={11} className="opacity-50" />
                        <span>Hanya di: {p.outlet.name}</span>
                      </div>
                    )}
                    {p.code && (
                      <div className="flex items-center gap-2">
                        <Tag size={11} />
                        <code className="font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{p.code}</code>
                      </div>
                    )}
                    {p.min_order > 0 && <p>Min. order: {formatRp(p.min_order)}</p>}
                    {p.usage_limit && <p>Pemakaian: {p.usage_count}/{p.usage_limit}</p>}
                    {(p.start_date || p.end_date) && (
                      <div className="flex items-center gap-1.5">
                        <Calendar size={11} />
                        <span>{p.start_date?.slice(0, 10) ?? '∞'} — {p.end_date?.slice(0, 10) ?? '∞'}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <button onClick={() => !expired && toggleMutation.mutate(p)}
                      disabled={expired || limitReached}
                      className={`flex items-center gap-1.5 text-xs font-medium transition ${p.is_active && !expired ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-400 hover:text-slate-600'} disabled:opacity-40 disabled:cursor-not-allowed`}>
                      {p.is_active && !expired ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                      {p.is_active && !expired ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditPromo(p); setShowModal(true) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => { if (confirm(`Hapus promosi "${p.name}"?`)) deleteMutation.mutate(p.id) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <PromotionModal promo={editPromo} onClose={() => { setShowModal(false); setEditPromo(null) }} onSaved={handleSaved} />
      )}
    </div>
  )
}
