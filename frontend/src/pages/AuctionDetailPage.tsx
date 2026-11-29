import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuctionStore } from '@/store/auctionStore'
import { useBidStore } from '@/store/bidStore'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/lib/utils'
import { CountdownTimer } from '@/components/auction-detail/CountdownTimer'
import { PriceDisplay } from '@/components/auction-detail/PriceDisplay'
import { BidPanel } from '@/components/auction-detail/BidPanel'
import { BidHistory } from '@/components/auction-detail/BidHistory'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ChevronLeft, Heart, TrendingUp, Share2 } from 'lucide-react'
import { toast } from 'sonner'

function BidChart({ bids }: { bids: any[] }) {
  if (!bids || bids.length === 0) return null

  const chronologicalBids = [...bids].reverse()
  const width = 500
  const height = 150
  const padding = 25

  const minPrice = Math.min(...chronologicalBids.map((b) => b.amount))
  const maxPrice = Math.max(...chronologicalBids.map((b) => b.amount))
  const priceDiff = maxPrice - minPrice || 1

  const points = chronologicalBids
    .map((b, index) => {
      const x = padding + (index / (chronologicalBids.length - 1 || 1)) * (width - 2 * padding)
      const y = height - padding - ((b.amount - minPrice) / priceDiff) * (height - 2 * padding)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <Card className="mb-6 overflow-hidden bg-card border border-border shadow-xs rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2 select-none">
          <TrendingUp className="w-4 h-4 text-primary" />
          Bid Velocity &amp; Price Trend
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="relative w-full h-[150px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
            <line
              x1={padding}
              y1={padding}
              x2={width - padding}
              y2={padding}
              stroke="var(--border)"
              strokeDasharray="3 3"
            />
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="var(--border)"
            />

            {chronologicalBids.length > 1 && (
              <>
                <polyline
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
                <polygon
                  fill="url(#bidGradient)"
                  opacity="0.15"
                  points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
                />
              </>
            )}

            {chronologicalBids.map((b, index) => {
              const x =
                padding + (index / (chronologicalBids.length - 1 || 1)) * (width - 2 * padding)
              const y =
                height - padding - ((b.amount - minPrice) / priceDiff) * (height - 2 * padding)
              return (
                <g key={b.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill="var(--primary)"
                    stroke="var(--card)"
                    strokeWidth="2"
                  />
                </g>
              )
            })}

            <defs>
              <linearGradient id="bidGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute top-1 left-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1.5 rounded select-none tabular-nums">
            Max: ${maxPrice.toFixed(0)}
          </div>
          <div className="absolute bottom-6 left-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1.5 rounded select-none tabular-nums">
            Min: ${minPrice.toFixed(0)}
          </div>
          <div className="absolute bottom-1 right-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1.5 rounded select-none">
            {bids.length} {bids.length === 1 ? 'bid' : 'bids'} placed
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function AuctionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selectedAuction, fetchAuctionDetail, isLoading } = useAuctionStore()
  const { bidHistory, fetchBidHistory, addBid, resetBids, isLoading: bidsLoading } = useBidStore()
  const { subscribe, unsubscribe } = useWebSocket()
  const { isAuthenticated } = useAuth()

  const [isSaved, setIsSaved] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (id) {
      try {
        const watchedStr = localStorage.getItem('watchlist_auctions')
        const watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []
        setIsSaved(watchedIds.includes(String(id)))
      } catch {
        setIsSaved(false)
      }
    }
  }, [id])

  const handleSaveToggle = () => {
    if (!id) return
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your watchlist')
      return
    }
    const idStr = String(id)
    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []

    if (isSaved) {
      watchedIds = watchedIds.filter((item) => item !== idStr)
      toast.success('Removed from watchlist')
    } else {
      if (!watchedIds.includes(idStr)) {
        watchedIds.push(idStr)
      }
      toast.success('Added to watchlist')
    }
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))
    setIsSaved(!isSaved)
  }

  useEffect(() => {
    if (id) {
      resetBids()
      fetchAuctionDetail(id)
      fetchBidHistory(id)
    }
  }, [id, fetchAuctionDetail, fetchBidHistory, resetBids])

  useEffect(() => {
    if (!id || !isAuthenticated) return

    const destination = `/topic/auction/${id}`
    subscribe(destination, (data) => {
      if (data?.type === 'BID_PLACED' && data.bid) {
        addBid(data.bid)
        useAuctionStore.getState().updateAuctionPrice(id, data.bid.amount)
      } else if (data?.type === 'AUCTION_ENDED') {
        useAuctionStore.getState().fetchAuctionDetail(id)
        toast.info('This auction has just ended.')
      }
    })

    return () => {
      unsubscribe(destination)
    }
  }, [id, isAuthenticated, subscribe, unsubscribe, addBid])

  if (isLoading || !selectedAuction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <button
              onClick={() => navigate('/')}
              className="hover:text-foreground transition cursor-pointer"
            >
              Marketplace
            </button>
            <span>/</span>
            <span>{selectedAuction.category}</span>
            <span>/</span>
            <span className="text-foreground font-semibold">Lot #{selectedAuction.id}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="rounded-xl cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Lots
          </Button>
        </div>

        {/* Header */}
        <div className="mb-6 bg-card border border-border rounded-2xl p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                {selectedAuction.title}
              </h1>
              <Badge
                className={`text-xs font-bold px-2.5 py-0.5 ${
                  selectedAuction.status === 'ACTIVE'
                    ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                    : 'bg-red-500/15 text-red-700 border-red-500/30'
                }`}
              >
                {selectedAuction.status}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <button
                  onClick={handleSaveToggle}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    isSaved
                      ? 'border-red-500/30 bg-red-500/10 text-red-600'
                      : 'border-border bg-card hover:bg-secondary/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}

              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  toast.success('Auction link copied')
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card hover:bg-secondary/60 text-xs font-semibold text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-4">
            {selectedAuction.description}
          </p>

          <div className="flex flex-wrap gap-4 text-xs sm:text-sm pt-3 border-t border-border/80">
            <div>
              <span className="text-muted-foreground">Category:</span>
              <span className="ml-1.5 font-semibold text-foreground">
                {selectedAuction.category}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Format:</span>
              <span className="ml-1.5 font-semibold text-foreground">{selectedAuction.type}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Seller:</span>
              <span className="ml-1.5 font-semibold text-foreground">
                {selectedAuction.sellerName || `Seller #${selectedAuction.sellerId}`}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Started:</span>
              <span className="ml-1.5 font-semibold text-foreground">
                {formatDate(selectedAuction.startTime)}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {selectedAuction.imageUrl && !imgError && (
              <Card className="overflow-hidden rounded-2xl border-border shadow-xs">
                <CardContent className="p-3">
                  <img
                    src={selectedAuction.imageUrl}
                    alt={selectedAuction.title}
                    onError={() => setImgError(true)}
                    className="w-full h-80 sm:h-96 object-cover rounded-xl"
                  />
                </CardContent>
              </Card>
            )}

            <BidChart bids={bidHistory} />
            <BidHistory bids={bidHistory} isLoading={bidsLoading} />
          </div>

          <div className="space-y-5">
            <CountdownTimer endTime={selectedAuction.endTime} />
            <PriceDisplay auction={selectedAuction} />

            {isAuthenticated ? (
              <BidPanel auction={selectedAuction} bidCount={bidHistory.length} />
            ) : (
              <Card className="border-primary/20 bg-primary/5 rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-base">Sign in to participate</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Log in to your AuctionPro account to place real-time bids on this item.
                  </p>
                  <Button
                    onClick={() => navigate('/login')}
                    className="w-full rounded-xl font-semibold cursor-pointer"
                  >
                    Sign In to Bid
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
