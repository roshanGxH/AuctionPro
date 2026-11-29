import { useCountdown } from '@/hooks/useCountdown'
import { formatCountdown } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Clock } from 'lucide-react'

interface CountdownTimerProps {
  endTime: string
}

export function CountdownTimer({ endTime }: CountdownTimerProps) {
  const { timeRemaining, isExpired } = useCountdown(endTime)

  return (
    <Card className="bg-gradient-to-r from-primary/10 to-secondary/40 border-primary/20 rounded-2xl">
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Time Remaining
            </p>
            <p className="text-2xl font-extrabold tabular-nums text-foreground">
              {isExpired ? 'Auction Ended' : formatCountdown(timeRemaining)}
            </p>
          </div>
        </div>
        {isExpired && (
          <div className="text-xs text-destructive mt-2 font-medium">
            This auction has ended. No more bids can be placed.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
