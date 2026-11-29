import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { useAuctionStore } from '@/store/auctionStore'
import axiosInstance from '@/lib/api'
import { Auction } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Loader2,
  Package,
  Gavel,
  Mail,
  Heart,
  Gift,
  CreditCard,
  Bell,
  User as UserIcon,
  Check,
  Copy,
  Award,
  TrendingUp,
  Shield,
  Info,
} from 'lucide-react'
import { formatDate, formatPrice } from '@/lib/utils'
import { toast } from 'sonner'

export function ProfilePage() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { updateProfile } = useAuthStore()
  const { auctions, fetchAuctions } = useAuctionStore()

  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab = tabParam || 'profile'
  const setActiveTab = (newTab: string) => {
    setSearchParams({ tab: newTab })
  }

  const [editName, setEditName] = useState(user?.name || '')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)

  const [listings, setListings] = useState<Auction[]>([])
  const [bids, setBids] = useState<Auction[]>([])
  const [loading, setLoading] = useState(true)
  const [watchlist, setWatchlist] = useState<Auction[]>([])

  const [points, setPoints] = useState<number>(500)
  const [inventory, setInventory] = useState<string[]>([])
  const [walletBalance, setWalletBalance] = useState<number>(0)
  const [promoCode, setPromoCode] = useState<string>('')
  const [redeemedCodes, setRedeemedCodes] = useState<string[]>([])

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    toastAlerts: true,
    outbidAlerts: true,
  })

  useEffect(() => {
    if (!isAuthenticated) return

    const savedPoints = localStorage.getItem('rewards_points')
    if (savedPoints) {
      setPoints(parseInt(savedPoints, 10))
    } else {
      localStorage.setItem('rewards_points', '500')
    }

    const savedInventory = localStorage.getItem('rewards_inventory')
    if (savedInventory) {
      setInventory(JSON.parse(savedInventory))
    }

    const savedWallet = localStorage.getItem('virtual_balance')
    if (savedWallet) {
      setWalletBalance(parseFloat(savedWallet))
    } else {
      localStorage.setItem('virtual_balance', '0.00')
    }

    const savedCodes = localStorage.getItem('redeemed_promo_codes')
    if (savedCodes) {
      setRedeemedCodes(JSON.parse(savedCodes))
    }

    const savedNotifs = localStorage.getItem('notification_settings')
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs))
    }

    if (user?.name) {
      setEditName(user.name)
    }
  }, [isAuthenticated, user?.name])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    const fetchProfileData = async () => {
      setLoading(true)
      try {
        if (auctions.length === 0) {
          await fetchAuctions()
        }

        const [listingsRes, bidsRes] = await Promise.all([
          axiosInstance.get<Auction[]>('/auctions/my-listings'),
          axiosInstance.get<Auction[]>('/auctions/my-bids'),
        ])

        setListings(listingsRes.data)
        setBids(bidsRes.data)

        const watchedStr = localStorage.getItem('watchlist_auctions')
        const watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []
        const allAuctions = useAuctionStore.getState().auctions
        setWatchlist(allAuctions.filter((a) => watchedIds.includes(String(a.id))))
      } catch (err) {
        console.error('Failed to load profile data', err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [isAuthenticated, navigate, auctions.length, fetchAuctions])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editName.trim().length < 2) {
      toast.error('Name must be at least 2 characters')
      return
    }

    setIsUpdatingProfile(true)
    try {
      await updateProfile(editName.trim())
      toast.success('Profile updated successfully!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setIsUpdatingProfile(false)
    }
  }

  const handleRemoveWatchlist = (auctionId: string | number) => {
    const idStr = String(auctionId)
    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []
    watchedIds = watchedIds.filter((id) => id !== idStr)
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))

    setWatchlist((prev) => prev.filter((a) => String(a.id) !== idStr))
    toast.success('Removed from watchlist')
  }

  const handleRedeemReward = (rewardId: string, rewardName: string, cost: number) => {
    if (points < cost) {
      toast.error('Insufficient reward points!')
      return
    }

    const newPoints = points - cost
    setPoints(newPoints)
    localStorage.setItem('rewards_points', String(newPoints))

    const randomCode = `${rewardId.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`
    const inventoryItem = `${rewardName} (Code: ${randomCode})`
    const newInventory = [inventoryItem, ...inventory]
    setInventory(newInventory)
    localStorage.setItem('rewards_inventory', JSON.stringify(newInventory))

    toast.success(`Redeemed ${rewardName}! Code added to your inventory.`)
  }

  const handleClaimPromoCode = () => {
    const cleanedCode = promoCode.trim().toUpperCase()
    if (!cleanedCode) return

    if (redeemedCodes.includes(cleanedCode)) {
      toast.error('This code has already been redeemed!')
      return
    }

    let claimValue = 0
    if (cleanedCode === 'WELCOME100') {
      claimValue = 100
    } else if (cleanedCode === 'AUCTION50') {
      claimValue = 50
    } else if (cleanedCode.startsWith('GC10-') || cleanedCode.includes('GIFT CARD')) {
      claimValue = 10
    } else if (cleanedCode.startsWith('GC50-')) {
      claimValue = 50
    } else if (cleanedCode.includes('BOOSTER') || cleanedCode.includes('VIP')) {
      toast.success('Booster reward activated in your seller portal!')
      const updatedCodes = [cleanedCode, ...redeemedCodes]
      setRedeemedCodes(updatedCodes)
      localStorage.setItem('redeemed_promo_codes', JSON.stringify(updatedCodes))
      setPromoCode('')
      return
    } else {
      toast.error('Invalid gift card or promo code.')
      return
    }

    const newBalance = walletBalance + claimValue
    setWalletBalance(newBalance)
    localStorage.setItem('virtual_balance', newBalance.toFixed(2))

    const updatedCodes = [cleanedCode, ...redeemedCodes]
    setRedeemedCodes(updatedCodes)
    localStorage.setItem('redeemed_promo_codes', JSON.stringify(updatedCodes))

    setPromoCode('')
    toast.success(`Successfully added $${claimValue}.00 to your wallet!`)
  }

  const handleToggleNotif = (key: keyof typeof notifications) => {
    const updated = { ...notifications, [key]: !notifications[key] }
    setNotifications(updated)
    localStorage.setItem('notification_settings', JSON.stringify(updated))
    toast.success('Notification settings saved.')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: UserIcon },
    { id: 'bids', label: 'My Bids', icon: Gavel, count: bids.length },
    { id: 'listings', label: 'My Listings', icon: Package, count: listings.length },
    { id: 'watchlist', label: 'Watchlist', icon: Heart, count: watchlist.length },
    { id: 'rewards', label: 'Rewards Hub', icon: Gift },
    { id: 'giftcards', label: 'Wallet & Codes', icon: CreditCard },
    { id: 'notifications', label: 'Preferences', icon: Bell },
  ]

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Account Summary Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold text-xl shrink-0 shadow-sm">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold tracking-tight truncate">{user?.name}</h1>
                <Badge className="bg-white/15 text-white border-white/20 text-[10px] font-bold">
                  {user?.role}
                </Badge>
              </div>
              <p className="text-xs text-slate-300 truncate mt-0.5">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2.5 text-center">
              <span className="text-lg font-extrabold tabular-nums block">{bids.length}</span>
              <span className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                Active Bids
              </span>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2.5 text-center">
              <span className="text-lg font-extrabold tabular-nums block">{listings.length}</span>
              <span className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                My Lots
              </span>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2.5 text-center">
              <span className="text-lg font-extrabold text-amber-400 tabular-nums block">
                {points}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                Points
              </span>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2.5 text-center">
              <span className="text-lg font-extrabold text-emerald-400 tabular-nums block">
                ${walletBalance.toFixed(0)}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                Wallet
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <div className="lg:col-span-1 space-y-5">
          <Card className="bg-card border border-border shadow-xs rounded-2xl overflow-hidden select-none">
            <div className="h-20 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary" />
            <CardContent className="pt-0 relative px-4 pb-5 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary text-primary-foreground border-4 border-card flex items-center justify-center font-extrabold text-xl shadow-md mx-auto -mt-8 mb-3">
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <h2 className="font-bold text-base text-foreground tracking-tight truncate">
                {user?.name}
              </h2>
              <span className="text-xs text-muted-foreground truncate block mb-3">
                {user?.email}
              </span>
              <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-[10px] px-2.5 py-0.5">
                {user?.role} Account
              </Badge>
            </CardContent>
          </Card>

          <div className="bg-card border border-border rounded-2xl p-2 shadow-xs space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'hover:bg-secondary/70 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-3">
          <Card className="bg-card border border-border shadow-xs rounded-2xl p-6 min-h-[500px]">
            {/* TAB 1: Profile */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-foreground">
                    My Profile Settings
                  </h3>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    Manage your personal profile details. Changes are saved to your account.
                  </p>
                </div>

                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider block">
                      Full Name
                    </label>
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Your name"
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Input
                        value={user?.email || ''}
                        disabled
                        className="bg-secondary/50 border-dashed rounded-xl"
                      />
                      <Mail className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider block">
                      Account Role
                    </label>
                    <div className="relative">
                      <Input
                        value={user?.role || ''}
                        disabled
                        className="bg-secondary/50 border-dashed rounded-xl"
                      />
                      <Shield className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="font-semibold rounded-xl px-5 cursor-pointer"
                  >
                    {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </div>
            )}

            {/* TAB 2: Bids */}
            {activeTab === 'bids' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-foreground">
                    Auctions I Bid On
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    Lots where you have placed one or more bids.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {bids.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-sm">
                      You haven&apos;t bid on any items yet.
                    </div>
                  ) : (
                    bids.map((auction) => (
                      <div
                        key={String(auction.id)}
                        onClick={() => navigate(`/auction/${auction.id}`)}
                        className="flex gap-4 p-3.5 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl cursor-pointer transition"
                      >
                        <div className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border flex items-center justify-center">
                          {auction.imageUrl ? (
                            <img
                              src={auction.imageUrl}
                              alt={auction.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-muted-foreground text-[10px] font-medium">
                              No Img
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <h4 className="font-bold text-sm text-foreground truncate">
                            {auction.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Ends: {formatDate(auction.endTime)}
                          </p>
                        </div>
                        <div className="shrink-0 flex flex-col justify-center items-end">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">
                            Current Price
                          </span>
                          <span className="font-extrabold text-primary text-sm tabular-nums">
                            {formatPrice(auction.currentPrice)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Listings */}
            {activeTab === 'listings' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-foreground">
                    My Published Listings
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    Items you have listed for auction.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {listings.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-sm">
                      You haven&apos;t published any auctions yet.
                    </div>
                  ) : (
                    listings.map((auction) => (
                      <div
                        key={String(auction.id)}
                        onClick={() => navigate(`/auction/${auction.id}`)}
                        className="flex gap-4 p-3.5 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl cursor-pointer transition"
                      >
                        <div className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border flex items-center justify-center">
                          {auction.imageUrl ? (
                            <img
                              src={auction.imageUrl}
                              alt={auction.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-muted-foreground text-[10px] font-medium">
                              No Img
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <h4 className="font-bold text-sm text-foreground truncate">
                            {auction.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {auction.category} • {formatPrice(auction.currentPrice)}
                          </p>
                        </div>
                        <div className="shrink-0 flex flex-col justify-center items-end">
                          <Badge
                            className={`font-bold text-[10px] px-2.5 py-0.5 ${
                              auction.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                                : 'bg-red-500/10 text-red-600 border-red-500/20'
                            }`}
                          >
                            {auction.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: Watchlist */}
            {activeTab === 'watchlist' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-foreground">
                    Saved Watchlist
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    Track pricing and deadlines on your saved listings.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {watchlist.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-sm">
                      Your watchlist is empty. Save listings from the marketplace to track them here.
                    </div>
                  ) : (
                    watchlist.map((auction) => (
                      <div
                        key={String(auction.id)}
                        className="flex gap-4 p-3.5 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl transition"
                      >
                        <div
                          onClick={() => navigate(`/auction/${auction.id}`)}
                          className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border cursor-pointer flex items-center justify-center"
                        >
                          {auction.imageUrl ? (
                            <img
                              src={auction.imageUrl}
                              alt={auction.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-muted-foreground text-[10px]">No Img</span>
                          )}
                        </div>

                        <div
                          onClick={() => navigate(`/auction/${auction.id}`)}
                          className="min-w-0 flex-1 flex flex-col justify-center cursor-pointer"
                        >
                          <h4 className="font-bold text-sm text-foreground truncate">
                            {auction.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                            {auction.category} • {formatPrice(auction.currentPrice)}
                          </p>
                        </div>

                        <div className="shrink-0 flex items-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveWatchlist(auction.id)}
                            className="text-red-500 hover:bg-red-500/10 rounded-xl cursor-pointer"
                            title="Remove from watchlist"
                          >
                            <Heart className="w-4 h-4 fill-current" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: Rewards Hub */}
            {activeTab === 'rewards' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-primary/10 border border-primary/20 rounded-2xl p-4 select-none">
                  <div>
                    <h3 className="text-xs font-bold uppercase text-primary tracking-wider">
                      Rewards Points Balance
                    </h3>
                    <span className="text-xs text-muted-foreground mt-0.5 block">
                      Earn 50 pts per bid and 200 pts per new listing
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-6 h-6 text-primary" />
                    <span className="text-2xl sm:text-3xl font-extrabold text-primary tabular-nums">
                      {points} pts
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                    Redeem Rewards Catalog
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        id: 'gc10',
                        name: '$10 Wallet Gift Card',
                        cost: 200,
                        icon: CreditCard,
                        desc: 'Adds $10 virtual wallet balance',
                      },
                      {
                        id: 'gc50',
                        name: '$50 Wallet Gift Card',
                        cost: 800,
                        icon: CreditCard,
                        desc: 'Adds $50 virtual wallet balance',
                      },
                      {
                        id: 'booster',
                        name: 'Listing Promotion Credit',
                        cost: 300,
                        icon: TrendingUp,
                        desc: 'Promote a listing to Featured Lots',
                      },
                      {
                        id: 'vip',
                        name: 'Verified Bidder Badge',
                        cost: 1000,
                        icon: Shield,
                        desc: 'Unlocks verified bidder status',
                      },
                    ].map((reward) => {
                      const RewardIcon = reward.icon
                      const canRedeem = points >= reward.cost
                      return (
                        <div
                          key={reward.id}
                          className="border border-border rounded-xl p-4 bg-secondary/20 flex flex-col justify-between gap-3"
                        >
                          <div className="flex gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <RewardIcon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-sm text-foreground truncate">
                                {reward.name}
                              </h5>
                              <p className="text-xs text-muted-foreground mt-0.5">{reward.desc}</p>
                            </div>
                          </div>
                          <div className="flex justify-between items-center pt-1 mt-auto">
                            <span className="text-xs font-bold text-primary tabular-nums">
                              {reward.cost} points
                            </span>
                            <Button
                              size="sm"
                              disabled={!canRedeem}
                              onClick={() =>
                                handleRedeemReward(reward.id, reward.name, reward.cost)
                              }
                              className="rounded-lg font-semibold text-xs h-8 px-3 cursor-pointer"
                            >
                              Redeem
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                    Redeemed Codes
                  </h4>
                  {inventory.length === 0 ? (
                    <p className="text-xs text-muted-foreground bg-secondary/20 p-3 rounded-xl border border-dashed text-center">
                      No redeemed codes yet. Redeem points above to generate voucher codes.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {inventory.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center bg-secondary/35 border border-border p-3 rounded-xl text-xs font-medium"
                        >
                          <span className="text-foreground truncate pr-2">{item}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const code = item.split('Code: ')[1]?.replace(')', '')
                              if (code) {
                                navigator.clipboard.writeText(code)
                                toast.success('Promo code copied!')
                              }
                            }}
                            className="h-7 rounded-lg text-[11px] font-semibold shrink-0 flex gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" /> Copy
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: Wallet / Gift Cards */}
            {activeTab === 'giftcards' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4 select-none">
                  <div>
                    <h3 className="text-xs font-bold uppercase text-primary tracking-wider">
                      Virtual Account Balance
                    </h3>
                    <span className="text-xs text-muted-foreground mt-0.5 block">
                      Redeem promo codes or reward vouchers for promotional credits
                    </span>
                  </div>
                  <span className="text-3xl font-extrabold text-foreground tabular-nums">
                    ${walletBalance.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-4 border border-border rounded-2xl p-4 bg-secondary/20 max-w-md">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-foreground">
                      Redeem Gift Card or Promo Code
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Enter a promo or voucher code below.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="e.g. WELCOME100"
                      className="bg-card uppercase rounded-xl"
                    />
                    <Button
                      onClick={handleClaimPromoCode}
                      className="font-semibold rounded-xl px-5 cursor-pointer"
                    >
                      Redeem
                    </Button>
                  </div>

                  <div className="bg-secondary/40 border border-border/80 rounded-xl p-3 text-xs text-muted-foreground space-y-1">
                    <span className="font-bold flex items-center gap-1.5 text-foreground mb-1">
                      <Info className="w-3.5 h-3.5 text-primary" />
                      Available Test Promo Codes:
                    </span>
                    <div>
                      •{' '}
                      <code className="font-bold text-foreground bg-secondary px-1.5 py-0.5 rounded">
                        WELCOME100
                      </code>{' '}
                      — $100.00 credit
                    </div>
                    <div>
                      •{' '}
                      <code className="font-bold text-foreground bg-secondary px-1.5 py-0.5 rounded">
                        AUCTION50
                      </code>{' '}
                      — $50.00 credit
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                    Claim History
                  </h4>
                  {redeemedCodes.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No redeemed codes yet.</p>
                  ) : (
                    <div className="divide-y divide-border/60">
                      {redeemedCodes.map((code, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2.5 text-xs font-medium text-muted-foreground"
                        >
                          <span>Promo Code: {code}</span>
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Claimed
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 7: Notifications */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-foreground">
                    Notification Preferences
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    Configure how you receive outbid and auction status alerts.
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  {[
                    {
                      key: 'emailAlerts',
                      label: 'Email Alerts',
                      desc: 'Receive bid confirmations and summaries at your registered email.',
                    },
                    {
                      key: 'smsAlerts',
                      label: 'SMS Notifications',
                      desc: 'Receive text alerts when you are outbid.',
                    },
                    {
                      key: 'toastAlerts',
                      label: 'In-App Toast Alerts',
                      desc: 'Display live pop-up notifications when an auction event occurs.',
                    },
                    {
                      key: 'outbidAlerts',
                      label: 'Immediate Outbid Warnings',
                      desc: 'Receive real-time alerts the moment another bidder outbids you.',
                    },
                  ].map((notif) => {
                    const active = notifications[notif.key as keyof typeof notifications]
                    return (
                      <div
                        key={notif.key}
                        className="flex items-start justify-between gap-4 p-4 border border-border rounded-xl bg-secondary/20 select-none"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-foreground block">
                            {notif.label}
                          </span>
                          <p className="text-xs text-muted-foreground mt-0.5">{notif.desc}</p>
                        </div>
                        <button
                          onClick={() => handleToggleNotif(notif.key as keyof typeof notifications)}
                          className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                            active ? 'bg-primary' : 'bg-secondary border border-border'
                          }`}
                          aria-label={`Toggle ${notif.label}`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-xs ${
                              active ? 'right-1' : 'left-1'
                            }`}
                          />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </Card>
        </div>
        </div>
      </div>
    </div>
  )
}
