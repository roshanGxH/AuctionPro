import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { BrandLogo } from '@/components/BrandLogo'
import { CheckCircle2 } from 'lucide-react'

export function RegisterPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  return (
    <div className="min-h-[calc(100vh-64px)] bg-background flex items-center justify-center py-10 px-4">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Side: Brand Onboarding Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl border border-slate-800">
          <div className="space-y-6">
            <BrandLogo size="lg" inverted subtitle="Live Auction Exchange" />

            <div className="space-y-3 pt-2">
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                Start bidding and selling in seconds.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Create a free AuctionPro account to place real-time bids, save lots to your watchlist, and earn reward points on every auction.
              </p>
            </div>
          </div>

          <ul className="space-y-3 pt-8 text-xs sm:text-sm text-slate-200">
            {[
              'Real-time price charts and countdown sync',
              'Instant in-app outbid notifications',
              'Publish Forward or Reverse listings anytime',
              '500 starter reward points upon registration',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Side: Register Form */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}
