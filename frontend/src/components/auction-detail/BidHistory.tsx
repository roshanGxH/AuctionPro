import { formatPrice, formatRelativeTime } from '@/lib/utils'
import { Bid } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface BidHistoryProps {
  bids: Bid[]
  isLoading?: boolean
}

export function BidHistory({ bids, isLoading = false }: BidHistoryProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Bid History</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96 pr-4">
          {isLoading ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              Loading bids...
            </div>
          ) : bids.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              No bids yet. Be the first to bid!
            </div>
          ) : (
            <div className="space-y-3">
              {bids.map((bid, index) => (
                <div key={bid.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                  <Avatar className="h-8 w-8 mt-1">
                    <AvatarFallback className="text-xs">
                      {bid.bidderName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm">{bid.bidderName}</p>
                      <span className="text-sm font-bold text-primary">
                        {formatPrice(bid.amount)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(bid.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
