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
import { ChevronLeft, Heart } from 'lucide-react'
import { toast } from 'sonner'

function BidChart({ bids }: { bids: any[] }) {
  if (!bids || bids.length === 0) return null

  // Sort chronologically (oldest bid to newest bid)
  const chronologicalBids = [...bids].reverse()
  
  // SVG Dimensions: width 500, height 150
  const width = 500
  const height = 150
  const padding = 25
  
  const minPrice = Math.min(...chronologicalBids.map(b => b.amount))
  const maxPrice = Math.max(...chronologicalBids.map(b => b.amount))
  const priceDiff = maxPrice - minPrice || 1
  
  const points = chronologicalBids.map((b, index) => {
    const x = padding + (index / (chronologicalBids.length - 1 || 1)) * (width - 2 * padding)
    const y = height - padding - ((b.amount - minPrice) / priceDiff) * (height - 2 * padding)
    return `${x},${y}`
  }).join(' ')

  return (
    <Card className="mb-8 overflow-hidden bg-card border border-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold tracking-tight text-foreground select-none">
          📈 Bid Velocity & Price Trend
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="relative w-full h-[150px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
            {/* Grid Lines */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="var(--border)" strokeDasharray="3 3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--border)" />
            
            {/* Plot Path */}
            {chronologicalBids.length > 1 ? (
              <>
                <polyline
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
                {/* Fill Area */}
                <polygon
                  fill="url(#gradient)"
                  opacity="0.15"
                  points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
                />
              </>
            ) : null}

            {/* Data Points */}
            {chronologicalBids.map((b, index) => {
              const x = padding + (index / (chronologicalBids.length - 1 || 1)) * (width - 2 * padding)
              const y = height - padding - ((b.amount - minPrice) / priceDiff) * (height - 2 * padding)
              return (
                <g key={b.id} className="group cursor-pointer">
                  <circle
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill="var(--primary)"
                    stroke="var(--card)"
                    strokeWidth="2"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="9"
                    fill="var(--primary)"
                    className="opacity-0 hover:opacity-20 transition duration-150"
                  />
                </g>
              )
            })}

            {/* Gradients */}
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Labels overlay */}
          <div className="absolute top-1 left-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1 rounded select-none">
            Max: ${maxPrice.toFixed(0)}
          </div>
          <div className="absolute bottom-6 left-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1 rounded select-none">
            Min: ${minPrice.toFixed(0)}
          </div>
          <div className="absolute bottom-1 right-7 text-[10px] font-semibold text-muted-foreground bg-card/85 px-1 rounded select-none">
            {bids.length} bid(s) placed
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
  const { bidHistory, fetchBidHistory, addBid, isLoading: bidsLoading } = useBidStore()
  const { subscribe, send } = useWebSocket()
  const { isAuthenticated } = useAuth()

  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    if (id) {
      const watchedStr = localStorage.getItem('watchlist_auctions')
      const watchedIds = watchedStr ? JSON.parse(watchedStr) : []
      setIsSaved(watchedIds.includes(id))
    }
  }, [id])

  const handleSaveToggle = () => {
    if (!id) return
    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr) : []

    if (isSaved) {
      watchedIds = watchedIds.filter((item) => item !== id)
      toast.success('Removed from watchlist')
    } else {
      watchedIds.push(id)
      toast.success('Added to watchlist')
    }
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))
    setIsSaved(!isSaved)
  }

  useEffect(() => {
    if (id) {
      fetchAuctionDetail(id)
      fetchBidHistory(id)
    }
  }, [id, fetchAuctionDetail, fetchBidHistory])

  useEffect(() => {
    if (id && isAuthenticated) {
      // Subscribe to real-time bid updates
      const destination = `/topic/auction/${id}`
      subscribe(destination, (data) => {
        if (data.type === 'BID_PLACED') {
          addBid(data.bid)
          useAuctionStore.getState().updateAuctionPrice(id, data.bid.amount)
        } else if (data.type === 'AUCTION_ENDED') {
          useAuctionStore.getState().fetchAuctionDetail(id)
        }
      })
    }
  }, [id, isAuthenticated, subscribe, addBid])

  if (isLoading || !selectedAuction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Skeleton className="h-screen" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to Auctions
        </Button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold">{selectedAuction.title}</h1>
              {isAuthenticated && (
                <button
                  onClick={handleSaveToggle}
                  className={`p-2 rounded-full border transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                    isSaved
                      ? 'border-red-500/20 bg-red-500/10 text-red-500'
                      : 'border-border bg-card hover:bg-secondary/40 text-muted-foreground'
                  }`}
                  title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>
            <Badge variant="outline" className="text-base px-3 py-1">
              {selectedAuction.status}
            </Badge>
          </div>
          <p className="text-muted-foreground text-lg mb-4">
            {selectedAuction.description}
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Category:</span>
              <span className="ml-2 font-medium">{selectedAuction.category}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Type:</span>
              <span className="ml-2 font-medium">{selectedAuction.type}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Started:</span>
              <span className="ml-2 font-medium">{formatDate(selectedAuction.startTime)}</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Image and Info */}
          <div className="lg:col-span-2">
            {selectedAuction.imageUrl && (
              <Card className="mb-8">
                <CardContent className="pt-6">
                  <img
                    src={selectedAuction.imageUrl}
                    alt={selectedAuction.title}
                    className="w-full h-96 object-cover rounded-lg"
                  />
                </CardContent>
              </Card>
            )}

            {/* Price Trend Chart */}
            <BidChart bids={bidHistory} />

            {/* Bid History */}
            <BidHistory bids={bidHistory} isLoading={bidsLoading} />
          </div>

          {/* Right Column - Bid Panel */}
          <div className="space-y-6">
            <CountdownTimer endTime={selectedAuction.endTime} />
            <PriceDisplay auction={selectedAuction} />

            {isAuthenticated ? (
              <BidPanel auction={selectedAuction} />
            ) : (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-base">Want to bid?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Sign in to your account to start bidding on this auction.
                  </p>
                  <Button
                    onClick={() => navigate('/login')}
                    className="w-full"
                  >
                    Sign In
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
