import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Auction } from '@/types'
import { useBidStore } from '@/store/bidStore'
import { isValidBidAmount } from '@/lib/utils'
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
import { AlertCircle } from 'lucide-react'

const bidSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
})

type BidFormData = z.infer<typeof bidSchema>

interface BidPanelProps {
  auction: Auction
  onBidPlaced?: () => void
}

export function BidPanel({ auction, onBidPlaced }: BidPanelProps) {
  const { placeBid, isLoading, error: bidError } = useBidStore()
  const [localError, setLocalError] = useState<string | null>(null)

  const form = useForm<BidFormData>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      amount: undefined,
    },
  })

  const onSubmit = async (data: BidFormData) => {
    setLocalError(null)

    // Validate bid amount based on auction type
    if (!isValidBidAmount(auction.currentPrice, data.amount, auction.type)) {
      const minAmount =
        auction.type === 'FORWARD'
          ? auction.currentPrice + 100
          : auction.currentPrice - 100

      setLocalError(
        `Invalid bid. ${
          auction.type === 'FORWARD'
            ? `Bid must be at least $${minAmount}`
            : `Bid must be at most $${minAmount}`
        }`
      )
      return
    }

    try {
      await placeBid(auction.id, data.amount)
      toast.success('Bid placed successfully!')
      form.reset()
      if (onBidPlaced) {
        onBidPlaced()
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to place bid'
      setLocalError(errorMsg)
      toast.error(errorMsg)
    }
  }

  const isAuctionEnded = auction.status !== 'ACTIVE'
  const nextBidAmount =
    auction.type === 'FORWARD' ? auction.currentPrice + 100 : auction.currentPrice - 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Place a Bid</CardTitle>
        <CardDescription>
          {auction.type === 'FORWARD'
            ? 'Bid higher to win'
            : 'Bid lower to win'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isAuctionEnded && (
          <div className="bg-destructive/15 border border-destructive/20 rounded-md p-3 mb-4 flex gap-2 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>This auction has ended. You cannot place bids.</span>
          </div>
        )}

        {(localError || bidError) && (
          <div className="bg-destructive/15 border border-destructive/20 rounded-md p-3 mb-4 text-sm text-destructive">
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
                    Bid Amount (min: ${nextBidAmount.toLocaleString()})
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={nextBidAmount.toString()}
                      step="100"
                      disabled={isAuctionEnded || isLoading}
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isAuctionEnded || isLoading}
              size="lg"
            >
              {isLoading ? 'Placing Bid...' : 'Place Bid'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
