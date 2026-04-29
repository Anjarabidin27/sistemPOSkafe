import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import {
  Plus, Pencil, Trash2, Search, Tag, X, Loader2,
  ToggleLeft, ToggleRight, ChevronDown, ChevronUp,
  LayoutGrid, List, Filter
} from 'lucide-react'

/* ─── Types ─────────────────────────────────────────────────── */
interface Category { id: string; name: string; color: string; icon: string }
interface MenuItem {
  id: string; name: string; description: string; price: number
  photo_url: string; labels: string[]; is_available: boolean
  category_id: string; category?: Category; sort_order: number
  track_stock?: boolean; stock_quantity?: number; low_stock_threshold?: number
}

function formatRp(n: number) { return `Rp ${Number(n).toLocaleString('id-ID')}` }

const LABEL_OPTIONS = ['best_seller', 'new', 'recommended', 'spicy', 'vegetarian']
const LABEL_META: Record<string, { label: string; bg: string; text: string; emoji: string }> = {
  best_seller: { label: 'Terlaris', bg: 'bg-amber-50', text: 'text-amber-700', emoji: '🔥' },
  new:         { label: 'Baru',     bg: 'bg-emerald-50', text: 'text-emerald-700', emoji: '✨' },
  recommended: { label: 'Pilihan', bg: 'bg-blue-50', text: 'text-blue-700', emoji: '⭐' },
  spicy:       { label: 'Pedas',   bg: 'bg-red-50', text: 'text-red-700', emoji: '🌶️' },
  vegetarian:  { label: 'Vegan',   bg: 'bg-green-50', text: 'text-green-700', emoji: '🥗' },
}

const inputCls = "w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:border-indigo-400 text-sm font-medium text-slate-800 transition"

