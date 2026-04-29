import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import QrResolvePage from './pages/QrResolvePage'
import OtpPage from './pages/OtpPage'
import CustomerMenuPage from './pages/CustomerMenuPage'
import CartPage from './pages/CartPage'
import OrderStatusPage from './pages/OrderStatusPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { fontSize: '14px', borderRadius: '12px', fontFamily: 'Inter, sans-serif' },
        }}
      />
      <Routes>
        {/* Route utama: scan QR → /:merchantSlug/:tableToken */}
        <Route path="/:merchantSlug/:tableToken" element={<QrResolvePage />} />

        {/* OTP login */}
        <Route path="/:merchantSlug/:tableToken/otp" element={<OtpPage />} />

        {/* Menu + pilih item */}
        <Route path="/:merchantSlug/:tableToken/menu" element={<CustomerMenuPage />} />

        {/* Review keranjang + checkout */}
        <Route path="/:merchantSlug/:tableToken/cart" element={<CartPage />} />

        {/* Status pesanan setelah order berhasil - with merchant context */}
        <Route path="/:merchantSlug/:tableToken/order/:orderId/status" element={<OrderStatusPage />} />
        {/* Fallback route (backward compat) */}
        <Route path="/order/:orderId/status" element={<OrderStatusPage />} />

        <Route path="/" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
