import { Link } from 'react-router-dom'
import { formatPrice, formatCountdown } from '@/lib/utils'
import { useCountdown } from '@/hooks/useCountdown'
import { Auction } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, ArrowDownRight, ArrowUpRight, Bookmark, Share2, Gavel } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

interface AuctionCardProps {
  auction: Auction
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const { timeRemaining, isExpired } = useCountdown(auction.endTime)
  const { isAuthenticated } = useAuth()
  const [isSaved, setIsSaved] = useState(false)
  const [imgError, setImgError] = useState(false)
  const auctionIdStr = String(auction.id)

  useEffect(() => {
    try {
      const watchedStr = localStorage.getItem('watchlist_auctions')
      const watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []
      setIsSaved(watchedIds.includes(auctionIdStr))
    } catch {
      setIsSaved(false)
    }
  }, [auctionIdStr])

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your watchlist')
      return
    }

    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr).map(String) : []

    if (isSaved) {
      watchedIds = watchedIds.filter((id) => id !== auctionIdStr)
      toast.success('Removed from watchlist')
    } else {
      if (!watchedIds.includes(auctionIdStr)) {
        watchedIds.push(auctionIdStr)
      }
      toast.success('Added to watchlist')
    }
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))
    setIsSaved(!isSaved)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const shareUrl = `${window.location.origin}/auction/${auctionIdStr}`
    navigator.clipboard.writeText(shareUrl)
    toast.success('Auction link copied to clipboard')
  }

  const sellerName = auction.sellerName || `Seller #${auction.sellerId || 'Verified'}`
  const bidCount = auction.bidCount ?? 0
  const isLive = auction.status === 'ACTIVE' && !isExpired

  return (
    <Card className="group hover:shadow-xl hover:-translate-y-0.5 hover:border-primary/30 transition-all duration-200 overflow-hidden bg-card border border-border rounded-2xl flex flex-col h-full">
      {/* Media */}
      <Link to={`/auction/${auctionIdStr}`} className="block relative">
        <div className="aspect-[16/10] bg-secondary relative overflow-hidden border-b border-border">
          {auction.imageUrl && !imgError ? (
            <img
              src={auction.imageUrl}
              alt={auction.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground text-sm font-medium">
              Image unavailable
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/55 via-slate-950/15 to-transparent pointer-events-none" />

          {/* Top-left Status Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Badge
              className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 shadow-sm border flex items-center gap-1.5 ${
                isLive
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-800/90 text-white border-slate-700'
              }`}
            >
              {isLive && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              {isLive ? 'Live' : auction.status}
            </Badge>
            <Badge
              variant="secondary"
              className="text-[10px] font-semibold bg-card/95 backdrop-blur-sm text-foreground border border-border/80 shadow-xs"
            >
              {auction.category}
            </Badge>
          </div>

          {/* Top-right Type Badge */}
          <div className="absolute top-3 right-3">
            <Badge
              className={`gap-1 text-[10px] font-bold py-0.5 px-2 shadow-sm border ${
                auction.type === 'REVERSE'
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-card/95 backdrop-blur-sm text-foreground border-border/80'
              }`}
            >
              {auction.type === 'REVERSE' ? (
                <>
                  <ArrowDownRight className="w-3 h-3" />
                  Reverse
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-3 h-3 text-primary" />
                  Forward
                </>
              )}
            </Badge>
          </div>

          {/* Bottom-left Lot Identifier */}
          <div className="absolute bottom-2.5 left-3 text-[10px] font-bold tracking-wider uppercase text-white/95">
            Lot #{auctionIdStr}
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-1.5">
          <span className="truncate font-medium">{sellerName}</span>
          <span className="flex items-center gap-1 shrink-0 font-medium">
            <Gavel className="w-3 h-3 text-primary" />
            {bidCount} {bidCount === 1 ? 'bid' : 'bids'}
          </span>
        </div>

        <Link to={`/auction/${auctionIdStr}`} className="block mb-1.5">
          <h3 className="font-bold text-base text-foreground leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {auction.title}
          </h3>
        </Link>

        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-4">
          {auction.description}
        </p>

        {/* Price + Countdown */}
        <div className="mt-auto pt-3 border-t border-border/80 flex items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              {auction.type === 'REVERSE' ? 'Lowest Bid' : 'Current Bid'}
            </span>
            <span className="font-extrabold text-lg text-foreground tabular-nums">
              {formatPrice(auction.currentPrice)}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Time Left
            </span>
            <div
              className={`flex items-center justify-end gap-1 text-xs font-bold tabular-nums ${
                isLive ? 'text-amber-600' : 'text-muted-foreground'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{isLive ? formatCountdown(timeRemaining) : 'Ended'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-3 py-2 bg-secondary/35 border-t border-border/80 flex items-center gap-1.5 select-none">
        <Link
          to={`/auction/${auctionIdStr}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary text-primary-foreground hover:brightness-105 active:scale-[0.98] transition py-2 px-3 rounded-xl font-semibold text-xs shadow-xs"
        >
          <Gavel className="w-3.5 h-3.5" />
          <span>{isLive ? 'Place Bid' : 'View Lot'}</span>
        </Link>

        <button
          onClick={handleSaveToggle}
          className={`p-2 rounded-xl border transition cursor-pointer ${
            isSaved
              ? 'bg-primary/10 border-primary/30 text-primary'
              : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-secondary/70'
          }`}
          title={isSaved ? 'Remove from watchlist' : 'Save to watchlist'}
          aria-label="Toggle watchlist"
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        <button
          onClick={handleShare}
          className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition cursor-pointer"
          title="Copy auction link"
          aria-label="Share auction"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </Card>
  )
}
