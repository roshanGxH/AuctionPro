import { Routes, Route, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { useWebSocket } from '@/hooks/useWebSocket'
import { Navbar } from '@/components/Navbar'
import { BrandLogo } from '@/components/BrandLogo'
import { PrivateRoute } from '@/components/PrivateRoute'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { AuctionDetailPage } from '@/pages/AuctionDetailPage'
import { AdminPage } from '@/pages/AdminPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { AdvertiseModal } from '@/components/ui/AdvertiseModal'
import { DownloadAppModal } from '@/components/ui/DownloadAppModal'
import { CustomerCareWidget } from '@/components/ui/CustomerCareWidget'
import { Button } from '@/components/ui/button'

const NotFoundPage = () => (
  <div className="flex items-center justify-center min-h-[calc(100vh-140px)] px-4">
    <div className="text-center max-w-md bg-card border border-border rounded-2xl p-8 shadow-xs space-y-4">
      <div className="flex justify-center">
        <BrandLogo size="lg" showWordmark={false} />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">404 — Lot Not Found</h1>
      <p className="text-sm text-muted-foreground">
        The page or auction lot you requested could not be found.
      </p>
      <Link to="/" className="inline-block">
        <Button className="rounded-xl font-semibold cursor-pointer">Return to Marketplace</Button>
      </Link>
    </div>
  </div>
)

function App() {
  const { hydrateFromStorage, token } = useAuthStore()
  const { connect, disconnect } = useWebSocket()

  useEffect(() => {
    hydrateFromStorage()
  }, [hydrateFromStorage])

  useEffect(() => {
    if (token) {
      connect()
    } else {
      disconnect()
    }
  }, [token, connect, disconnect])

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auction/:id" element={<AuctionDetailPage />} />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute requiredRole="ADMIN">
                <AdminPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="border-t border-border bg-card/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" subtitle="Forward & Reverse Auctions" />
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition">
              Marketplace
            </Link>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-advertise-modal'))}
              className="hover:text-foreground transition cursor-pointer"
            >
              Promote Listing
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-download-app-modal'))}
              className="hover:text-foreground transition cursor-pointer"
            >
              Mobile App
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))}
              className="hover:text-foreground transition cursor-pointer"
            >
              Support
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            &copy; {new Date().getFullYear()} AuctionPro. Real-time bidding platform.
          </p>
        </div>
      </footer>

      <Toaster />
      <AdvertiseModal />
      <DownloadAppModal />
      <CustomerCareWidget />
    </div>
  )
}

export default App
