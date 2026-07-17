import { Link } from 'react-router-dom'
import { formatPrice, formatCountdown, getAuctionStatusColor } from '@/lib/utils'
import { useCountdown } from '@/hooks/useCountdown'
import { Auction } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Zap, Bookmark, Share2, MoreHorizontal, Gavel } from 'lucide-react'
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

  useEffect(() => {
    const watchedStr = localStorage.getItem('watchlist_auctions')
    const watchedIds = watchedStr ? JSON.parse(watchedStr) : []
    setIsSaved(watchedIds.includes(auction.id))
  }, [auction.id])

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Please log in to save items to your watchlist')
      return
    }

    const watchedStr = localStorage.getItem('watchlist_auctions')
    let watchedIds: string[] = watchedStr ? JSON.parse(watchedStr) : []

    if (isSaved) {
      watchedIds = watchedIds.filter((id) => id !== auction.id)
      toast.success('Removed from watchlist')
    } else {
      watchedIds.push(auction.id)
      toast.success('Added to watchlist')
    }
    localStorage.setItem('watchlist_auctions', JSON.stringify(watchedIds))
    setIsSaved(!isSaved)
  }

  const sellerInitial = "S"
  const sellerName = `Seller #${auction.sellerId || 'Anon'}`
  const postTime = "Sponsored • Just started"

  // Generates a mock bid count (between 2 and 14 bids) based on the ID for visual data density
  const bidCount = (parseInt(auction.id) * 3 + 5) % 13 + 2

  return (
    <Card className="hover:shadow-md transition-shadow overflow-hidden bg-card border border-border shadow-sm mb-4">
      {/* 1. Header (User Info / Seller Info) */}
      <div className="flex justify-between items-center p-4 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary text-muted-foreground flex items-center justify-center font-bold text-base shadow-inner">
            {sellerInitial}
          </div>
          <div>
            <h4 className="font-semibold text-sm hover:underline cursor-pointer text-foreground leading-tight">
              {sellerName}
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
              <span>{postTime}</span>
              <span>•</span>
              <Badge variant="outline" className={`py-0 px-1.5 text-[10px] uppercase font-bold leading-normal tracking-wide ${getAuctionStatusColor(auction.status)}`}>
                {auction.status}
              </Badge>
            </div>
          </div>
        </div>
        <button className="text-muted-foreground hover:bg-secondary/80 p-1.5 rounded-full transition">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Text Content */}
      <div className="px-4 pb-3">
        <h3 className="font-bold text-lg mb-1 hover:underline cursor-pointer">
          <Link to={`/auction/${auction.id}`}>{auction.title}</Link>
        </h3>
        <p className="text-sm text-foreground/90 line-clamp-3 leading-snug">
          {auction.description}
        </p>
      </div>

      {/* 3. Media Box (Full bleed image) */}
      <Link to={`/auction/${auction.id}`}>
        <div className="aspect-video bg-secondary relative overflow-hidden border-y border-border cursor-pointer group">
          {auction.imageUrl ? (
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center text-muted-foreground text-sm font-medium">
              No image preview
            </div>
          )}
          {auction.type === 'REVERSE' && (
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="gap-1 bg-amber-500 text-white font-bold py-1 px-2.5 shadow">
                <Zap className="w-3.5 h-3.5 fill-white" />
                Reverse Auction
              </Badge>
            </div>
          )}
        </div>
      </Link>

      {/* 4. Interaction Bar (Likes/Comments stats equivalent) */}
      <div className="px-4 py-2.5 flex justify-between items-center text-xs text-muted-foreground border-b border-border">
        {/* Left: Total Bids stats */}
        <div className="flex items-center gap-1.5 cursor-pointer hover:underline">
          <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
            <Gavel className="w-3 h-3 text-primary-foreground fill-primary-foreground" />
          </span>
          <span className="font-medium text-foreground">{bidCount} active bids</span>
        </div>
        
        {/* Right: Current Pricing / Time status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span>Price:</span>
            <span className="font-bold text-sm text-foreground">{formatPrice(auction.currentPrice)}</span>
          </div>
          {auction.status === 'ACTIVE' && (
            <div className="flex items-center gap-1 text-amber-600 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>{isExpired ? 'Ended' : formatCountdown(timeRemaining)}</span>
            </div>
          )}
        </div>
      </div>

      {/* 5. Bottom Action Buttons (Like / Comment / Share equivalents) */}
      <div className="flex items-center justify-between px-2 py-1 select-none">
        <Link to={`/auction/${auction.id}`} className="flex-1">
          <button className="flex items-center justify-center gap-2 w-full hover:bg-secondary/60 active:scale-95 transition-all py-2 rounded-md font-bold text-sm text-muted-foreground hover:text-foreground">
            <Gavel className="w-5 h-5" />
            <span>Place Bid</span>
          </button>
        </Link>
        
        <button 
          onClick={handleSaveToggle}
          className={`flex-1 flex items-center justify-center gap-2 hover:bg-secondary/60 active:scale-95 transition-all py-2 rounded-md font-bold text-sm ${
            isSaved ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-primary' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save Item'}</span>
        </button>

        <button className="flex-1 flex items-center justify-center gap-2 hover:bg-secondary/60 active:scale-95 transition-all py-2 rounded-md font-bold text-sm text-muted-foreground hover:text-foreground">
          <Share2 className="w-5 h-5" />
          <span>Share</span>
        </button>
      </div>
    </Card>
  )
}
