import { formatPrice, formatRelativeTime } from '@/lib/utils'
import { Bid } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

interface BidHistoryProps {
  bids: Bid[]
  isLoading?: boolean
}

export function BidHistory({ bids, isLoading = false }: BidHistoryProps) {
  return (
    <Card className="h-full rounded-2xl border-border shadow-xs">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-bold">Bid Activity</CardTitle>
        <span className="text-xs font-semibold text-muted-foreground">
          {bids.length} {bids.length === 1 ? 'entry' : 'entries'}
        </span>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96 pr-4">
          {isLoading ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              Loading bid history...
            </div>
          ) : bids.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              No bids yet. Be the first to place an offer!
            </div>
          ) : (
            <div className="space-y-3">
              {bids.map((bid, index) => (
                <div
                  key={String(bid.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                    index === 0
                      ? 'bg-primary/5 border-primary/25'
                      : 'bg-secondary/25 border-border/60'
                  }`}
                >
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                      {bid.bidderName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="font-semibold text-sm truncate">{bid.bidderName}</p>
                        {index === 0 && (
                          <Badge className="bg-emerald-600 text-white text-[10px] px-2 py-0">
                            Latest
                          </Badge>
                        )}
                      </div>
                      <span className="text-sm font-extrabold text-primary tabular-nums shrink-0">
                        {formatPrice(bid.amount)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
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
