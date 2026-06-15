import { useEffect } from 'react'
import { useAuctionStore } from '@/store/auctionStore'
import { useAuth } from '@/hooks/useAuth'
import { AuctionCard } from '@/components/auctions/AuctionCard'
import { AuctionFilter } from '@/components/auctions/AuctionFilter'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function HomePage() {
  const { auctions, filters, isLoading, totalPages, currentPage, fetchAuctions, setFilters } =
    useAuctionStore()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    fetchAuctions(filters)
  }, [])

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setFilters({ page: currentPage - 1 })
      fetchAuctions({ ...filters, page: currentPage - 1 })
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setFilters({ page: currentPage + 1 })
      fetchAuctions({ ...filters, page: currentPage + 1 })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Welcome to AuctionPro</h1>
          <p className="text-lg opacity-90">
            Find incredible deals in real-time auctions. Bid fast, win big.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {!isAuthenticated && (
          <div className="bg-card border border-primary/20 rounded-lg p-6 mb-8 text-center">
            <p className="mb-4">Sign in to start bidding on auctions</p>
            <Button>Sign In to Bid</Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <div>
            <AuctionFilter />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Auctions Grid */}
            <div className="mb-8">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-80" />
                  ))}
                </div>
              ) : auctions.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyTitle>No auctions found</EmptyTitle>
                    <EmptyDescription>Try adjusting your filters or check back later</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {auctions.map((auction) => (
                    <AuctionCard key={auction.id} auction={auction} />
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            {auctions.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage + 1} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages - 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
