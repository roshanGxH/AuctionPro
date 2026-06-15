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
import { Search } from 'lucide-react'

export function AuctionFilter() {
  const { filters, setFilters, fetchAuctions } = useAuctionStore()

  const handleSearchChange = (search: string) => {
    setFilters({ search })
  }

  const handleTypeChange = (type: string) => {
    setFilters({ type: type === 'all' ? undefined : (type as 'FORWARD' | 'REVERSE') })
  }

  const handleStatusChange = (status: string) => {
    setFilters({
      status: status === 'all' ? undefined : (status as any),
    })
  }

  const handleApplyFilters = () => {
    fetchAuctions(filters)
  }

  return (
    <div className="bg-card border rounded-lg p-4 space-y-4">
      <h3 className="font-semibold text-sm">Filters</h3>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Search
          </label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search auctions..."
              className="pl-8"
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Type
          </label>
          <Select value={filters.type || 'all'} onValueChange={handleTypeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="FORWARD">Forward Auction</SelectItem>
              <SelectItem value="REVERSE">Reverse Auction</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Status
          </label>
          <Select value={filters.status || 'all'} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="ENDED">Ended</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleApplyFilters} className="w-full">
          Apply Filters
        </Button>
      </div>
    </div>
  )
}
