import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Store, TrendingUp, Crown, AlertCircle, CheckCircle2 } from 'lucide-react'
import axiosInstance from '@/lib/api'
import { Auction } from '@/types'
import { toast } from 'sonner'

interface AdvertiseModalProps {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function AdvertiseModal({ trigger, open, onOpenChange }: AdvertiseModalProps) {
  const [localOpen, setLocalOpen] = useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : localOpen

  const setIsOpen = (val: boolean) => {
    if (onOpenChange) onOpenChange(val)
    setLocalOpen(val)
  }

  const [listings, setListings] = useState<Auction[]>([])
  const [selectedListingId, setSelectedListingId] = useState<string>('')
  const [tier, setTier] = useState<'silver' | 'gold' | 'diamond'>('silver')
  const [days, setDays] = useState<number>(3)
  const [loading, setLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    const handleOpen = () => setIsOpen(true)
    window.addEventListener('open-advertise-modal', handleOpen)
    return () => window.removeEventListener('open-advertise-modal', handleOpen)
  }, [])

  useEffect(() => {
    if (isOpen) {
      axiosInstance
        .get<Auction[]>('/auctions/my-listings')
        .then((res) => {
          setListings(res.data)
          if (res.data.length > 0) {
            setSelectedListingId(String(res.data[0].id))
          }
        })
        .catch(() => {
          setListings([])
        })
    }
  }, [isOpen])

  const handleBoost = () => {
    if (!selectedListingId) {
      toast.error('Please select a listing to promote.')
      return
    }

    setLoading(true)
    setTimeout(() => {
      const boostedStr = localStorage.getItem('boosted_auctions')
      const boostedList: string[] = boostedStr ? JSON.parse(boostedStr).map(String) : []
      const idStr = String(selectedListingId)
      if (!boostedList.includes(idStr)) {
        boostedList.push(idStr)
        localStorage.setItem('boosted_auctions', JSON.stringify(boostedList))
      }

      const pointsStr = localStorage.getItem('rewards_points')
      const currentPoints = pointsStr ? parseInt(pointsStr, 10) : 500
      localStorage.setItem('rewards_points', String(Math.max(0, currentPoints - 100)))

      setLoading(false)
      setIsSuccess(true)
      toast.success('Listing promoted to Featured Lots!')
    }, 800)
  }

  const handleReset = () => {
    setIsSuccess(false)
    setIsOpen(false)
  }

  const prices = {
    silver: 4.99,
    gold: 9.99,
    diamond: 19.99,
  }

  const totalPrice = (prices[tier] * days).toFixed(2)

  const modalContent = (
    <DialogContent className="max-w-md w-full bg-card p-6 border border-border rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh]">
      <DialogHeader>
        <DialogTitle className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2 select-none">
          <TrendingUp className="w-5 h-5 text-primary" />
          Promote Your Listing
        </DialogTitle>
      </DialogHeader>

      {isSuccess ? (
        <div className="space-y-6 pt-6 text-center">
          <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/20 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground">Listing Promoted!</h3>
            <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
              Your auction lot is now prioritized in the Featured Lots sidebar.
            </p>
          </div>
          <Button onClick={handleReset} className="w-full font-semibold rounded-xl py-2.5 cursor-pointer">
            Done
          </Button>
        </div>
      ) : (
        <div className="space-y-5 pt-3">
          <p className="text-muted-foreground text-sm leading-relaxed">
            Highlight your listing at the top of the Featured Lots sidebar to attract more bidders.
          </p>

          {listings.length === 0 ? (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-700 rounded-xl p-4 flex gap-3 text-xs leading-relaxed">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">No seller listings found</span>
                Sign in and publish an auction via &ldquo;Sell Item&rdquo; first, then you can promote it here.
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider block">
                  Select Listing
                </label>
                <select
                  value={selectedListingId}
                  onChange={(e) => setSelectedListingId(e.target.value)}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring transition"
                >
                  {listings.map((a) => (
                    <option key={String(a.id)} value={String(a.id)}>
                      {a.title} (${a.currentPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider block">
                  Promotion Tier
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'silver', name: 'Standard', desc: 'Category Top', icon: Store },
                    { id: 'gold', name: 'Featured', desc: 'Sidebar Spotlight', icon: TrendingUp },
                    { id: 'diamond', name: 'Premier', desc: 'Top Placement', icon: Crown },
                  ].map((pkg) => {
                    const active = tier === pkg.id
                    const Icon = pkg.icon
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setTier(pkg.id as any)}
                        className={`flex flex-col items-center gap-1.5 border p-3 rounded-xl transition cursor-pointer select-none text-center ${
                          active
                            ? 'border-primary bg-primary/5 text-foreground shadow-xs'
                            : 'border-border hover:border-foreground/20 text-muted-foreground'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${active ? 'text-primary' : ''}`} />
                        <span className="text-xs font-bold block">{pkg.name}</span>
                        <span className="text-[10px] block leading-none font-medium">{pkg.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                    Duration
                  </label>
                  <span className="text-xs font-bold text-foreground">{days} days</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="14"
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value, 10))}
                  className="w-full accent-primary h-1.5 bg-secondary rounded-lg cursor-pointer"
                />
              </div>

              <div className="bg-secondary/45 border border-border rounded-2xl p-4 flex justify-between items-center">
                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Estimated Total
                  </span>
                  <span className="text-xs text-muted-foreground mt-0.5 block">
                    ${prices[tier]} / day
                  </span>
                </div>
                <span className="text-2xl font-extrabold text-primary tabular-nums">
                  ${totalPrice}
                </span>
              </div>

              <Button
                onClick={handleBoost}
                disabled={loading}
                className="w-full font-semibold rounded-xl py-2.5 cursor-pointer"
              >
                {loading ? 'Applying Promotion...' : `Confirm & Promote ($${totalPrice})`}
              </Button>
            </>
          )}
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-border mt-4">
        <DialogClose asChild>
          <Button variant="outline" className="rounded-xl px-5 text-sm font-semibold cursor-pointer">
            Cancel
          </Button>
        </DialogClose>
      </div>
    </DialogContent>
  )

  if (trigger) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        {modalContent}
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {modalContent}
    </Dialog>
  )
}
