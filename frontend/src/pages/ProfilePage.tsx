import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { useAuctionStore } from '@/store/auctionStore'
import axiosInstance from '@/lib/api'
import { Auction } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Loader2, Package, Gavel, Mail, ShieldAlert, Heart, 
  Gift, CreditCard, Bell, User as UserIcon, Check, Copy, Sparkles, Shield
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

export function ProfilePage() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { setUser } = useAuthStore()
  const { auctions, fetchAuctions } = useAuctionStore()

  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab = tabParam || 'profile'
  const setActiveTab = (newTab: string) => {
    setSearchParams({ tab: newTab })
  }

  // User details editing state
  const [editName, setEditName] = useState(user?.name || '')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)

  // API Data
  const [listings, setListings] = useState<Auction[]>([])
  const [bids, setBids] = useState<Auction[]>([])
  const [loading, setLoading] = useState(true)

  // Watchlist State
  const [watchlist, setWatchlist] = useState<Auction[]>([])

  // Rewards State
  const [points, setPoints] = useState<number>(500)
  const [inventory, setInventory] = useState<string[]>([])

  // Wallet / Gift Cards State
  const [walletBalance, setWalletBalance] = useState<number>(0)
  const [promoCode, setPromoCode] = useState<string>('')
  const [redeemedCodes, setRedeemedCodes] = useState<string[]>([])

  // Notification State
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    toastAlerts: true,
    outbidAlerts: true,
  })

  // Hydrate custom balances & preferences from localStorage
  useEffect(() => {
    if (!isAuthenticated) return

    // 1. Points
    const savedPoints = localStorage.getItem('rewards_points')
    if (savedPoints) {
      setPoints(parseInt(savedPoints))
    } else {
      localStorage.setItem('rewards_points', '500')
    }

    // 2. Inventory
    const savedInventory = localStorage.getItem('rewards_inventory')
    if (savedInventory) {
      setInventory(JSON.parse(savedInventory))
    }

    // 3. Wallet
    const savedWallet = localStorage.getItem('virtual_balance')
    if (savedWallet) {
      setWalletBalance(parseFloat(savedWallet))
    } else {
      localStorage.setItem('virtual_balance', '0.00')
    }

    // 4. Redeemed promo codes
    const savedCodes = localStorage.getItem('redeemed_promo_codes')
    if (savedCodes) {
      setRedeemedCodes(JSON.parse(savedCodes))
    }

    // 5. Notification preferences
    const savedNotifs = localStorage.getItem('notification_settings')
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs))
    }

    // 6. Name
    if (user?.name) {
      setEditName(user.name)
    }
  }, [isAuthenticated, user?.name])

  // Fetch profiles listings, bids, and compile watchlist
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    const fetchProfileData = async () => {
      setLoading(true)
      try {
        // Fetch active auctions from store if empty, to match watchlist metadata
        if (auctions.length === 0) {
          await fetchAuctions()
        }

        const [listingsRes, bidsRes] = await Promise.all([
          axiosInstance.get<Auction[]>('/auctions/my-listings'),
          axiosInstance.get<Auction[]>('/auctions/my-bids')
        ])

        setListings(listingsRes.data)
        setBids(bidsRes.data)

        // Compile Watchlist
        const watchedStr = localStorage.getItem('watchlist_auctions')
        const watchedIds: string[] = watchedStr ? JSON.parse(watchedStr) : []
        
        // Find matching auctions from fetched listings or search database
        const allAuctions = useAuctionStore.getState().auctions
        const filteredWatched = allAuctions.filter(a => watchedIds.includes(a.id))
        setWatchlist(filteredWatched)

      } catch (err) {
        console.error('Failed to load profile data', err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [isAuthenticated, navigate, auctions.length])


  // 1. Handle Update Profile Name
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editName.trim()) {
      toast.error('Name cannot be empty')
      return
    }

    setIsUpdatingProfile(true)
    setTimeout(() => {
      if (user) {
        const updatedUser = { ...user, name: editName.trim() }
        setUser(updatedUser)
        toast.success('Profile updated successfully!')
      }
      setIsUpdatingProfile(false)
    }, 1000)
  }

  // 2. Handle Watchlist removal
  const handleRemoveWatchlist = (auctionId: string) => {
    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr) : []
    watchedIds = watchedIds.filter(id => id !== auctionId)
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))

    setWatchlist(prev => prev.filter(a => a.id !== auctionId))
    toast.success('Removed from watchlist')
  }

  // 3. Handle Reward Redemption
  const handleRedeemReward = (rewardId: string, rewardName: string, cost: number) => {
    if (points < cost) {
      toast.error('Insufficient reward points!')
      return
    }

    const newPoints = points - cost
    setPoints(newPoints)
    localStorage.setItem('rewards_points', String(newPoints))

    // Add code or voucher to inventory
    const randomCode = `${rewardId.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`
    const inventoryItem = `${rewardName} (Code: ${randomCode})`
    const newInventory = [inventoryItem, ...inventory]
    setInventory(newInventory)
    localStorage.setItem('rewards_inventory', JSON.stringify(newInventory))

    toast.success(`Redeemed ${rewardName}! Code added to your inventory.`)
  }

  // 4. Handle Gift Card/Promo Code claim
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
    toast.success(`Succesfully added $${claimValue}.00 to your wallet!`)
  }

  // 5. Handle Toggle Notification settings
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
    { id: 'giftcards', label: 'Gift Cards', icon: CreditCard },
    { id: 'notifications', label: 'Preferences', icon: Bell },
  ]

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Profile Card & Vertical Menu Navigation */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-card border border-border shadow-sm rounded-2xl overflow-hidden select-none">
            <div className="h-20 bg-gradient-to-r from-primary/30 to-primary/10"></div>
            <CardContent className="pt-0 relative px-4 pb-5 text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground border-4 border-card flex items-center justify-center font-black text-2xl shadow-md mx-auto -mt-8 mb-3">
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <h2 className="font-black text-base text-foreground tracking-tight truncate">{user?.name}</h2>
              <span className="text-xs text-muted-foreground truncate block mb-3">{user?.email}</span>
              <Badge className="bg-primary/15 text-primary border-primary/20 font-bold text-[10px] px-2 py-0.5">
                {user?.role} Account
              </Badge>
            </CardContent>
          </Card>

          {/* Navigation Tabs List */}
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
                      : 'hover:bg-secondary/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Column: Dynamic Panel View */}
        <div className="lg:col-span-3">
          <Card className="bg-card border border-border shadow-sm rounded-2xl p-6 min-h-[500px]">
            
            {/* TAB 1: Profile Details Form */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-foreground">My Profile Settings</h3>
                  <p className="text-muted-foreground text-xs">Update your personal account credentials here.</p>
                </div>
                
                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <label className="text-xs font-black uppercase text-muted-foreground tracking-wider block">Full Name</label>
                    <Input 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black uppercase text-muted-foreground tracking-wider block">Email Address (Locked)</label>
                    <div className="relative">
                      <Input value={user?.email || ''} disabled className="bg-secondary/50 border-dashed" />
                      <Mail className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black uppercase text-muted-foreground tracking-wider block">User Role</label>
                    <div className="relative">
                      <Input value={user?.role || ''} disabled className="bg-secondary/50 border-dashed" />
                      <Shield className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

                  <Button type="submit" disabled={isUpdatingProfile} className="font-bold rounded-xl px-5">
                    {isUpdatingProfile ? 'Saving...' : 'Save Profile Details'}
                  </Button>
                </form>
              </div>
            )}

            {/* TAB 2: Auctions Bid On */}
            {activeTab === 'bids' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-foreground">Auctions I Bid On</h3>
                  <p className="text-muted-foreground text-xs">Active tracking list for auctions you have posted bids to.</p>
                </div>

                <div className="space-y-3 pt-2">
                  {bids.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-xs font-semibold">
                      You haven't bid on any items yet.
                    </div>
                  ) : (
                    bids.map((auction) => (
                      <div
                        key={auction.id}
                        onClick={() => navigate(`/auction/${auction.id}`)}
                        className="flex gap-4 p-3 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl cursor-pointer transition"
                      >
                        <div className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border flex items-center justify-center">
                          {auction.imageUrl ? (
                            <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center text-muted-foreground text-[10px] font-medium text-center leading-tight p-1 select-none">
                              No Img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <h4 className="font-bold text-xs text-foreground truncate">{auction.title}</h4>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Ends: {formatDate(auction.endTime)}</p>
                        </div>
                        <div className="shrink-0 flex flex-col justify-center items-end">
                          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wide">Current Price</span>
                          <span className="font-black text-primary text-sm">${auction.currentPrice}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Published Listings */}
            {activeTab === 'listings' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-foreground">My Published Listings</h3>
                  <p className="text-muted-foreground text-xs">Items you are currently selling on the marketplace.</p>
                </div>

                <div className="space-y-3 pt-2">
                  {listings.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-xs font-semibold">
                      You haven't published any items for auction yet.
                    </div>
                  ) : (
                    listings.map((auction) => (
                      <div
                        key={auction.id}
                        onClick={() => navigate(`/auction/${auction.id}`)}
                        className="flex gap-4 p-3 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl cursor-pointer transition"
                      >
                        <div className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border flex items-center justify-center">
                          {auction.imageUrl ? (
                            <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center text-muted-foreground text-[10px] font-medium text-center leading-tight p-1 select-none">
                              No Img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <h4 className="font-bold text-xs text-foreground truncate">{auction.title}</h4>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Category: {auction.category}</p>
                        </div>
                        <div className="shrink-0 flex flex-col justify-center items-end">
                          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wide">Status</span>
                          <Badge className={`font-black text-[9px] mt-0.5 px-2 py-0.5 ${
                            auction.status === 'ACTIVE' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'
                          }`}>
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
                  <h3 className="text-lg font-black tracking-tight text-foreground">My Watchlist</h3>
                  <p className="text-muted-foreground text-xs">Bookmark listings to observe price action and bid deadlines.</p>
                </div>

                <div className="space-y-3 pt-2">
                  {watchlist.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-xs font-semibold">
                      Your watchlist is empty. Bookmark auctions to track them here.
                    </div>
                  ) : (
                    watchlist.map((auction) => (
                      <div
                        key={auction.id}
                        className="flex gap-4 p-3 bg-secondary/35 hover:bg-secondary/65 border border-border rounded-xl transition group relative"
                      >
                        <div 
                          onClick={() => navigate(`/auction/${auction.id}`)}
                          className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border cursor-pointer flex items-center justify-center"
                        >
                          {auction.imageUrl ? (
                            <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center text-muted-foreground text-[10px] font-medium text-center leading-tight p-1 select-none">
                              No Img
                            </div>
                          )}
                        </div>
                        
                        <div 
                          onClick={() => navigate(`/auction/${auction.id}`)}
                          className="min-w-0 flex-1 flex flex-col justify-center cursor-pointer"
                        >
                          <h4 className="font-bold text-xs text-foreground truncate">{auction.title}</h4>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Category: {auction.category} • Price: ${auction.currentPrice}</p>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveWatchlist(auction.id)}
                            className="text-red-500 hover:bg-red-500/10 rounded-xl"
                            title="Remove Watchlist"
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
                <div className="flex justify-between items-center bg-primary/10 border border-primary/20 rounded-2xl p-4 shadow-inner select-none">
                  <div>
                    <h3 className="text-xs font-black uppercase text-primary tracking-wider">Rewards Points Balance</h3>
                    <span className="text-xs text-muted-foreground mt-0.5 block">Earn points by placing bids and listing products</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                    <span className="text-3xl font-black text-primary">{points} pts</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-muted-foreground tracking-wider">Redeem Rewards Catalog</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { id: 'gc10', name: '$10 Wallet Gift Card', cost: 200, icon: CreditCard, desc: 'Adds $10 virtual wallet balance' },
                      { id: 'gc50', name: '$50 Wallet Gift Card', cost: 800, icon: CreditCard, desc: 'Adds $50 virtual wallet balance' },
                      { id: 'booster', name: 'Premium Listing Booster', cost: 300, icon: Sparkles, desc: 'Promote a listing to Sponsored feed' },
                      { id: 'vip', name: 'VIP Bidder Profile Badge', cost: 1000, icon: UserIcon, desc: 'Unlocks VIP verified status badge' },
                    ].map((reward) => {
                      const RewardIcon = reward.icon
                      const canRedeem = points >= reward.cost
                      return (
                        <div key={reward.id} className="border border-border rounded-xl p-4 bg-secondary/20 flex flex-col justify-between gap-3 relative overflow-hidden">
                          <div className="flex gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                              <RewardIcon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-xs text-foreground truncate">{reward.name}</h5>
                              <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">{reward.desc}</p>
                            </div>
                          </div>
                          <div className="flex justify-between items-center pt-1 mt-auto">
                            <span className="text-xs font-black text-primary">{reward.cost} points</span>
                            <Button
                              size="sm"
                              disabled={!canRedeem}
                              onClick={() => handleRedeemReward(reward.id, reward.name, reward.cost)}
                              className="rounded-lg font-bold text-[11px] h-8 px-3"
                            >
                              Redeem Item
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Redeemed Inventory */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-black uppercase text-muted-foreground tracking-wider">Redeemed Code Inventory</h4>
                  {inventory.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic bg-secondary/15 p-3 rounded-xl border border-dashed text-center">
                      No redeemed codes in inventory yet. Redeem points to get promo codes.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {inventory.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-secondary/35 border border-border p-3 rounded-xl text-xs font-medium">
                          <span className="text-foreground truncate pr-2">{item}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const code = item.split('Code: ')[1]?.replace(')', '')
                              if (code) {
                                navigator.clipboard.writeText(code)
                                toast.success('Promo Code copied to clipboard!')
                              }
                            }}
                            className="h-7 rounded-lg text-[10px] font-bold shrink-0 flex gap-1"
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

            {/* TAB 6: Gift Cards / Wallet */}
            {activeTab === 'giftcards' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm select-none">
                  <div>
                    <h3 className="text-xs font-black uppercase text-primary tracking-wider">Virtual Account Balance</h3>
                    <span className="text-xs text-muted-foreground mt-0.5 block">Use virtual funds to pay for list boosts and promotional items</span>
                  </div>
                  <span className="text-3xl font-black text-foreground">${walletBalance.toFixed(2)}</span>
                </div>

                {/* Redeem Form */}
                <div className="space-y-4 border border-border rounded-2xl p-4 bg-secondary/20 max-w-md">
                  <div>
                    <h4 className="text-xs font-black uppercase text-foreground">Redeem Gift Card or Promo Code</h4>
                    <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">Claim promo credits or voucher codes earned from your points catalog.</p>
                  </div>

                  <div className="flex gap-2">
                    <Input 
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="e.g. WELCOME100"
                      className="bg-card uppercase"
                    />
                    <Button onClick={handleClaimPromoCode} className="font-bold rounded-xl px-5">
                      Redeem
                    </Button>
                  </div>

                  <div className="bg-secondary/40 border border-border/80 rounded-xl p-3 text-[10px] text-muted-foreground leading-normal space-y-1">
                    <span className="font-bold block text-foreground mb-0.5">ℹ️ Quick Promo Codes for Testing:</span>
                    <div>• <code className="font-bold text-foreground bg-secondary px-1 py-0.5 rounded">WELCOME100</code> - Claim $100.00 virtual credit</div>
                    <div>• <code className="font-bold text-foreground bg-secondary px-1 py-0.5 rounded">AUCTION50</code> - Claim $50.00 virtual credit</div>
                  </div>
                </div>

                {/* Claim History */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase text-muted-foreground tracking-wider">Claim Transaction History</h4>
                  {redeemedCodes.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic">No transaction history found.</p>
                  ) : (
                    <div className="divide-y divide-border/60">
                      {redeemedCodes.map((code, index) => (
                        <div key={index} className="flex justify-between items-center py-2 text-xs font-medium text-muted-foreground select-none">
                          <span>Promo Code Claim: {code}</span>
                          <span className="text-green-600 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Claimed
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 7: Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-foreground">Notification Preferences</h3>
                  <p className="text-muted-foreground text-xs">Configure how you receive outbid and listing alerts.</p>
                </div>

                <div className="space-y-4 pt-2">
                  {[
                    { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive bid confirmations and daily summaries at your registered address.' },
                    { key: 'smsAlerts', label: 'SMS Notifications', desc: 'Receive instant text messages when you are outbid (Standard rates apply).' },
                    { key: 'toastAlerts', label: 'In-App Toast Alerts', desc: 'Receive real-time floating banners in the upper corner of the application screen.' },
                    { key: 'outbidAlerts', label: 'Immediate Outbid Warnings', desc: 'Receive priority updates the moment another buyer places a higher bid.' },
                  ].map((notif) => {
                    const active = notifications[notif.key as keyof typeof notifications]
                    return (
                      <div key={notif.key} className="flex items-start justify-between gap-4 p-4 border border-border/80 rounded-xl bg-secondary/15 select-none">
                        <div className="min-w-0">
                          <span className="font-bold text-xs text-foreground block">{notif.label}</span>
                          <p className="text-[10px] text-muted-foreground mt-0.5 leading-normal">{notif.desc}</p>
                        </div>
                        <button
                          onClick={() => handleToggleNotif(notif.key as keyof typeof notifications)}
                          className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                            active ? 'bg-primary' : 'bg-secondary border border-border'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${
                            active ? 'right-1' : 'left-1'
                          }`} />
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
  )
}
