import { formatPrice } from '@/lib/utils'
import { Auction } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface PriceDisplayProps {
  auction: Auction
}

export function PriceDisplay({ auction }: PriceDisplayProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Starting Price</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{formatPrice(auction.startPrice)}</p>
        </CardContent>
      </Card>

      <Card className="border-primary/50 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            Current Price
            <Badge variant="secondary">{auction.type}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-primary">{formatPrice(auction.currentPrice)}</p>
        </CardContent>
      </Card>
    </div>
  )
}
