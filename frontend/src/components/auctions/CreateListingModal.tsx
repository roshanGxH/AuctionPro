import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuctionStore } from '@/store/auctionStore'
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
import { Loader2 } from 'lucide-react'

interface CreateListingModalProps {
  trigger?: React.ReactNode
}

export function CreateListingModal({ trigger }: CreateListingModalProps = {}) {
  const navigate = useNavigate()
  const { createAuction } = useAuctionStore()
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleGenerateDescription = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter an item title first to generate a description.')
      return
    }

    setIsGenerating(true)
    try {
      const response = await axiosInstance.post<{ description: string }>('/auctions/generate-description', {
        itemName: form.title,
      })
      setForm((prev) => ({ ...prev, description: response.data.description }))
      toast.success('Description generated successfully!')
    } catch (error) {
      toast.error('Failed to generate description. Please type it manually.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.startPrice || !form.endTime || !form.category) {
      toast.error('Please fill in all required fields.')
      return
    }

    const priceNum = parseFloat(form.startPrice)
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Please enter a valid starting price.')
      return
    }

    setIsSubmitting(true)
    try {
      // Default startTime to now
      const startTimeISO = new Date().toISOString()
      // format endTime to ISO
      const endTimeISO = new Date(form.endTime).toISOString()

      const newAuction = await createAuction({
        title: form.title,
        description: form.description,
        type: form.type as any,
        startPrice: priceNum,
        startTime: startTimeISO,
        endTime: endTimeISO,
        category: form.category,
        imageUrl: form.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      })

      toast.success('Auction listing created successfully!')
      setIsOpen(false)
      // Reset form
      setForm({
        title: '',
        category: 'Electronics',
        type: 'FORWARD',
        startPrice: '',
        endTime: '',
        imageUrl: '',
        description: '',
      })
      navigate(`/auction/${newAuction.id}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to create auction listing.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="font-bold bg-primary text-primary-foreground hover:bg-primary/95 rounded-xl px-4 shadow-sm transition">
            + Sell Item
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md w-full bg-card overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Create New Listing</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Title */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Item Title *</label>
            <Input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Apple iPhone 15 Pro"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="Electronics">Electronics</option>
                <option value="Watches">Watches</option>
                <option value="Photography">Photography</option>
                <option value="Gaming">Gaming</option>
                <option value="Fashion">Fashion</option>
                <option value="Art & Antiques">Art & Antiques</option>
              </select>
            </div>

            {/* Auction Type */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Auction Type *</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="FORWARD">Forward (Bids go up)</option>
                <option value="REVERSE">Reverse (Bids go down)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Starting Price */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Starting Price ($) *</label>
              <Input
                name="startPrice"
                type="number"
                value={form.startPrice}
                onChange={handleChange}
                placeholder="100"
                required
              />
            </div>

            {/* End Time */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">End Date & Time *</label>
              <Input
                name="endTime"
                type="datetime-local"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Image URL (Optional)</label>
            <Input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Description & Gemini Generator */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-foreground">Description</label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleGenerateDescription}
                disabled={isGenerating}
                className="text-primary hover:text-primary-foreground hover:bg-primary text-xs font-semibold px-2 py-1 h-auto"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Generating...
                  </>
                ) : (
                  '⚡ AI Auto-Fill'
                )}
              </Button>
            </div>
            <Textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Provide details about the item's condition, features, etc..."
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Publish Auction'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
