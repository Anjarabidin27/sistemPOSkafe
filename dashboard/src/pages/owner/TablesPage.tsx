import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, QrCode, RefreshCw, X, Loader2, Users } from 'lucide-react'

interface Table {
  id: string; table_number: string; capacity: number
  qr_token: string; qr_code_url: string; is_active: boolean
  active_orders_count: number
}

/* ─── QR Modal ────────────────────────────────────────────── */
function QrModal({ table, onClose }: { table: Table; onClose: () => void }) {
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(table.qr_code_url)}`

  const handlePrint = () => {
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`
      <html><head><title>QR Meja ${table.table_number}</title>
      <style>body{font-family:sans-serif;text-align:center;padding:20px} h2{margin-bottom:4px} p{color:#666;font-size:14px;margin-top:4px}</style>
      </head><body>
      <h2>Meja ${table.table_number}</h2>
      <p>Scan untuk memesan</p>
      <img src="${qrImageUrl}" style="margin:16px auto;display:block" />
      <p style="font-size:12px">${table.qr_code_url}</p>
      <script>window.onload=()=>window.print()</script>
      </body></html>
    `)
    win.document.close()
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-xs shadow-2xl p-6 text-center">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800">QR Code — Meja {table.table_number}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
        </div>
        <div className="bg-indigo-50 rounded-2xl p-4 mb-4">
          <img src={qrImageUrl} alt="QR" className="mx-auto w-48 h-48" />
        </div>
        <p className="text-xs text-slate-400 mb-1">URL pemesanan:</p>
        <p className="text-xs text-indigo-600 font-mono break-all mb-4">{table.qr_code_url}</p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={handlePrint}
            className="py-2.5 rounded-xl border border-indigo-300 text-indigo-600 text-sm font-medium hover:bg-indigo-50 transition">
            🖨️ Print
          </button>
          <a href={qrImageUrl} download={`qr-meja-${table.table_number}.png`}
            className="py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-semibold hover:bg-indigo-600 transition flex items-center justify-center">
            ⬇️ Unduh
          </a>
        </div>
      </div>
    </div>
  )
}

/* ─── Table Form Modal ────────────────────────────────────── */
function TableModal({ table, onClose, onSaved }: { table?: Table | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!table
  const [form, setForm] = useState({ table_number: table?.table_number ?? '', capacity: table?.capacity?.toString() ?? '4' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      if (isEdit) await api.put(`/tables/${table!.id}`, { ...form, capacity: parseInt(form.capacity) })
      else await api.post('/tables', { ...form, capacity: parseInt(form.capacity) })
      toast.success(isEdit ? 'Meja diperbarui.' : 'Meja ditambahkan.')
      onSaved()
    } catch { toast.error('Gagal menyimpan meja.') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">{isEdit ? 'Edit Meja' : 'Tambah Meja'}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Nomor Meja *</label>
            <input value={form.table_number} onChange={e => setForm(f => ({ ...f, table_number: e.target.value }))} required
              placeholder="1, 2, VIP-1, Bar-A..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Kapasitas Kursi</label>
            <input type="number" min="1" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-slate-600 text-sm hover:bg-slate-50">Batal</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function TablesPage() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editTable, setEditTable] = useState<Table | null>(null)
  const [qrTable, setQrTable] = useState<Table | null>(null)



  const { data, isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: () => api.get('/tables').then(r => r.data),
  })

  const tables: Table[] = data?.tables ?? []
  const activeCount = tables.filter(t => t.active_orders_count > 0).length

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/tables/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tables'] }); toast.success('Meja dihapus.') },
    onError: () => toast.error('Gagal menghapus meja.'),
  })

  const regenerateMutation = useMutation({
    mutationFn: (id: string) => api.post(`/tables/${id}/regenerate-qr`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tables'] }); toast.success('QR code diperbarui.') },
    onError: () => toast.error('Gagal regenerate QR.'),
  })

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meja & QR Code</h1>
          <p className="text-slate-500 text-sm mt-1">{tables.length} meja · {activeCount} sedang aktif</p>
        </div>
        <button onClick={() => { setEditTable(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition">
          <Plus size={15} /> Tambah Meja
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Meja', value: tables.length, color: 'bg-indigo-50 text-indigo-700' },
          { label: 'Sedang Aktif', value: activeCount, color: 'bg-orange-50 text-orange-700' },
          { label: 'Kosong', value: tables.length - activeCount, color: 'bg-emerald-50 text-emerald-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={28} className="text-indigo-500 animate-spin" /></div>
      ) : tables.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-3">🪑</div>
          <p className="font-medium text-slate-600">Belum ada meja terdaftar</p>
          <p className="text-sm mt-1">Tambah meja untuk mulai generate QR code</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tables.map(t => (
            <div key={t.id} className={`bg-white rounded-2xl border shadow-sm p-5 transition hover:shadow-md ${t.active_orders_count > 0 ? 'border-orange-200 bg-orange-50/30' : 'border-slate-100'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-2xl font-bold text-slate-800">#{t.table_number}</p>
                  <div className="flex items-center gap-1 mt-1 text-slate-500">
                    <Users size={12} />
                    <span className="text-xs">{t.capacity} kursi</span>
                  </div>
                </div>
                {t.active_orders_count > 0 ? (
                  <span className="px-2 py-1 rounded-full bg-orange-100 text-orange-600 text-xs font-bold">
                    {t.active_orders_count} order
                  </span>
                ) : (
                  <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">Kosong</span>
                )}
              </div>

              {/* QR Preview mini */}
              <div className="bg-slate-50 rounded-xl p-2 mb-3 flex items-center justify-center cursor-pointer hover:bg-indigo-50 transition"
                onClick={() => setQrTable(t)}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(t.qr_code_url)}`}
                  alt="QR" className="w-16 h-16" />
              </div>

              {/* Actions */}
              <div className="flex gap-1">
                <button onClick={() => setQrTable(t)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-50 text-indigo-600 text-xs font-medium hover:bg-indigo-100 transition">
                  <QrCode size={13} /> QR
                </button>
                <button onClick={() => { if (confirm('Regenerate QR? Link lama tidak berlaku.')) regenerateMutation.mutate(t.id) }}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition" title="Regenerate QR">
                  <RefreshCw size={13} />
                </button>
                <button onClick={() => { setEditTable(t); setShowModal(true) }}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition"><Pencil size={13} /></button>
                <button onClick={() => { if (confirm(`Hapus Meja #${t.table_number}?`)) deleteMutation.mutate(t.id) }}
                  className="p-2 rounded-xl hover:bg-red-50 text-red-400 transition"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showModal && (
        <TableModal table={editTable} onClose={() => { setShowModal(false); setEditTable(null) }}
          onSaved={() => { qc.invalidateQueries({ queryKey: ['tables'] }); setShowModal(false); setEditTable(null) }} />
      )}
      {qrTable && <QrModal table={qrTable} onClose={() => setQrTable(null)} />}
    </div>
  )
}
