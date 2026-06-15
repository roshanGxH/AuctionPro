import { useEffect } from 'react'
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
import { ChevronLeft } from 'lucide-react'

export function AuctionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selectedAuction, fetchAuctionDetail, isLoading } = useAuctionStore()
  const { bidHistory, fetchBidHistory, addBid, isLoading: bidsLoading } = useBidStore()
  const { subscribe, send } = useWebSocket()
  const { isAuthenticated } = useAuth()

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
            <h1 className="text-4xl font-bold">{selectedAuction.title}</h1>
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
