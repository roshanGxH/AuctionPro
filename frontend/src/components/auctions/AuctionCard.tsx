import { Link } from 'react-router-dom'
import { formatPrice, formatCountdown, getAuctionStatusColor } from '@/lib/utils'
import { useCountdown } from '@/hooks/useCountdown'
import { Auction } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Zap } from 'lucide-react'

interface AuctionCardProps {
  auction: Auction
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const { timeRemaining, isExpired } = useCountdown(auction.endTime)

  return (
    <Link to={`/auction/${auction.id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden">
        <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 relative overflow-hidden">
          {auction.imageUrl && (
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute top-3 right-3 flex gap-2">
            <Badge variant="outline" className={getAuctionStatusColor(auction.status)}>
              {auction.status}
            </Badge>
            {auction.type === 'REVERSE' && (
              <Badge variant="secondary" className="gap-1">
                <Zap className="w-3 h-3" />
                Reverse
              </Badge>
            )}
          </div>
        </div>

        <CardContent className="pt-4">
          <h3 className="font-semibold line-clamp-2 mb-2 text-sm">{auction.title}</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Current Price</span>
              <span className="font-bold text-lg">{formatPrice(auction.currentPrice)}</span>
            </div>

            {auction.status === 'ACTIVE' && (
              <div className="flex items-center gap-2 text-muted-foreground py-2">
                <Clock className="w-4 h-4" />
                <span>{isExpired ? 'Ended' : formatCountdown(timeRemaining)}</span>
              </div>
            )}

            <div className="text-xs text-muted-foreground border-t pt-2">
              Type: <span className="font-medium">{auction.type}</span> • Category:{' '}
              <span className="font-medium">{auction.category}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
