import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, MapPin, Edit3, X, Loader2, Store, CheckCircle2 } from 'lucide-react'

interface Outlet {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  is_primary: boolean;
  status: string;
  created_at: string;
}

/* ─── Form Modal (Add/Edit Outlet) ─────────────────────────────── */
function OutletFormModal({
  outlet,
  onClose,
  onSaved
}: {
  outlet?: Outlet | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: outlet?.name || '',
    address: outlet?.address || '',
    phone: outlet?.phone || '',
  })
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (outlet) {
        await api.put(`/outlets/${outlet.id}`, form)
        toast.success('Outlet berhasil diperbarui.')
      } else {
        await api.post('/outlets', form)
        toast.success('Outlet baru berhasil ditambahkan.')
      }
      onSaved()
    } catch (err: any) {
      const msg = err.response?.data?.message ?? `Gagal ${outlet ? 'memperbarui' : 'menyimpan'} outlet.`
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {outlet ? 'Edit Outlet' : 'Tambah Outlet Baru'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Kelola cabang jualan Anda</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100"><X size={18} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Nama Outlet / Cabang *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required
              placeholder="Contoh: Cabang Sudirman"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">No. Telepon</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)}
              placeholder="081234567890"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Alamat Lengkap</label>
            <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={3}
              placeholder="Jl. Jendral Sudirman No. 1..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition">
              Batal
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2 transition">
              {saving && <Loader2 size={14} className="animate-spin" />}
              {outlet ? 'Simpan Perubahan' : 'Tambah Outlet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function OutletManagePage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editingOutlet, setEditingOutlet] = useState<Outlet | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['outlets'],
    queryFn: () => api.get('/outlets').then(r => r.data),
  })

  const outlets: Outlet[] = data?.outlets ?? []

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/outlets/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['outlets'] }); toast.success('Outlet dihapus.') },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Gagal menghapus outlet.'),
  })

  const setPrimaryMutation = useMutation({
    mutationFn: (id: string) => api.post(`/outlets/${id}/primary`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['outlets'] }); toast.success('Outlet utama berhasil diubah.') },
    onError: () => toast.error('Gagal mengubah outlet utama.'),
  })

  const handleSaved = () => { 
    qc.invalidateQueries({ queryKey: ['outlets'] }); 
    setShowModal(false);
    setEditingOutlet(null);
  }

  const handleAdd = () => {
    setEditingOutlet(null)
    setShowModal(true)
  }

  const handleEdit = (outlet: Outlet) => {
    setEditingOutlet(outlet)
    setShowModal(true)
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Outlet</h1>
          <p className="text-slate-500 text-sm mt-1">{outlets.length} cabang aktif</p>
        </div>
        <button onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition">
          <Plus size={15} /> Tambah Outlet
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <Store size={18} className="text-amber-500 mt-0.5 shrink-0" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold">Multi-Outlet Management</p>
          <p className="text-xs mt-0.5 text-amber-600">
            Anda dapat memisahkan laporan kasir, inventori, dan pesanan berdasarkan lokasi outlet. 
            Pastikan menetapkan satu <b>Outlet Utama</b> sebagai default.
          </p>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={28} className="text-indigo-500 animate-spin" /></div>
      ) : outlets.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Store size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-slate-600">Belum ada outlet terdaftar</p>
          <p className="text-sm mt-1">Sistem memerlukan setidaknya 1 outlet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {outlets.map(o => (
            <div key={o.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-800 text-lg">{o.name}</h3>
                    {o.is_primary && (
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-100">
                        <CheckCircle2 size={12} /> UTAMA
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(o)} className="p-1.5 text-slate-400 hover:text-indigo-500 bg-slate-50 hover:bg-indigo-50 rounded-lg transition" title="Edit">
                      <Edit3 size={16} />
                    </button>
                    <button 
                      onClick={() => { if (confirm(`Hapus outlet "${o.name}"?`)) deleteMutation.mutate(o.id) }} 
                      disabled={o.is_primary}
                      className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 rounded-lg transition disabled:opacity-50 disabled:hover:text-slate-400 disabled:hover:bg-slate-50" title={o.is_primary ? "Outlet utama tidak bisa dihapus" : "Hapus"}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 mt-4">
                  <div className="flex items-start gap-2.5 text-sm text-slate-600">
                    <MapPin size={16} className="text-slate-400 mt-0.5 shrink-0" />
                    <span className="leading-relaxed">{o.address || <span className="text-slate-400 italic">Belum ada alamat</span>}</span>
                  </div>
                  {o.phone && (
                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                      <Store size={16} className="text-slate-400 shrink-0" />
                      <span>{o.phone}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Terdaftar {new Date(o.created_at).toLocaleDateString('id-ID')}
                </span>
                
                {!o.is_primary && (
                  <button 
                    onClick={() => { if(confirm(`Jadikan "${o.name}" sebagai Outlet Utama?`)) setPrimaryMutation.mutate(o.id) }}
                    className="text-xs font-semibold text-indigo-500 hover:text-indigo-600"
                  >
                    Jadikan Utama
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <OutletFormModal outlet={editingOutlet} onClose={() => setShowModal(false)} onSaved={handleSaved} />}
    </div>
  )
}
