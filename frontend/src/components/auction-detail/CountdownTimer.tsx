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
    <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <Clock className="w-8 h-8 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">Time Remaining</p>
            <p className="text-2xl font-bold">
              {isExpired ? 'Auction Ended' : formatCountdown(timeRemaining)}
            </p>
          </div>
        </div>
        {isExpired && (
          <div className="text-xs text-destructive mt-2">
            This auction has ended. No more bids can be placed.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
