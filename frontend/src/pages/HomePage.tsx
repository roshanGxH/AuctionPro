import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuctionStore } from '@/store/auctionStore'
import { useAuth } from '@/hooks/useAuth'
import { AuctionCard } from '@/components/auctions/AuctionCard'
import { AuctionFilter } from '@/components/auctions/AuctionFilter'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import {
  ChevronLeft,
  ChevronRight,
  Store,
  Bookmark,
  User,
  TrendingUp,
  LayoutGrid,
  Laptop,
  Shirt,
  Watch,
  Gamepad2,
  Camera,
  Palette,
  Gavel,
  ArrowUpRight,
  ArrowDownRight,
  Award,
} from 'lucide-react'
import { CreateListingModal } from '@/components/auctions/CreateListingModal'
import { BrandLogo } from '@/components/BrandLogo'
import { formatPrice } from '@/lib/utils'

const CATEGORIES = [
  { label: 'All Lots', value: undefined, icon: LayoutGrid },
  { label: 'Electronics', value: 'Electronics', icon: Laptop },
  { label: 'Fashion', value: 'Fashion', icon: Shirt },
  { label: 'Watches', value: 'Watches', icon: Watch },
  { label: 'Gaming', value: 'Gaming', icon: Gamepad2 },
  { label: 'Photography', value: 'Photography', icon: Camera },
  { label: 'Art & Antiques', value: 'Art & Antiques', icon: Palette },
]