/* ─── Item Modal ─────────────────────────────────────────────── */
function ItemModal({ item, categories, onClose, onSaved }: {
  item?: MenuItem | null; categories: Category[]; onClose: () => void; onSaved: () => void
}) {
  const isEdit = !!item
  const [form, setForm] = useState({
    name: item?.name ?? '', description: item?.description ?? '',
    price: item?.price?.toString() ?? '', category_id: item?.category_id ?? '',
    photo_url: item?.photo_url ?? '', labels: item?.labels ?? [] as string[],
    is_available: item?.is_available ?? true, track_stock: item?.track_stock ?? false,
    stock_quantity: item?.stock_quantity?.toString() ?? '0',
    low_stock_threshold: item?.low_stock_threshold?.toString() ?? '5',
  })
  const [saving, setSaving] = useState(false)

  const toggleLabel = (l: string) =>
    setForm(f => ({ ...f, labels: f.labels.includes(l) ? f.labels.filter(x => x !== l) : [...f.labels, l] }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, price: parseFloat(form.price), stock_quantity: parseFloat(form.stock_quantity), low_stock_threshold: parseFloat(form.low_stock_threshold) }
      isEdit ? await api.put(`/menu/${item!.id}`, payload) : await api.post('/menu', payload)
      toast.success(isEdit ? 'Item diperbarui!' : 'Item ditambahkan!')
      onSaved()
    } catch { toast.error('Gagal menyimpan item.') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-[15px] font-black text-slate-900">{isEdit ? 'Edit Item' : 'Tambah Item Baru'}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{isEdit ? item?.name : 'Lengkapi info produk'}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition text-slate-500"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4 flex-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nama Item *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Nasi Goreng Spesial" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Harga (Rp) *</label>
              <input type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required placeholder="25000" className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Kategori</label>
              <div className="relative">
                <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} className={inputCls + ' appearance-none pr-8'}>
                  <option value="">— Tanpa kategori —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Deskripsi</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Deskripsi singkat..." className={inputCls + ' resize-none'} />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">URL Foto</label>
            <div className="flex gap-2 items-center">
              <input value={form.photo_url} onChange={e => setForm(f => ({ ...f, photo_url: e.target.value }))} placeholder="https://..." className={inputCls + ' flex-1'} />
              {form.photo_url && <img src={form.photo_url} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Label</label>
            <div className="flex flex-wrap gap-2">
              {LABEL_OPTIONS.map(l => {
                const m = LABEL_META[l]; const active = form.labels.includes(l)
                return (
                  <button key={l} type="button" onClick={() => toggleLabel(l)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border-2 transition-all ${active ? `${m.bg} ${m.text} border-current` : 'bg-slate-50 text-slate-500 border-transparent hover:border-slate-200'}`}>
                    {m.emoji} {m.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${form.is_available ? 'bg-indigo-500' : 'bg-slate-300'}`} onClick={() => setForm(f => ({ ...f, is_available: !f.is_available }))}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.is_available ? 'left-4' : 'left-0.5'}`} />
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-700">Tampilkan di menu pelanggan</p>
                <p className="text-[10px] text-slate-400">{form.is_available ? 'Produk aktif & bisa dipesan' : 'Produk disembunyikan'}</p>
              </div>
            </label>
            <div className="w-full h-px bg-slate-200" />
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" checked={form.track_stock} onChange={e => setForm(f => ({ ...f, track_stock: e.target.checked }))} className="w-4 h-4 rounded accent-indigo-600" />
              <p className="text-[13px] font-bold text-slate-700">Aktifkan pelacakan stok</p>
            </label>
            {form.track_stock && (
              <div className="grid grid-cols-2 gap-3 pl-7">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Stok Saat Ini</label>
                  <input type="number" step="1" value={form.stock_quantity} onChange={e => setForm(f => ({ ...f, stock_quantity: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Batas Minimum</label>
                  <input type="number" step="1" value={form.low_stock_threshold} onChange={e => setForm(f => ({ ...f, low_stock_threshold: e.target.value }))} className={inputCls} />
                </div>
              </div>
            )}
          </div>
        </form>
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3 shrink-0">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-[13px] font-semibold hover:bg-slate-50 transition">Batal</button>
          <button type="submit" onClick={handleSubmit as any} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-bold transition disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <Loader2 size={14} className="animate-spin" />}
            {isEdit ? 'Simpan Perubahan' : 'Tambah ke Menu'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Category Modal ─────────────────────────────────────────── */
function CategoryModal({ categories, onClose, onSaved }: { categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: '', color: '#6366f1', icon: '🍽️' })
  const [saving, setSaving] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try { await api.post('/categories', form); toast.success('Kategori ditambahkan!'); onSaved() }
    catch { toast.error('Gagal menyimpan.') }
    finally { setSaving(false) }
  }
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-[15px] font-black text-slate-900">Kategori Menu</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition text-slate-500"><X size={16} /></button>
        </div>
        {categories.length > 0 && (
          <div className="px-5 py-3 space-y-1 max-h-48 overflow-y-auto border-b border-slate-100">
            {categories.map(c => (
              <div key={c.id} className="flex items-center justify-between py-2 px-2 rounded-xl hover:bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{c.icon || '🍽️'}</span>
                  <span className="text-[13px] font-semibold text-slate-700">{c.name}</span>
                </div>
                <div className="w-4 h-4 rounded-full border border-slate-200 shadow-sm" style={{ background: c.color }} />
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">+ Tambah Kategori Baru</p>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nama *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Minuman, Makanan Utama..." className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Ikon</label>
              <input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} className={inputCls + ' text-center text-xl'} />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Warna</label>
              <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} className="w-full h-[42px] rounded-xl border border-slate-200 cursor-pointer p-1" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-xl border text-slate-600 text-[13px] font-semibold hover:bg-slate-50 transition">Tutup</button>
            <button type="submit" disabled={saving} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-[13px] font-bold disabled:opacity-60 transition">
              {saving ? 'Menyimpan...' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────── */
type SortKey = 'name' | 'price' | 'category' | 'status'

export default function MenuPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterAvail, setFilterAvail] = useState<'' | 'available' | 'unavailable'>('')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [showItemModal, setShowItemModal] = useState(false)
  const [showCatModal, setShowCatModal] = useState(false)
  const [editItem, setEditItem] = useState<MenuItem | null>(null)

  const { data: menuData, isLoading } = useQuery({
    queryKey: ['menu'],
    queryFn: () => api.get('/menu').then(r => r.data),
  })
  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  })

  const allItems: MenuItem[] = menuData?.items ?? []
  const categories: Category[] = catData?.categories ?? []

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/menu/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['menu'] }); toast.success('Item dihapus.') },
    onError: () => toast.error('Gagal menghapus.'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/menu/${id}/toggle-availability`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menu'] }),
    onError: () => toast.error('Gagal mengubah status.'),
  })

  const handleSaved = () => { qc.invalidateQueries({ queryKey: ['menu'] }); setShowItemModal(false); setEditItem(null) }

  const filtered = allItems
    .filter(i => {
      if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false
      if (filterCat && i.category_id !== filterCat) return false
      if (filterAvail === 'available' && !i.is_available) return false
      if (filterAvail === 'unavailable' && i.is_available) return false
      return true
    })
    .sort((a, b) => {
      let cmp = 0
      if (sortKey === 'name') cmp = a.name.localeCompare(b.name)
      else if (sortKey === 'price') cmp = a.price - b.price
      else if (sortKey === 'category') cmp = (a.category?.name ?? '').localeCompare(b.category?.name ?? '')
      else if (sortKey === 'status') cmp = Number(b.is_available) - Number(a.is_available)
      return sortAsc ? cmp : -cmp
    })

  const toggleSort = (k: SortKey) => { if (sortKey === k) setSortAsc(a => !a); else { setSortKey(k); setSortAsc(true) } }

  const SortBtn = ({ k, label }: { k: SortKey; label: string }) => (
    <button onClick={() => toggleSort(k)} className="flex items-center gap-1 text-[11px] font-black text-slate-400 uppercase tracking-wider hover:text-slate-700 transition select-none">
      {label}
      {sortKey === k ? (sortAsc ? <ChevronUp size={11} className="text-indigo-500" /> : <ChevronDown size={11} className="text-indigo-500" />) : <ChevronDown size={11} className="opacity-30" />}
    </button>
  )

  const availCount = allItems.filter(i => i.is_available).length
  const activeFilters = [filterCat, filterAvail, search].filter(Boolean).length

  return (
    <div className="p-6 space-y-4">

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-slate-400 mb-0.5">Manajemen produk yang dijual</p>
          <div className="flex items-center gap-3">
            <span className="text-[12px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">{allItems.length} item</span>
            <span className="text-[12px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">{availCount} tersedia</span>
            {allItems.length - availCount > 0 && (
              <span className="text-[12px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">{allItems.length - availCount} habis</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowCatModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-semibold hover:bg-slate-50 transition">
            <Tag size={13} /> Kategori
          </button>
          <button onClick={() => { setEditItem(null); setShowItemModal(true) }} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm transition">
            <Plus size={13} /> Tambah Item
          </button>
        </div>
      </div>

      {/* ── FILTER ROW ── */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-3 flex items-center gap-2 flex-wrap shadow-sm">
        <div className="relative flex-1 min-w-44">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama menu..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 placeholder-slate-400 transition" />
          {search && <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X size={11} /></button>}
        </div>
        <div className="relative">
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="appearance-none pl-3 pr-7 py-2 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 bg-white min-w-[140px]">
            <option value="">Semua Kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
          <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select value={filterAvail} onChange={e => setFilterAvail(e.target.value as any)} className="appearance-none pl-3 pr-7 py-2 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 bg-white">
            <option value="">Semua Status</option>
            <option value="available">✅ Tersedia</option>
            <option value="unavailable">❌ Habis</option>
          </select>
          <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        {activeFilters > 0 && (
          <button onClick={() => { setSearch(''); setFilterCat(''); setFilterAvail('') }} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-[11px] font-bold border border-rose-100 hover:bg-rose-100 transition">
            <Filter size={11} /> Reset ({activeFilters})
          </button>
        )}
        <div className="ml-auto flex items-center gap-1 bg-slate-100 rounded-xl p-1">
          <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}><List size={14} /></button>
          <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={14} /></button>
        </div>
      </div>

      {/* ── CATEGORY TABS ── */}
      {categories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          <button onClick={() => setFilterCat('')} className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 ${!filterCat ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}`}>
            Semua <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${!filterCat ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{allItems.length}</span>
          </button>
          {categories.map(c => {
            const count = allItems.filter(i => i.category_id === c.id).length
            const active = filterCat === c.id
            return (
              <button key={c.id} onClick={() => setFilterCat(active ? '' : c.id)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition border ${active ? 'text-white border-transparent shadow-sm' : 'text-slate-500 bg-white border-slate-200 hover:text-indigo-600 hover:border-indigo-300'}`}
                style={active ? { background: c.color || '#6366f1', borderColor: c.color || '#6366f1' } : {}}>
                <span>{c.icon || '🍽️'}</span> {c.name}
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* ── RESULT COUNT ── */}
      <p className="text-[11px] text-slate-400 font-medium">
        Menampilkan <span className="font-black text-slate-700">{filtered.length}</span> dari <span className="font-black text-slate-700">{allItems.length}</span> item
      </p>

      {/* ── CONTENT ── */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 py-20 flex flex-col items-center gap-3 shadow-sm">
          <Loader2 size={28} className="text-indigo-500 animate-spin" />
          <p className="text-[12px] text-slate-400">Memuat data menu...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 py-20 flex flex-col items-center gap-3 shadow-sm text-slate-400">
          <span className="text-4xl">🍽️</span>
          <p className="font-bold text-slate-600 text-[14px]">Tidak ada item ditemukan</p>
          {activeFilters > 0 && <button onClick={() => { setSearch(''); setFilterCat(''); setFilterAvail('') }} className="text-[12px] text-indigo-600 font-bold hover:underline">Reset semua filter</button>}
        </div>

      ) : viewMode === 'list' ? (

        /* ══ LIST / TABLE VIEW ════════════════════════════════════ */
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="pl-4 pr-2 py-3 w-14 text-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Foto</span></th>
                  <th className="px-3 py-3 text-left"><SortBtn k="name" label="Nama Item" /></th>
                  <th className="px-3 py-3 text-left"><SortBtn k="category" label="Kategori" /></th>
                  <th className="px-3 py-3 text-left"><SortBtn k="price" label="Harga" /></th>
                  <th className="px-3 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Label</th>
                  <th className="px-3 py-3 text-left"><SortBtn k="status" label="Status" /></th>
                  <th className="px-4 py-3 text-right text-[11px] font-black text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(item => (
                  <tr key={item.id} className={`group hover:bg-slate-50/60 transition-colors ${!item.is_available ? 'opacity-60' : ''}`}>
                    <td className="pl-4 pr-2 py-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 mx-auto flex items-center justify-center text-xl shrink-0">
                        {item.photo_url
                          ? <img src={item.photo_url} className={`w-full h-full object-cover ${!item.is_available ? 'grayscale' : ''}`} onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                          : <span className="opacity-50">🍽️</span>}
                      </div>
                    </td>
                    <td className="px-3 py-3 max-w-[200px]">
                      <p className="text-[13px] font-bold text-slate-900 truncate">{item.name}</p>
                      {item.description && <p className="text-[11px] text-slate-400 truncate mt-0.5 max-w-[180px]">{item.description}</p>}
                    </td>
                    <td className="px-3 py-3">
                      {item.category ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold"
                          style={{ background: `${item.category.color || '#6366f1'}15`, color: item.category.color || '#6366f1' }}>
                          {item.category.icon} {item.category.name}
                        </span>
                      ) : <span className="text-slate-300 text-[12px]">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[13px] font-black text-indigo-600 whitespace-nowrap">{formatRp(item.price)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(item.labels ?? []).slice(0, 2).map(l => LABEL_META[l] ? (
                          <span key={l} className={`px-1.5 py-0.5 rounded-md text-[9px] font-black ${LABEL_META[l].bg} ${LABEL_META[l].text}`}>
                            {LABEL_META[l].emoji} {LABEL_META[l].label}
                          </span>
                        ) : null)}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <button onClick={() => toggleMutation.mutate(item.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${item.is_available ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                        {item.is_available ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                        {item.is_available ? 'Tersedia' : 'Habis'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditItem(item); setShowItemModal(true) }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition opacity-0 group-hover:opacity-100">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => { if (confirm(`Hapus "${item.name}"?`)) deleteMutation.mutate(item.id) }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition opacity-0 group-hover:opacity-100">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      ) : (

        /* ══ GRID VIEW ════════════════════════════════════════════ */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
          {filtered.map(item => (
            <div key={item.id} className={`bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-all group ${!item.is_available ? 'opacity-60 border-slate-100' : 'border-slate-200/60'}`}>
              <div className="relative h-32 bg-slate-100 flex items-center justify-center text-3xl">
                {item.photo_url ? <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} /> : <span className="opacity-30">🍽️</span>}
                {!item.is_available && <div className="absolute inset-0 bg-black/25 flex items-center justify-center"><span className="text-white text-[10px] font-black bg-slate-800/80 px-2 py-1 rounded-lg">HABIS</span></div>}
                {item.labels?.slice(0, 1).map(l => LABEL_META[l] && (
                  <span key={l} className={`absolute top-2 left-2 text-[9px] font-black px-1.5 py-0.5 rounded-md ${LABEL_META[l].bg} ${LABEL_META[l].text}`}>{LABEL_META[l].emoji} {LABEL_META[l].label}</span>
                ))}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditItem(item); setShowItemModal(true) }} className="w-7 h-7 bg-white rounded-lg shadow flex items-center justify-center text-slate-500 hover:text-indigo-600 transition"><Pencil size={12} /></button>
                  <button onClick={() => { if (confirm(`Hapus "${item.name}"?`)) deleteMutation.mutate(item.id) }} className="w-7 h-7 bg-white rounded-lg shadow flex items-center justify-center text-slate-500 hover:text-rose-600 transition"><Trash2 size={12} /></button>
                </div>
              </div>
              <div className="p-3">
                <p className="text-[13px] font-bold text-slate-900 truncate">{item.name}</p>
                {item.category && (
                  <span className="inline-block mt-1 text-[9px] font-black px-2 py-0.5 rounded-md" style={{ background: `${item.category.color || '#6366f1'}18`, color: item.category.color || '#6366f1' }}>
                    {item.category.icon} {item.category.name}
                  </span>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[13px] font-black text-indigo-600">{formatRp(item.price)}</span>
                  <button onClick={() => toggleMutation.mutate(item.id)} className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition ${item.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {item.is_available ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                    {item.is_available ? 'Aktif' : 'Habis'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showItemModal && <ItemModal item={editItem} categories={categories} onClose={() => { setShowItemModal(false); setEditItem(null) }} onSaved={handleSaved} />}
      {showCatModal && <CategoryModal categories={categories} onClose={() => setShowCatModal(false)} onSaved={() => { qc.invalidateQueries({ queryKey: ['categories'] }); setShowCatModal(false) }} />}
    </div>
  )
}
