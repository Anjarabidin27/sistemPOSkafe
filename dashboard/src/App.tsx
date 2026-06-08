import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardLayout from './components/layout/DashboardLayout'
import DashboardHome from './pages/owner/DashboardHome'
import MenuPage from './pages/owner/MenuPage'
import InventoryPage from './pages/owner/InventoryPage'
import ExpensesPage from './pages/owner/ExpensesPage'
import TransactionsPage from './pages/owner/TransactionsPage'
import CustomersPage from './pages/owner/CustomersPage'
import TablesPage from './pages/owner/TablesPage'
import AnalyticsPage from './pages/owner/AnalyticsPage'
import PromotionsPage from './pages/owner/PromotionsPage'
import KasirManagePage from './pages/owner/KasirManagePage'
import OutletManagePage from './pages/owner/OutletManagePage'
import SettingsPage from './pages/owner/SettingsPage'
import PosPage from './pages/kasir/PosPage'
import OrderQueuePage from './pages/kasir/OrderQueuePage'
import ShiftManagementPage from './pages/kasir/ShiftManagementPage'
import SuperAdminPage from './pages/superadmin/SuperAdminPage'
import MerchantDetailPage from './pages/superadmin/MerchantDetailPage'
import PricingPage from './pages/superadmin/PricingPage'
import LandingPageManager from './pages/superadmin/LandingPageManager'

const queryClient = new QueryClient()

function ProtectedRoute({ children, roles }: { children: React.ReactNode, roles?: string[] }) {
  const { user, token } = useAuthStore()
  if (!token) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Owner & Kasir Dashboard */}
          <Route path="/" element={
            <ProtectedRoute><DashboardLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<ProtectedRoute roles={['owner']}><DashboardHome /></ProtectedRoute>} />
            <Route path="menu" element={<ProtectedRoute roles={['owner']}><MenuPage /></ProtectedRoute>} />
            <Route path="inventory" element={<ProtectedRoute roles={['owner']}><InventoryPage /></ProtectedRoute>} />
            <Route path="expenses" element={<ProtectedRoute roles={['owner']}><ExpensesPage /></ProtectedRoute>} />
            <Route path="transactions" element={<ProtectedRoute roles={['owner']}><TransactionsPage /></ProtectedRoute>} />
            <Route path="customers" element={<ProtectedRoute roles={['owner']}><CustomersPage /></ProtectedRoute>} />
            <Route path="tables" element={<ProtectedRoute roles={['owner']}><TablesPage /></ProtectedRoute>} />
            <Route path="analytics" element={<ProtectedRoute roles={['owner']}><AnalyticsPage /></ProtectedRoute>} />
            <Route path="promotions" element={<ProtectedRoute roles={['owner']}><PromotionsPage /></ProtectedRoute>} />
            <Route path="kasirs" element={<ProtectedRoute roles={['owner']}><KasirManagePage /></ProtectedRoute>} />
            <Route path="outlets" element={<ProtectedRoute roles={['owner']}><OutletManagePage /></ProtectedRoute>} />
            <Route path="settings" element={<ProtectedRoute roles={['owner']}><SettingsPage /></ProtectedRoute>} />
            <Route path="pos" element={<ProtectedRoute roles={['owner', 'kasir']}><PosPage /></ProtectedRoute>} />
            <Route path="orders" element={<ProtectedRoute roles={['owner', 'kasir']}><OrderQueuePage /></ProtectedRoute>} />
            <Route path="shift" element={<ProtectedRoute roles={['owner', 'kasir']}><ShiftManagementPage /></ProtectedRoute>} />
          </Route>

          {/* Super Admin */}
          <Route path="/super-admin" element={
            <ProtectedRoute roles={['super_admin']}><DashboardLayout /></ProtectedRoute>
          }>
            <Route index element={<SuperAdminPage />} />
            <Route path="merchants/:id" element={<MerchantDetailPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="landing-page" element={<LandingPageManager />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
