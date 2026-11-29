import { formatPrice } from '@/lib/utils'
import { Auction } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface PriceDisplayProps {
  auction: Auction
}

export function PriceDisplay({ auction }: PriceDisplayProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Card className="rounded-2xl border-border">
        <CardHeader className="pb-1 pt-4 px-4">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Starting Price
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-xl font-bold tabular-nums text-foreground">
            {formatPrice(auction.startPrice)}
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-primary/40 bg-primary/5">
        <CardHeader className="pb-1 pt-4 px-4">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center justify-between gap-1">
            <span>Current</span>
            <Badge variant="secondary" className="text-[10px]">
              {auction.type}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-2xl font-extrabold text-primary tabular-nums">
            {formatPrice(auction.currentPrice)}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
