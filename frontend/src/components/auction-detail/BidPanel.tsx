import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Auction } from '@/types'
import { useBidStore } from '@/store/bidStore'
import { useAuth } from '@/hooks/useAuth'
import { useAuctionStore } from '@/store/auctionStore'
import { useCountdown } from '@/hooks/useCountdown'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, Gavel } from 'lucide-react'

const bidSchema = z.object({
  amount: z.number({ invalid_type_error: 'Please enter a valid number' }).positive('Amount must be positive'),
})

type BidFormData = z.infer<typeof bidSchema>

interface BidPanelProps {
  auction: Auction
  bidCount?: number
  onBidPlaced?: () => void
}

export function BidPanel({ auction, bidCount, onBidPlaced }: BidPanelProps) {
  const { placeBid, bidHistory, isLoading, error: bidError } = useBidStore()
  const { fetchAuctionDetail } = useAuctionStore()
  const { user } = useAuth()
  const { isExpired } = useCountdown(auction.endTime)
  const [localError, setLocalError] = useState<string | null>(null)

  const form = useForm<BidFormData>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      amount: undefined,
    },
  })

  const effectiveBidCount = bidCount ?? auction.bidCount ?? bidHistory.length
  const hasExistingBids = effectiveBidCount > 0

  const requiredBidBoundary =
    auction.type === 'FORWARD'
      ? hasExistingBids
        ? auction.currentPrice + 100
        : auction.startPrice
      : auction.currentPrice - 100

  const isSeller = user?.id !== undefined && String(user.id) === String(auction.sellerId)
  const isAuctionEnded = auction.status !== 'ACTIVE' || isExpired

  const onSubmit = async (data: BidFormData) => {
    setLocalError(null)

    if (isSeller) {
      setLocalError('You cannot place a bid on your own listing.')
      return
    }

    if (auction.type === 'FORWARD') {
      if (data.amount < requiredBidBoundary) {
        setLocalError(
          hasExistingBids
            ? `Bid must be at least $${requiredBidBoundary.toLocaleString()} (minimum $100 increment).`
            : `First bid must be at least the starting price of $${requiredBidBoundary.toLocaleString()}.`
        )
        return
      }
    } else {
      if (data.amount > requiredBidBoundary || data.amount <= 0) {
        setLocalError(
          `Reverse bid must be positive and at most $${Math.max(1, requiredBidBoundary).toLocaleString()} ($100 below current price).`
        )
        return
      }
    }

    try {
      await placeBid(String(auction.id), data.amount)
      const currentPts = parseInt(localStorage.getItem('rewards_points') || '500', 10)
      localStorage.setItem('rewards_points', String(currentPts + 50))
      toast.success('Bid placed successfully! (+50 reward points)')
      form.reset({ amount: undefined })
      await fetchAuctionDetail(String(auction.id))
      if (onBidPlaced) {
        onBidPlaced()
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to place bid'
      setLocalError(errorMsg)
      toast.error(errorMsg)
    }
  }

  const quickSteps =
    auction.type === 'FORWARD'
      ? [requiredBidBoundary, requiredBidBoundary + 150, requiredBidBoundary + 400]
      : [requiredBidBoundary, requiredBidBoundary - 150, requiredBidBoundary - 400].filter((v) => v > 0)

  return (
    <Card className="rounded-2xl border-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <Gavel className="w-5 h-5 text-primary" />
          Place a Bid
        </CardTitle>
        <CardDescription>
          {auction.type === 'FORWARD'
            ? 'Highest bid wins when the countdown ends'
            : 'Reverse auction: lowest valid bid wins'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isAuctionEnded && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 mb-4 flex gap-2 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>This auction has ended. Bidding is closed.</span>
          </div>
        )}

        {isSeller && !isAuctionEnded && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-4 flex gap-2 text-sm text-amber-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>You listed this item, so you cannot bid on it.</span>
          </div>
        )}

        {(localError || bidError) && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 mb-4 text-sm text-destructive">
            {localError || bidError}
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {auction.type === 'FORWARD'
                      ? `Bid Amount (min $${requiredBidBoundary.toLocaleString()})`
                      : `Bid Amount (max $${Math.max(1, requiredBidBoundary).toLocaleString()})`}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={String(Math.max(1, requiredBidBoundary))}
                      step="any"
                      disabled={isAuctionEnded || isSeller || isLoading}
                      value={field.value === undefined || Number.isNaN(field.value) ? '' : field.value}
                      onChange={(e) => {
                        const raw = e.target.value
                        field.onChange(raw === '' ? undefined : parseFloat(raw))
                      }}
                      className="rounded-xl tabular-nums font-semibold"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quick bid presets */}
            {!isAuctionEnded && !isSeller && quickSteps.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quickSteps.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => form.setValue('amount', preset, { shouldValidate: true })}
                    className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-primary/10 hover:text-primary border border-border text-xs font-semibold tabular-nums transition cursor-pointer"
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            )}

            <Button
              type="submit"
              className="w-full rounded-xl font-bold cursor-pointer"
              disabled={isAuctionEnded || isSeller || isLoading}
              size="lg"
            >
              {isLoading ? 'Placing Bid...' : 'Submit Bid'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
