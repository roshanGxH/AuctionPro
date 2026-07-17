import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuctionStore } from '@/store/auctionStore'
import { useAuth } from '@/hooks/useAuth'
import { AuctionCard } from '@/components/auctions/AuctionCard'
import { AuctionFilter } from '@/components/auctions/AuctionFilter'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { ChevronLeft, ChevronRight, Store, Bookmark, User, Video, Image, Smile, TrendingUp, Sparkles, Laptop, Shirt, Watch, Gamepad2, Camera } from 'lucide-react'
import { CreateListingModal } from '@/components/auctions/CreateListingModal'
import { formatPrice } from '@/lib/utils'
import { toast } from 'sonner'

export function HomePage() {
  const navigate = useNavigate()
  const { auctions, filters, isLoading, totalPages, currentPage, fetchAuctions, setFilters } =
    useAuctionStore()
  const { isAuthenticated, user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchAuctions(filters)
  }, [])

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setFilters({ page: currentPage - 1 })
      fetchAuctions({ ...filters, page: currentPage - 1 })
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setFilters({ page: currentPage + 1 })
      fetchAuctions({ ...filters, page: currentPage + 1 })
    }
  }

  const boostedStr = localStorage.getItem('boosted_auctions')
  const boostedList = boostedStr ? JSON.parse(boostedStr) : []
  const trendingAuctions = [...auctions]
    .filter((auction) => auction.status === 'ACTIVE')
    .sort((a, b) => {
      const aBoosted = boostedList.includes(a.id)
      const bBoosted = boostedList.includes(b.id)
      if (aBoosted && !bBoosted) return -1
      if (!aBoosted && bBoosted) return 1
      return 0
    })
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Flipkart-style Category Bar */}
        <div className="bg-card border border-border rounded-xl py-2 px-4 shadow-sm mb-4 overflow-x-auto scrollbar-none flex justify-start md:justify-center items-center gap-6 select-none">
          {[
            { label: 'For You', value: undefined, icon: Sparkles },
            { label: 'Electronics', value: 'Electronics', icon: Laptop },
            { label: 'Fashion', value: 'Fashion', icon: Shirt },
            { label: 'Watches', value: 'Watches', icon: Watch },
            { label: 'Gaming', value: 'Gaming', icon: Gamepad2 },
            { label: 'Photography', value: 'Photography', icon: Camera },
          ].map((item) => {
            const isActive = filters.category === item.value
            const IconComponent = item.icon

            return (
              <button
                key={item.label}
                onClick={() => {
                  setFilters({ category: item.value })
                  fetchAuctions({ ...filters, category: item.value })
                }}
                className={`flex flex-col items-center gap-1 shrink-0 px-3 py-0.5 cursor-pointer transition-all border-b-2 relative ${
                  isActive
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:scale-105'
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isActive 
                    ? 'bg-primary/10 text-primary shadow-inner scale-105' 
                    : 'bg-secondary/80 text-muted-foreground'
                }`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold tracking-wide">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Sidebar (Col span 3) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20 self-start space-y-2">
            {isAuthenticated && (
              <div onClick={() => navigate('/profile')} className="flex items-center gap-3 p-2.5 hover:bg-secondary/60 rounded-xl cursor-pointer transition select-none">
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-sm">
                  {user?.name?.slice(0, 2).toUpperCase()}
                </div>
                <span className="font-semibold text-sm">{user?.name}</span>
              </div>
            )}
            
            <div onClick={() => navigate('/')} className="flex items-center gap-3 p-2.5 hover:bg-secondary/60 rounded-xl cursor-pointer transition select-none">
              <div className="w-9 h-9 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                <Store className="w-5 h-5" />
              </div>
              <span className="font-semibold text-sm">Marketplace</span>
            </div>

            <div 
              onClick={() => navigate(isAuthenticated ? '/profile?tab=watchlist' : '/login?redirect=watchlist')}
              className="flex items-center gap-3 p-2.5 hover:bg-secondary/60 rounded-xl cursor-pointer transition select-none"
            >
              <div className="w-9 h-9 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold">
                <Bookmark className="w-5 h-5" />
              </div>
              <span className="font-semibold text-sm">Saved Listings</span>
            </div>

            {isAuthenticated && (
              <div onClick={() => navigate('/profile?tab=profile')} className="flex items-center gap-3 p-2.5 hover:bg-secondary/60 rounded-xl cursor-pointer transition select-none">
                <div className="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <span className="font-semibold text-sm">My Profile</span>
              </div>
            )}

            <hr className="border-border/80 my-2 px-2" />

            {/* Quick Filters */}
            <div className="pt-2">
              <h3 className="px-2 text-sm font-semibold text-muted-foreground mb-2 select-none">Filter Listings</h3>
              <AuctionFilter />
            </div>
          </div>

          {/* Center Column - Feed (Col span 6) */}
          <div className="col-span-1 lg:col-span-6 space-y-4">
            
            {/* Facebook-style Composer (What's on your mind?) */}
            {isAuthenticated ? (
              <div className="bg-card border border-border shadow-sm rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 shrink-0 text-sm">
                    {user?.name?.slice(0, 2).toUpperCase()}
                  </div>
                  
                  {/* Clicking this text bar will open the CreateListingModal */}
                  <CreateListingModal 
                    trigger={
                      <div className="flex-1 bg-secondary hover:bg-secondary/80 transition rounded-full px-4 py-2.5 text-muted-foreground text-sm cursor-pointer select-none">
                        Sell something on AuctionPro, {user?.name?.split(' ')[0]}...
                      </div>
                    }
                  />

                  <div className="shrink-0">
                    <CreateListingModal />
                  </div>
                </div>
                
                <hr className="border-border" />
                
                <div className="flex items-center justify-between pt-1 text-muted-foreground font-semibold text-xs md:text-sm select-none">
                  {/* Live Bid Button */}
                  <div 
                    onClick={() => {
                      toast.info("Real-Time WebSockets is Active", {
                        description: "You are currently synced to the live bidding streams."
                      })
                      window.dispatchEvent(new CustomEvent('open-customer-care'))
                    }}
                    className="flex items-center justify-center gap-2 hover:bg-secondary/50 p-2 rounded-lg cursor-pointer flex-1 transition text-red-500"
                  >
                    <Video className="w-5 h-5" />
                    <span>Live Bid</span>
                  </div>

                  {/* Photo/Video Button with hidden Native File input selector */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 hover:bg-secondary/50 p-2 rounded-lg cursor-pointer flex-1 transition text-green-500"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          toast.success(`Selected file: ${e.target.files[0].name}`)
                        }
                      }} 
                    />
                    <Image className="w-5 h-5" />
                    <span>Photo/Video</span>
                  </div>

                  {/* Activity Button */}
                  <div 
                    onClick={() => navigate('/profile?tab=rewards')}
                    className="flex items-center justify-center gap-2 hover:bg-secondary/50 p-2 rounded-lg cursor-pointer flex-1 transition text-amber-500"
                  >
                    <Smile className="w-5 h-5" />
                    <span>Activity</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border shadow-sm rounded-xl p-6 text-center">
                <p className="mb-4 text-muted-foreground font-medium">Sign in to start bidding on auctions</p>
                <Button onClick={() => navigate('/login')} className="font-semibold px-6 rounded-md">
                  Sign In to Bid
                </Button>
              </div>
            )}

            {/* Feed Listings */}
            <div className="space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-96 rounded-xl" />
                  ))}
                </div>
              ) : auctions.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyTitle>No auctions found</EmptyTitle>
                    <EmptyDescription>Try adjusting your filters or check back later</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : filters.category ? (
                // If a category filter is active, show the vertical feed for that category
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-card border border-border p-4 rounded-xl shadow-sm">
                    <h3 className="text-base font-extrabold text-foreground">
                      Category: {filters.category}
                    </h3>
                    <button
                      onClick={() => {
                        setFilters({ category: undefined })
                        fetchAuctions({ ...filters, category: undefined })
                      }}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Clear Filter
                    </button>
                  </div>
                  <div className="space-y-4">
                    {auctions.map((auction) => (
                      <AuctionCard key={auction.id} auction={auction} />
                    ))}
                  </div>
                </div>
              ) : (
                // Flipkart-style horizontal category sections
                <div className="space-y-6">
                  {['Electronics', 'Fashion', 'Watches', 'Gaming', 'Photography'].map((cat) => {
                    const categoryAuctions = auctions.filter(
                      (a) => a.category.toLowerCase() === cat.toLowerCase()
                    )
                    if (categoryAuctions.length === 0) return null

                    return (
                      <div key={cat} className="bg-card border border-border shadow-sm rounded-xl p-4 space-y-3">
                        <div className="flex justify-between items-center px-1">
                          <h3 className="text-base font-black text-foreground tracking-tight">
                            {cat === 'Photography' ? 'Cameras & Photography' : `Best of ${cat}`}
                          </h3>
                          <button
                            onClick={() => {
                              setFilters({ category: cat })
                              fetchAuctions({ ...filters, category: cat })
                            }}
                            className="text-xs font-bold text-primary hover:underline"
                          >
                            View All
                          </button>
                        </div>

                        {/* Horizontal scroll list */}
                        <div className="flex gap-4 overflow-x-auto pb-3 pt-1 px-1 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent snap-x snap-mandatory">
                          {categoryAuctions.map((auction) => (
                            <div key={auction.id} className="w-[300px] shrink-0 snap-start">
                              <AuctionCard auction={auction} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Pagination */}
            {auctions.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between bg-card border border-border rounded-xl p-4 shadow-sm">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage + 1} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages - 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar (Col span 3) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20 self-start space-y-4">
            {/* Sponsored Section */}
            <div className="bg-card border border-border shadow-sm rounded-xl p-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider select-none">Sponsored</h3>
              <div className="space-y-3">
                {trendingAuctions.map((auction) => (
                  <div key={auction.id} onClick={() => navigate(`/auction/${auction.id}`)} className="flex gap-3 cursor-pointer group select-none">
                    <div className="w-20 h-20 bg-secondary rounded-lg overflow-hidden shrink-0 border border-border">
                      {auction.imageUrl ? (
                        <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted text-xs">No image</div>
                      )}
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <h4 className="text-sm font-bold text-foreground leading-snug truncate group-hover:underline">{auction.title}</h4>
                      <p className="text-xs text-primary font-semibold mt-1">Price: {formatPrice(auction.currentPrice)}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">auctionpro.com</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bidding Contacts Mock */}
            <div className="bg-card border border-border shadow-sm rounded-xl p-4">
              <div className="flex items-center justify-between mb-3 text-muted-foreground select-none">
                <h3 className="text-sm font-semibold uppercase tracking-wider">Active Bidders</h3>
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="space-y-3.5">
                {[
                  { name: "John Doe", status: "Active Bidder", color: "bg-green-500" },
                  { name: "Alice Smith", status: "Watching 3 items", color: "bg-green-500" },
                  { name: "Bob Johnson", status: "Selling a Rolex", color: "bg-amber-500" },
                  { name: "Sarah Lee", status: "Won an auction", color: "bg-green-500" }
                ].map((contact, index) => (
                  <div key={index} className="flex items-center gap-3 select-none">
                    <div className="relative shrink-0">
                      <div className="w-8 h-8 rounded-full bg-secondary text-foreground text-xs font-bold flex items-center justify-center">
                        {contact.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card ${contact.color}`}></span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-medium text-foreground leading-none">{contact.name}</h4>
                      <span className="text-[11px] text-muted-foreground mt-0.5 block truncate">{contact.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  )
}
