import { useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      if (redirect) {
        navigate(`/profile?tab=${redirect}`)
      } else {
        navigate('/')
      }
    }
  }, [isAuthenticated, navigate, redirect])

  return (
    <div className="min-h-[calc(100vh-56px)] bg-background flex items-center justify-center py-10">
      <div className="container max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8 items-center">
        
        {/* Left Side: Brand Pitch */}
        <div className="text-center md:text-left space-y-4 max-w-md mx-auto md:mx-0">
          <h1 className="text-5xl md:text-6xl font-black text-primary tracking-tight select-none">
            auctionpro
          </h1>
          <p className="text-xl md:text-2xl font-medium leading-tight text-foreground/80">
            Bid on items, sell your products, and connect with other buyers in real-time on AuctionPro.
          </p>
        </div>

        {/* Right Side: Login Form Card */}
        <div className="flex items-center justify-center md:justify-end">
          <LoginForm />
        </div>

      </div>
    </div>
  )
}
