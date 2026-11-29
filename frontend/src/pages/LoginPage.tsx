import { useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'
import { BrandLogo } from '@/components/BrandLogo'
import { ShieldCheck, Zap, Clock, ArrowUpDown } from 'lucide-react'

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
    <div className="min-h-[calc(100vh-64px)] bg-background flex items-center justify-center py-10 px-4">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Side: Brand Showcase Panel */}
        <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl border border-slate-800">
          <div className="space-y-6">
            <BrandLogo size="lg" inverted subtitle="Live Auction Exchange" />

            <div className="space-y-3 pt-2">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Precision bidding in real time.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Join live Forward and Reverse auction rooms with instant WebSocket updates, transparent bid history, and automated settlement.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-8">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <Zap className="w-4 h-4 text-amber-400 mb-1.5" />
              <p className="text-xs font-bold">Instant WebSockets</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Live bids &amp; outbid alerts</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400 mb-1.5" />
              <p className="text-xs font-bold">JWT Secured</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Stateless role protection</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <ArrowUpDown className="w-4 h-4 text-blue-300 mb-1.5" />
              <p className="text-xs font-bold">Dual Formats</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Forward &amp; Reverse lots</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <Clock className="w-4 h-4 text-amber-300 mb-1.5" />
              <p className="text-xs font-bold">Auto Settlement</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Scheduled lot closing</p>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form Card */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
