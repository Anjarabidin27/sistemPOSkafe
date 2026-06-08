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
function QrModal({ table, brandColor, merchantName, onClose }: { table: Table; brandColor: string; merchantName: string; onClose: () => void }) {
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(table.qr_code_url)}`
  const [downloading, setDownloading] = useState(false)

  const handleDownload = () => {
    setDownloading(true)
    const toastId = toast.loading('Memproses gambar QR premium...')

    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 900
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      toast.dismiss(toastId)
      toast.error('Gagal membuat canvas.')
      setDownloading(false)
      return
    }

    // Background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 600, 900)

    // Border
    ctx.strokeStyle = brandColor
    ctx.lineWidth = 14
    ctx.strokeRect(7, 7, 586, 886)

    // Header band
    ctx.fillStyle = brandColor
    ctx.fillRect(14, 14, 572, 130)

    // Merchant name
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 36px "Plus Jakarta Sans", "Inter", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(merchantName.toUpperCase(), 300, 65)

    // Subtitle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.font = '500 16px "Plus Jakarta Sans", "Inter", sans-serif'
    ctx.fillText('Silakan pesan langsung dari meja Anda', 300, 110)

    // Badge meja
    ctx.fillStyle = brandColor
    const badgeX = 170
    const badgeY = 175
    const badgeW = 260
    const badgeH = 75
    const r = 20
    ctx.beginPath()
    ctx.moveTo(badgeX + r, badgeY)
    ctx.lineTo(badgeX + badgeW - r, badgeY)
    ctx.quadraticCurveTo(badgeX + badgeW, badgeY, badgeX + badgeW, badgeY + r)
    ctx.lineTo(badgeX + badgeW, badgeY + badgeH - r)
    ctx.quadraticCurveTo(badgeX + badgeW, badgeY + badgeH, badgeX + badgeW - r, badgeY + badgeH)
    ctx.lineTo(badgeX + r, badgeY + badgeH)
    ctx.quadraticCurveTo(badgeX, badgeY + badgeH, badgeX, badgeY + badgeH - r)
    ctx.lineTo(badgeX, badgeY + r)
    ctx.quadraticCurveTo(badgeX, badgeY, badgeX + r, badgeY)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = '900 34px "Plus Jakarta Sans", "Inter", sans-serif'
    ctx.fillText(`MEJA ${table.table_number}`, 300, 212)

    // QR Code Container
    ctx.fillStyle = '#f8fafc'
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 3
    ctx.setLineDash([8, 8])
    ctx.strokeRect(130, 275, 340, 340)
    ctx.setLineDash([])
    ctx.fillRect(131, 276, 338, 338)

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      ctx.drawImage(img, 155, 300, 290, 290)

      // Steps box
      ctx.fillStyle = '#f8fafc'
      const stepsX = 45
      const stepsY = 645
      const stepsW = 510
      const stepsH = 175
      ctx.beginPath()
      ctx.moveTo(stepsX + 16, stepsY)
      ctx.lineTo(stepsX + stepsW - 16, stepsY)
      ctx.quadraticCurveTo(stepsX + stepsW, stepsY, stepsX + stepsW, stepsY + 16)
      ctx.lineTo(stepsX + stepsW, stepsY + stepsH - 16)
      ctx.quadraticCurveTo(stepsX + stepsW, stepsY + stepsH, stepsX + stepsW - 16, stepsY + stepsH)
      ctx.lineTo(stepsX + 16, stepsY + stepsH)
      ctx.quadraticCurveTo(stepsX, stepsY + stepsH, stepsX, stepsY + stepsH - 16)
      ctx.lineTo(stepsX, stepsY + 16)
      ctx.quadraticCurveTo(stepsX, stepsY, stepsX + 16, stepsY)
      ctx.closePath()
      ctx.fill()

      const drawStep = (num: number, text: string, yPos: number) => {
        ctx.fillStyle = brandColor
        ctx.beginPath()
        ctx.arc(85, yPos, 13, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif'
        ctx.fillText(num.toString(), 85, yPos)

        ctx.fillStyle = '#334155'
        ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif'
        ctx.textAlign = 'left'
        ctx.fillText(text, 115, yPos)
        ctx.textAlign = 'center'
      }

      drawStep(1, 'Scan QR Code dengan kamera handphone Anda', 680)
      drawStep(2, 'Pilih menu makanan, minuman & isi catatan', 728)
      drawStep(3, 'Kirim pesanan. Makanan langsung diantar!', 776)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '12px monospace'
      ctx.fillText(table.qr_code_url, 300, 855)

      try {
        const url = canvas.toDataURL('image/png')
        const link = document.createElement('a')
        link.href = url
        link.download = `qr-meja-${table.table_number}.png`
        link.click()
        toast.dismiss(toastId)
        toast.success('Flyer QR berhasil diunduh! 🚀')
      } catch (err) {
        console.error(err)
        window.open(qrImageUrl, '_blank')
        toast.dismiss(toastId)
        toast.success('QR Code dibuka di tab baru.')
      } finally {
        setDownloading(false)
      }
    }

    img.onerror = () => {
      window.open(qrImageUrl, '_blank')
      toast.dismiss(toastId)
      toast.error('Gagal memuat gambar QR ber-CORS. Membuka di tab baru.')
      setDownloading(false)
    }

    img.src = qrImageUrl
  }

  const handlePrint = () => {
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`
      <html>
      <head>
        <title>QR Meja ${table.table_number}</title>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800;900&display=swap" rel="stylesheet">
        <style>
          @media print {
            body { margin: 0; padding: 0; background: none; }
            .no-print { display: none; }
          }
          body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
          }
          .table-tent {
            width: 380px;
            background: #ffffff;
            border-radius: 24px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.06);
            border: 5px solid ${brandColor};
            padding: 36px 28px;
            text-align: center;
            position: relative;
            box-sizing: border-box;
          }
          .header-title {
            font-size: 20px;
            font-weight: 900;
            color: #0f172a;
            margin: 0 0 6px 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .welcome-text {
            font-size: 13px;
            color: #64748b;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          .badge-meja {
            display: inline-block;
            background: ${brandColor};
            color: #ffffff;
            font-size: 28px;
            font-weight: 900;
            padding: 8px 36px;
            border-radius: 16px;
            margin-bottom: 24px;
            box-shadow: 0 4px 12px ${brandColor}33;
          }
          .qr-container {
            background: #f8fafc;
            border-radius: 20px;
            padding: 20px;
            display: inline-block;
            margin-bottom: 24px;
            border: 2px dashed #cbd5e1;
          }
          .qr-image {
            width: 210px;
            height: 210px;
            display: block;
          }
          .step-container {
            text-align: left;
            background: #f8fafc;
            border-radius: 16px;
            padding: 16px;
            margin-top: 8px;
          }
          .step-item {
            display: flex;
            gap: 12px;
            margin-bottom: 12px;
            align-items: flex-start;
          }
          .step-item:last-child {
            margin-bottom: 0;
          }
          .step-number {
            width: 20px;
            height: 20px;
            background: ${brandColor};
            color: #ffffff;
            font-size: 11px;
            font-weight: 900;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .step-text {
            font-size: 11.5px;
            color: #334155;
            font-weight: 700;
            line-height: 1.4;
          }
          .footer-url {
            font-size: 9px;
            color: #94a3b8;
            font-family: monospace;
            word-break: break-all;
            margin-top: 24px;
          }
        </style>
      </head>
      <body>
        <div class="table-tent">
          <div class="header-title">${merchantName}</div>
          <div class="welcome-text">Silakan pesan langsung dari meja Anda</div>
          
          <div class="badge-meja">MEJA ${table.table_number}</div>
          
          <div class="qr-container">
            <img class="qr-image" src="${qrImageUrl}" alt="QR Code" />
          </div>
          
          <div class="step-container">
            <div class="step-item">
              <div class="step-number">1</div>
              <div class="step-text">Scan QR Code dengan kamera handphone Anda</div>
            </div>
            <div class="step-item">
              <div class="step-number">2</div>
              <div class="step-text">Pilih menu makanan, minuman, dan tentukan opsi catatan</div>
            </div>
            <div class="step-item">
              <div class="step-number">3</div>
              <div class="step-text">Kirim pesanan. Makanan akan langsung diantar ke meja!</div>
            </div>
          </div>
          
          <div class="footer-url">${table.qr_code_url}</div>
        </div>
        <script>
          window.onload = () => {
            setTimeout(() => {
              window.print();
            }, 500);
          }
        </script>
      </body>
      </html>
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
            🖨️ Print Flyer
          </button>
          <button onClick={handleDownload} disabled={downloading}
            className="py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-semibold hover:bg-indigo-600 transition flex items-center justify-center gap-1.5 disabled:opacity-65">
            {downloading ? <Loader2 size={14} className="animate-spin" /> : '⬇️ Unduh'}
          </button>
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

  const { data: merchantData } = useQuery({
    queryKey: ['merchant-settings'],
    queryFn: () => api.get('/merchant/settings').then(r => r.data)
  })
  const brandColor = merchantData?.merchant?.brand_color || '#6366f1'
  const merchantName = merchantData?.merchant?.name || 'Kafe Budi'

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
      {qrTable && <QrModal table={qrTable} brandColor={brandColor} merchantName={merchantName} onClose={() => setQrTable(null)} />}
    </div>
  )
}
