export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 text-center">
      <div className="text-7xl mb-6">🔍</div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Halaman Tidak Ditemukan</h1>
      <p className="text-slate-400 text-sm mb-6 max-w-xs leading-relaxed">
        QR code mungkin sudah kadaluarsa atau tidak valid. Silakan scan ulang QR code di meja Anda.
      </p>
      <div className="w-16 h-1 rounded-full bg-slate-200 mb-6" />
      <p className="text-xs text-slate-300">Smart POS — Customer App</p>
    </div>
  )
}
