import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, User, Mail, Phone, Key, X, Loader2, ShieldCheck } from 'lucide-react'

interface Kasir {
  id: string; name: string; email: string; phone: string | null
  role: string; created_at: string; last_login_at: string | null
  outlet_id: string | null; outlet: { id: string; name: string } | null
}

interface Outlet {
  id: string; name: string; is_primary: boolean;
}

/* ─── Form Modal (Add Kasir) ─────────────────────────────── */
function AddKasirModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '', outlet_id: '' })
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const { data: outletsData } = useQuery({
    queryKey: ['outlets'],
    queryFn: () => api.get('/outlets').then(r => r.data),
  })
  const outlets: Outlet[] = outletsData?.outlets ?? []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.outlet_id) {
      toast.error('Harap pilih outlet penempatan kasir.'); return
    }
    if (form.password !== form.password_confirmation) {
      toast.error('Password tidak cocok.'); return
    }
    setSaving(true)
    try {
      await api.post('/kasirs', form)
      toast.success('Kasir berhasil ditambahkan.')
      onSaved()
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Gagal membuat akun kasir.'
      toast.error(msg)
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Tambah Kasir Baru</h3>
            <p className="text-xs text-slate-400 mt-0.5">Kasir dapat mengakses POS dan antrean pesanan</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Nama Lengkap *</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={form.name} onChange={e => set('name', e.target.value)} required
                placeholder="Nama kasir"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Email *</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required
                placeholder="kasir@email.com"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">No. HP</label>
            <div className="relative">
              <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={form.phone} onChange={e => set('phone', e.target.value)}
                placeholder="081234567890"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Penempatan Outlet *</label>
            <select value={form.outlet_id} onChange={e => set('outlet_id', e.target.value)} required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm appearance-none bg-white">
              <option value="" disabled>Pilih Outlet...</option>
              {outlets.map(o => (
                <option key={o.id} value={o.id}>{o.name} {o.is_primary && '(Utama)'}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Password *</label>
              <div className="relative">
                <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)} required minLength={8}
                  placeholder="Min. 8 karakter"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Konfirmasi *</label>
              <div className="relative">
                <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} required
                  placeholder="Ulangi password"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
              </div>
            </div>
          </div>

          {/* Password match indicator */}
          {form.password && form.password_confirmation && (
            <p className={`text-xs font-medium ${form.password === form.password_confirmation ? 'text-emerald-600' : 'text-red-500'}`}>
              {form.password === form.password_confirmation ? '✓ Password cocok' : '✗ Password tidak cocok'}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-slate-600 text-sm hover:bg-slate-50">Batal</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              Tambah Kasir
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function KasirManagePage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['kasirs'],
    queryFn: () => api.get('/kasirs').then(r => r.data),
  })

  const kasirs: Kasir[] = data?.kasirs ?? []

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/kasirs/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['kasirs'] }); toast.success('Kasir dihapus.') },
    onError: () => toast.error('Gagal menghapus kasir.'),
  })

  const handleSaved = () => { qc.invalidateQueries({ queryKey: ['kasirs'] }); setShowModal(false) }

  function getInitials(name: string) {
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
  }

  function timeSince(dateStr: string | null) {
    if (!dateStr) return 'Belum pernah login'
    const diff = Date.now() - new Date(dateStr).getTime()
    const days = Math.floor(diff / 86400000)
    if (days === 0) return 'Hari ini'
    if (days === 1) return 'Kemarin'
    return `${days} hari lalu`
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Kasir</h1>
          <p className="text-slate-500 text-sm mt-1">{kasirs.length} akun kasir terdaftar</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition">
          <Plus size={15} /> Tambah Kasir
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck size={18} className="text-indigo-500 mt-0.5 shrink-0" />
        <div className="text-sm text-indigo-700">
          <p className="font-semibold">Akses Kasir</p>
          <p className="text-xs mt-0.5 text-indigo-500">Kasir dapat mengakses POS, antrean pesanan, dan memproses pembayaran. Kasir tidak memiliki akses ke analytics atau pengaturan merchant.</p>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={28} className="text-indigo-500 animate-spin" /></div>
      ) : kasirs.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100">
          <User size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-slate-600">Belum ada kasir</p>
          <p className="text-sm mt-1">Tambah kasir untuk mulai menerima pesanan</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500">Kasir</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 hidden md:table-cell">Outlet</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 hidden md:table-cell">Email</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 hidden lg:table-cell">Login Terakhir</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 hidden sm:table-cell">Bergabung</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {kasirs.map(k => (
                <tr key={k.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {getInitials(k.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{k.name}</p>
                        {k.phone && <p className="text-xs text-slate-400">{k.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm hidden md:table-cell">
                    <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                      {k.outlet?.name || '-'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500 hidden md:table-cell">{k.email}</td>
                  <td className="px-5 py-4 text-sm text-slate-500 hidden lg:table-cell">{timeSince(k.last_login_at)}</td>
                  <td className="px-5 py-4 text-sm text-slate-400 hidden sm:table-cell">
                    {new Date(k.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => { if (confirm(`Hapus kasir "${k.name}"?`)) deleteMutation.mutate(k.id) }}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <AddKasirModal onClose={() => setShowModal(false)} onSaved={handleSaved} />}
    </div>
  )
}
