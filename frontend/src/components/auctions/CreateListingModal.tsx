import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuctionStore } from '@/store/auctionStore'
import { useAuth } from '@/hooks/useAuth'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import axiosInstance from '@/lib/api'
import { Loader2, Plus, FileText } from 'lucide-react'

interface CreateListingModalProps {
  trigger?: React.ReactNode
}

export function CreateListingModal({ trigger }: CreateListingModalProps = {}) {
  const navigate = useNavigate()
  const { createAuction, fetchAuctions } = useAuctionStore()
  const { isAuthenticated } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [form, setForm] = useState({
    title: '',
    category: 'Electronics',
    type: 'FORWARD',
    startPrice: '',
    endTime: '',
    imageUrl: '',
    description: '',
  })

  const handleOpenChange = (open: boolean) => {
    if (open && !isAuthenticated) {
      toast.info('Please sign in to list an item for auction.')
      navigate('/login')
      return
    }
    setIsOpen(open)
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAutoFillDescription = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter an item title first.')
      return
    }

    setIsGenerating(true)
    try {
      const response = await axiosInstance.post<{ description: string }>(
        '/auctions/generate-description',
        { itemName: form.title }
      )
      setForm((prev) => ({ ...prev, description: response.data.description }))
      toast.success('Description template added.')
    } catch {
      toast.error('Could not generate template. Please enter a description manually.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.startPrice || !form.endTime || !form.category) {
      toast.error('Please fill in all required fields.')
      return
    }

    const priceNum = parseFloat(form.startPrice)
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Please enter a valid starting price.')
      return
    }

    const endDate = new Date(form.endTime)
    if (isNaN(endDate.getTime()) || endDate.getTime() <= Date.now()) {
      toast.error('End date & time must be in the future.')
      return
    }

    setIsSubmitting(true)
    try {
      const startTimeISO = new Date().toISOString()
      const endTimeISO = endDate.toISOString()

      const newAuction = await createAuction({
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        startPrice: priceNum,
        startTime: startTimeISO,
        endTime: endTimeISO,
        category: form.category,
        imageUrl:
          form.imageUrl.trim() ||
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=400&fit=crop',
      })

      // Award 200 reward points for creating a listing
      const savedPts = parseInt(localStorage.getItem('rewards_points') || '500', 10)
      localStorage.setItem('rewards_points', String(savedPts + 200))

      toast.success('Auction listing published!')
      setIsOpen(false)
      setForm({
        title: '',
        category: 'Electronics',
        type: 'FORWARD',
        startPrice: '',
        endTime: '',
        imageUrl: '',
        description: '',
      })
      await fetchAuctions()
      navigate(`/auction/${newAuction.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to create listing.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            size="sm"
            className="font-semibold bg-primary text-primary-foreground hover:brightness-105 rounded-xl px-3.5 shadow-xs gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Sell Item
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md w-full bg-card overflow-y-auto max-h-[90vh] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Create New Auction</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Item Title *
            </label>
            <Input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Apple iPhone 15 Pro"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="Electronics">Electronics</option>
                <option value="Watches">Watches</option>
                <option value="Photography">Photography</option>
                <option value="Gaming">Gaming</option>
                <option value="Fashion">Fashion</option>
                <option value="Art & Antiques">Art &amp; Antiques</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                Auction Type *
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="FORWARD">Forward (Highest Wins)</option>
                <option value="REVERSE">Reverse (Lowest Wins)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                Starting Price ($) *
              </label>
              <Input
                name="startPrice"
                type="number"
                min="1"
                step="any"
                value={form.startPrice}
                onChange={handleChange}
                placeholder="100"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-1">
                End Date &amp; Time *
              </label>
              <Input
                name="endTime"
                type="datetime-local"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Image URL (Optional)
            </label>
            <Input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-foreground">Description</label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleAutoFillDescription}
                disabled={isGenerating}
                className="text-primary hover:bg-primary/10 text-xs font-semibold px-2.5 py-1 h-auto gap-1.5 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Drafting...
                  </>
                ) : (
                  <>
                    <FileText className="w-3.5 h-3.5" />
                    Auto-Fill Description
                  </>
                )}
              </Button>
            </div>
            <Textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the item's condition, specifications, and included accessories..."
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="rounded-xl">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting} className="rounded-xl">
              {isSubmitting ? 'Publishing...' : 'Publish Auction'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