export function HomePage() {
  const navigate = useNavigate()
  const { auctions, filters, isLoading, totalPages, currentPage, fetchAuctions, setFilters } =
    useAuctionStore()
  const { isAuthenticated, user } = useAuth()

  useEffect(() => {
    fetchAuctions(filters)
  }, [])

  const applyCategory = (category: string | undefined) => {
    const nextFilters = { ...filters, category, page: 0 }
    setFilters(nextFilters)
    fetchAuctions(nextFilters)
  }

  const applyType = (type: 'FORWARD' | 'REVERSE' | undefined) => {
    const nextFilters = { ...filters, type, page: 0 }
    setFilters(nextFilters)
    fetchAuctions(nextFilters)
  }

  const handlePrevPage = () => {
    if (currentPage > 0) {
      const nextFilters = { ...filters, page: currentPage - 1 }
      setFilters(nextFilters)
      fetchAuctions(nextFilters)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      const nextFilters = { ...filters, page: currentPage + 1 }
      setFilters(nextFilters)
      fetchAuctions(nextFilters)
    }
  }

  const boostedStr = localStorage.getItem('boosted_auctions')
  const boostedList: string[] = boostedStr ? JSON.parse(boostedStr).map(String) : []
  const featuredAuctions = [...auctions]
    .filter((auction) => auction.status === 'ACTIVE')
    .sort((a, b) => {
      const aBoosted = boostedList.includes(String(a.id))
      const bBoosted = boostedList.includes(String(b.id))
      if (aBoosted && !bBoosted) return -1
      if (!aBoosted && bBoosted) return 1
      return Number(b.bidCount ?? 0) - Number(a.bidCount ?? 0)
    })
    .slice(0, 3)

  const activeCount = auctions.filter((a) => a.status === 'ACTIVE').length
  const forwardCount = auctions.filter((a) => a.type === 'FORWARD').length
  const reverseCount = auctions.filter((a) => a.type === 'REVERSE').length

  const hasActiveFilter = Boolean(
    filters.category || filters.search || filters.type || filters.status
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Marketplace Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 shadow-md border border-slate-800">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" inverted showWordmark={false} />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {activeCount} Live Lots Open
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Curated Live Auctions, Synchronized in Real Time
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Compete in ascending Forward auctions or descending Reverse deals with instant WebSocket price updates and automated lot closing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isAuthenticated ? (
                <CreateListingModal
                  trigger={
                    <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-5 cursor-pointer shadow-sm">
                      + Publish New Lot
                    </Button>
                  }
                />
              ) : (
                <Button
                  onClick={() => navigate('/login')}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-5 cursor-pointer shadow-sm"
                >
                  Sign In to Bid
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => applyType(filters.type === 'REVERSE' ? undefined : 'REVERSE')}
                className="bg-white/10 hover:bg-white/15 text-white border-white/20 rounded-xl font-semibold cursor-pointer"
              >
                {filters.type === 'REVERSE' ? 'Show All Formats' : 'Explore Reverse Lots'}
              </Button>
            </div>
          </div>
        </section>

        {/* Category Strip */}
        <div className="bg-card border border-border rounded-2xl py-2.5 px-4 shadow-xs overflow-x-auto scrollbar-none flex justify-start md:justify-center items-center gap-3 sm:gap-5 select-none">
          {CATEGORIES.map((item) => {
            const isActive = filters.category === item.value
            const IconComponent = item.icon

            return (
              <button
                key={item.label}
                onClick={() => applyCategory(item.value)}
                className={`flex items-center gap-2 shrink-0 px-3.5 py-2 rounded-xl cursor-pointer transition-all text-xs font-semibold ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 self-start space-y-4">
            <div className="bg-card border border-border rounded-2xl p-2.5 shadow-xs space-y-1">
              {isAuthenticated && (
                <button
                  onClick={() => navigate('/profile')}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-secondary/70 rounded-xl cursor-pointer transition text-left"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-xs shrink-0">
                    {user?.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-sm block truncate text-foreground">
                      {user?.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground block truncate">
                      {user?.role === 'ADMIN' ? 'Administrator' : 'Verified Member'}
                    </span>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  applyCategory(undefined)
                }}
                className="w-full flex items-center gap-3 p-2.5 hover:bg-secondary/70 rounded-xl cursor-pointer transition text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <span className="font-semibold text-sm">Browse Marketplace</span>
              </button>

              <button
                onClick={() =>
                  navigate(isAuthenticated ? '/profile?tab=watchlist' : '/login?redirect=watchlist')
                }
                className="w-full flex items-center gap-3 p-2.5 hover:bg-secondary/70 rounded-xl cursor-pointer transition text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center">
                  <Bookmark className="w-4 h-4" />
                </div>
                <span className="font-semibold text-sm">Saved Watchlist</span>
              </button>

              {isAuthenticated && (
                <button
                  onClick={() => navigate('/profile?tab=rewards')}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-secondary/70 rounded-xl cursor-pointer transition text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <span className="font-semibold text-sm">Rewards Hub</span>
                </button>
              )}

              {isAuthenticated && (
                <button
                  onClick={() => navigate('/profile?tab=profile')}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-secondary/70 rounded-xl cursor-pointer transition text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-500/10 text-slate-700 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="font-semibold text-sm">Account Settings</span>
                </button>
              )}
            </div>

            <AuctionFilter />
          </aside>

          {/* Center Column - Marketplace Feed */}
          <div className="col-span-1 lg:col-span-6 space-y-5">
            {/* Hero / Quick Sell & Format Bar */}
            {isAuthenticated ? (
              <div className="bg-card border border-border shadow-xs rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 shrink-0 text-sm">
                    {user?.name?.slice(0, 2).toUpperCase()}
                  </div>

                  <CreateListingModal
                    trigger={
                      <button className="flex-1 text-left bg-secondary/70 hover:bg-secondary transition rounded-xl px-4 py-2.5 text-muted-foreground text-sm cursor-pointer">
                        List an item for auction, {user?.name?.split(' ')[0]}...
                      </button>
                    }
                  />

                  <div className="shrink-0">
                    <CreateListingModal />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/80 text-xs font-semibold">
                  <button
                    onClick={() => applyType(filters.type === 'FORWARD' ? undefined : 'FORWARD')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      filters.type === 'FORWARD'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Forward Auctions
                  </button>

                  <button
                    onClick={() => applyType(filters.type === 'REVERSE' ? undefined : 'REVERSE')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      filters.type === 'REVERSE'
                        ? 'bg-amber-500 text-white'
                        : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    Reverse Auctions
                  </button>

                  <button
                    onClick={() => navigate('/profile?tab=bids')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/60 text-muted-foreground hover:text-foreground transition cursor-pointer ml-auto"
                  >
                    <Gavel className="w-3.5 h-3.5" />
                    My Active Bids
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-primary/8 via-card to-card border border-primary/20 shadow-xs rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-extrabold text-foreground tracking-tight">
                    Real-Time Forward &amp; Reverse Auctions
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Sign in to place live bids, track items in your watchlist, or publish your own listing.
                  </p>
                </div>
                <Button
                  onClick={() => navigate('/login')}
                  className="font-semibold px-5 rounded-xl shrink-0 cursor-pointer"
                >
                  Sign In to Bid
                </Button>
              </div>
            )}

            {/* Feed Listings */}
            <div className="space-y-6">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-80 rounded-2xl" />
                  ))}
                </div>
              ) : auctions.length === 0 ? (
                <div className="bg-card border border-border rounded-2xl p-8">
                  <Empty>
                    <EmptyHeader>
                      <EmptyTitle>No auctions found</EmptyTitle>
                      <EmptyDescription>
                        Try clearing your search or choosing another category.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                  {hasActiveFilter && (
                    <div className="mt-4 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const cleared = {
                            search: undefined,
                            type: undefined,
                            status: undefined,
                            category: undefined,
                            page: 0,
                            pageSize: 20,
                          }
                          setFilters(cleared)
                          fetchAuctions(cleared)
                        }}
                        className="rounded-xl cursor-pointer"
                      >
                        Reset All Filters
                      </Button>
                    </div>
                  )}
                </div>
              ) : hasActiveFilter ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-card border border-border px-4 py-3 rounded-2xl shadow-xs">
                    <div className="text-sm font-bold text-foreground">
                      Showing {auctions.length} matching {auctions.length === 1 ? 'lot' : 'lots'}
                      {filters.category ? ` in ${filters.category}` : ''}
                      {filters.search ? ` for "${filters.search}"` : ''}
                    </div>
                    <button
                      onClick={() => {
                        const cleared = {
                          search: undefined,
                          type: undefined,
                          status: undefined,
                          category: undefined,
                          page: 0,
                          pageSize: 20,
                        }
                        setFilters(cleared)
                        fetchAuctions(cleared)
                      }}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {auctions.map((auction) => (
                      <AuctionCard key={String(auction.id)} auction={auction} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {['Electronics', 'Watches', 'Photography', 'Gaming', 'Fashion', 'Art & Antiques'].map(
                    (cat) => {
                      const categoryAuctions = auctions.filter(
                        (a) => a.category.toLowerCase() === cat.toLowerCase()
                      )
                      if (categoryAuctions.length === 0) return null

                      return (
                        <section
                          key={cat}
                          className="bg-card border border-border shadow-xs rounded-2xl p-4 space-y-3"
                        >
                          <div className="flex justify-between items-center px-1">
                            <h3 className="text-base font-extrabold text-foreground tracking-tight">
                              {cat === 'Photography' ? 'Cameras & Photography' : cat}
                            </h3>
                            <button
                              onClick={() => applyCategory(cat)}
                              className="text-xs font-bold text-primary hover:underline cursor-pointer"
                            >
                              View All ({categoryAuctions.length})
                            </button>
                          </div>

                          <div className="flex gap-4 overflow-x-auto pb-2 pt-1 px-1 snap-x snap-mandatory">
                            {categoryAuctions.map((auction) => (
                              <div key={String(auction.id)} className="w-[290px] shrink-0 snap-start">
                                <AuctionCard auction={auction} />
                              </div>
                            ))}
                          </div>
                        </section>
                      )
                    }
                  )}
                </div>
              )}
            </div>

            {/* Pagination */}
            {auctions.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between bg-card border border-border rounded-2xl p-4 shadow-xs">
                <p className="text-sm text-muted-foreground font-medium">
                  Page {currentPage + 1} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={currentPage === 0}
                    className="rounded-xl cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages - 1}
                    className="rounded-xl cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 self-start space-y-4">
            {/* Featured Lots */}
            <div className="bg-card border border-border shadow-xs rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Featured Lots
                </h3>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('open-advertise-modal'))}
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Promote
                </button>
              </div>
              <div className="space-y-3">
                {featuredAuctions.map((auction) => (
                  <div
                    key={String(auction.id)}
                    onClick={() => navigate(`/auction/${auction.id}`)}
                    className="flex gap-3 p-1.5 -mx-1.5 rounded-xl hover:bg-secondary/50 cursor-pointer group transition"
                  >
                    <div className="w-16 h-16 bg-secondary rounded-xl overflow-hidden shrink-0 border border-border">
                      {auction.imageUrl ? (
                        <img
                          src={auction.imageUrl}
                          alt={auction.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted text-[10px]">
                          No img
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <h4 className="text-xs font-bold text-foreground leading-snug truncate group-hover:text-primary transition">
                        {auction.title}
                      </h4>
                      <p className="text-xs text-primary font-bold mt-1 tabular-nums">
                        {formatPrice(auction.currentPrice)}
                      </p>
                      <span className="text-[10px] text-muted-foreground mt-0.5">
                        {auction.bidCount ?? 0} bids • {auction.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Market Snapshot */}
            <div className="bg-card border border-border shadow-xs rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-muted-foreground">
                <h3 className="text-xs font-bold uppercase tracking-wider">Market Snapshot</h3>
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="bg-secondary/50 rounded-xl p-2.5 border border-border/60">
                  <span className="text-lg font-extrabold text-foreground tabular-nums block">
                    {activeCount}
                  </span>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                    Live Lots
                  </span>
                </div>
                <div className="bg-secondary/50 rounded-xl p-2.5 border border-border/60">
                  <span className="text-lg font-extrabold text-primary tabular-nums block">
                    {forwardCount}/{reverseCount}
                  </span>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                    Fwd / Rev
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Real-time bids sync automatically over WebSockets. Minimum bid step is $100.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
