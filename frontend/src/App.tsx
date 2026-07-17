import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { Navbar } from '@/components/Navbar'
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

const NotFoundPage = () => (
  <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-2">404 - Page Not Found</h1>
      <p className="text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist</p>
    </div>
  </div>
)

function App() {
  const { hydrateFromStorage } = useAuthStore()

  useEffect(() => {
    hydrateFromStorage()
  }, [hydrateFromStorage])

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/auction/:id"
            element={
              <PrivateRoute>
                <AuctionDetailPage />
              </PrivateRoute>
            }
          />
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
      <Toaster />
      <AdvertiseModal />
      <DownloadAppModal />
      <CustomerCareWidget />
    </div>
  )
}

export default App
