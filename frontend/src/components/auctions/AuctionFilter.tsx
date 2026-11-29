import { useAuctionStore } from '@/store/auctionStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, RotateCcw } from 'lucide-react'

export function AuctionFilter() {
  const { filters, setFilters, fetchAuctions } = useAuctionStore()

  const handleSearchChange = (search: string) => {
    setFilters({ search })
  }

  const handleTypeChange = (type: string) => {
    const nextType = type === 'all' ? undefined : (type as 'FORWARD' | 'REVERSE')
    const next = { ...filters, type: nextType, page: 0 }
    setFilters(next)
    fetchAuctions(next)
  }

  const handleStatusChange = (status: string) => {
    const nextStatus = status === 'all' ? undefined : (status as any)
    const next = { ...filters, status: nextStatus, page: 0 }
    setFilters(next)
    fetchAuctions(next)
  }

  const handleApplyFilters = (e?: React.FormEvent) => {
    e?.preventDefault()
    fetchAuctions({ ...filters, page: 0 })
  }

  const handleReset = () => {
    const cleared = {
      search: undefined,
      type: undefined,
      status: undefined,
      category: undefined,
      page: 0,
      pageSize: 20,
    }
    setFilters(cleared)
    fetchAuctions(cleared)
  }

  return (
    <form
      onSubmit={handleApplyFilters}
      className="bg-card border border-border rounded-2xl p-4 space-y-4 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-foreground">Filter Auctions</h3>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
            Keyword
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search title or details..."
              className="pl-9 rounded-xl"
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
            Auction Format
          </label>
          <Select value={filters.type || 'all'} onValueChange={handleTypeChange}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Formats</SelectItem>
              <SelectItem value="FORWARD">Forward Auction</SelectItem>
              <SelectItem value="REVERSE">Reverse Auction</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
            Status
          </label>
          <Select value={filters.status || 'all'} onValueChange={handleStatusChange}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="ENDED">Ended</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" className="w-full rounded-xl font-semibold cursor-pointer">
          Apply Search
        </Button>
      </div>
    </form>
  )
}
