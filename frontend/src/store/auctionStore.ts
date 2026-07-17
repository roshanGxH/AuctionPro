import { create } from 'zustand'
import { Auction, PaginatedResponse } from '@/types'
import axiosInstance from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/constants'

// Mock auction data for development
// Mock auction data for development
const MOCK_AUCTIONS: Auction[] = [
  {
    id: '1',
    title: 'Apple MacBook Pro 14" M2 Pro',
    description: 'Apple MacBook Pro 14-inch with M2 Pro chip, 16GB RAM, 512GB SSD. Space Gray. Brand new, factory sealed.',
    category: 'Electronics',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 1200,
    currentPrice: 1350,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 12 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    sellerId: '10',
  },
  {
    id: '2',
    title: 'Sony WH-1000XM5 Headphones',
    description: 'Industry leading noise canceling headphones. Silver color. Excellent condition, includes original box and accessories.',
    category: 'Electronics',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 200,
    currentPrice: 220,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 8 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    sellerId: '11',
  },
  {
    id: '3',
    title: 'iPad Pro 12.9" 256GB Wi-Fi',
    description: 'Latest model Apple iPad Pro 12.9-inch with M2 chip, 256GB storage, Wi-Fi only. Space Gray. Open box, perfect condition.',
    category: 'Electronics',
    type: 'REVERSE',
    status: 'ACTIVE',
    startPrice: 999,
    currentPrice: 950,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 5 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=400&fit=crop',
    sellerId: '12',
  },
  {
    id: '4',
    title: 'Vintage Leather Bomber Jacket',
    description: 'Authentic Italian leather bomber jacket in distressed brown. Size L. Rare find in beautiful condition.',
    category: 'Fashion',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 150,
    currentPrice: 175,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 24 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=400&h=400&fit=crop',
    sellerId: '13',
  },
  {
    id: '5',
    title: 'Ray-Ban Wayfarer Classic Sunglasses',
    description: 'Original Classic Wayfarer sunglasses with black frames and green G-15 lenses. Used but no scratches.',
    category: 'Fashion',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 50,
    currentPrice: 65,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 10 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&h=400&fit=crop',
    sellerId: '14',
  },
  {
    id: '6',
    title: 'Vintage Rolex Submariner (1988)',
    description: 'Rolex Submariner reference 5513 from 1988. Stainless steel, automatic movement. Serviced recently, runs perfectly.',
    category: 'Watches',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 5000,
    currentPrice: 5400,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 48 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=400&fit=crop',
    sellerId: '15',
  },
  {
    id: '7',
    title: 'Seiko Alpinist SARB017',
    description: 'Discontinued classic Seiko Alpinist with green dial and gold markers. Automatic 6R15 movement. Excellent condition.',
    category: 'Watches',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 400,
    currentPrice: 480,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 18 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=400&h=400&fit=crop',
    sellerId: '16',
  },
  {
    id: '8',
    title: 'Canon EOS R5 Mirrorless Camera',
    description: 'Canon EOS R5 full-frame mirrorless camera body. 45MP resolution, 8K video. Pristine condition with less than 5000 shutter count.',
    category: 'Photography',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 2200,
    currentPrice: 2450,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 15 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=400&h=400&fit=crop',
    sellerId: '17',
  },
  {
    id: '9',
    title: 'DJI Mavic 3 Pro Cine Drone',
    description: 'DJI Mavic 3 Pro Cine Premium Combo. Triple camera system, ProRes support. Includes RC Pro and Fly More accessories.',
    category: 'Photography',
    type: 'REVERSE',
    status: 'ACTIVE',
    startPrice: 3000,
    currentPrice: 2850,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 6 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=400&h=400&fit=crop',
    sellerId: '18',
  },
  {
    id: '10',
    title: 'PlayStation 5 Console (Disc Edition)',
    description: 'Sony PS5 Disc Edition console. Includes 1 DualSense controller, power cable, HDMI, and stand. Factory reset, works perfectly.',
    category: 'Gaming',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 300,
    currentPrice: 350,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 12 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=400&fit=crop',
    sellerId: '19',
  },
  {
    id: '11',
    title: 'Custom Mechanical Keyboard (Lubed)',
    description: '65% custom mechanical keyboard. Gateron Oil King linear switches (lubed), aluminum case, brass plate, and GMK keycaps.',
    category: 'Gaming',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 180,
    currentPrice: 210,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 4 * 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1587829191301-11db59a44f6b?w=400&h=400&fit=crop',
    sellerId: '20',
  },
]

interface AuctionFilters {
  search?: string
  type?: 'FORWARD' | 'REVERSE'
  status?: 'PENDING' | 'ACTIVE' | 'ENDED' | 'CLOSED'
  category?: string
  page?: number
  pageSize?: number
}

interface AuctionState {
  auctions: Auction[]
  selectedAuction: Auction | null
  filters: AuctionFilters
  isLoading: boolean
  error: string | null
  totalPages: number
  currentPage: number

  fetchAuctions: (filters?: AuctionFilters) => Promise<void>
  fetchAuctionDetail: (id: string) => Promise<void>
  createAuction: (auctionData: any) => Promise<Auction>
  setFilters: (filters: AuctionFilters) => void
  setSelectedAuction: (auction: Auction | null) => void
  updateAuctionPrice: (auctionId: string, newPrice: number) => void
  clearError: () => void
}

export const useAuctionStore = create<AuctionState>((set) => ({
  auctions: [],
  selectedAuction: null,
  filters: { page: 0, pageSize: 10 },
  isLoading: false,
  error: null,
  totalPages: 0,
  currentPage: 0,

  fetchAuctions: async (filters?: AuctionFilters) => {
    console.log('fetchAuctions called with filters:', filters)
    set({ isLoading: true, error: null })
    try {
      const params = { ...filters }
      console.log('Sending API request to auctions...')
      const response = await axiosInstance.get<PaginatedResponse<Auction>>(
        API_ENDPOINTS.AUCTIONS,
        { params }
      )
      console.log('API request successful, response data:', response.data)

      let content = response.data.content
      // If the backend returns no listings (empty database), fall back to rich frontend mock data!
      if (!content || content.length === 0) {
        console.log('Backend returned empty listings. Using MOCK_AUCTIONS fallback.')
        content = [...MOCK_AUCTIONS]
        if (filters?.category) {
          content = content.filter(
            (a) => a.category.toLowerCase() === filters.category!.toLowerCase()
          )
        }
        if (filters?.search) {
          content = content.filter((a) =>
            a.title.toLowerCase().includes(filters.search!.toLowerCase())
          )
        }
        if (filters?.type) {
          content = content.filter((a) => a.type === filters.type)
        }
      }

      console.log('Setting auctions in state:', content)
      set({
        auctions: content,
        totalPages: response.data.totalPages || 1,
        currentPage: response.data.currentPage || 0,
        isLoading: false,
      })
    } catch (error: any) {
      console.error('API request failed with error:', error)
      console.log('Using MOCK_AUCTIONS fallback from catch block.')
      let content = [...MOCK_AUCTIONS]
      if (filters?.category) {
        content = content.filter(
          (a) => a.category.toLowerCase() === filters.category!.toLowerCase()
        )
      }
      if (filters?.search) {
        content = content.filter((a) =>
          a.title.toLowerCase().includes(filters.search!.toLowerCase())
        )
      }
      if (filters?.type) {
        content = content.filter((a) => a.type === filters.type)
      }

      console.log('Setting fallback auctions in state:', content)
      set({
        auctions: content,
        totalPages: 1,
        currentPage: 0,
        isLoading: false,
      })
    }
  },

  fetchAuctionDetail: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.get<Auction>(
        API_ENDPOINTS.AUCTION_DETAIL(id)
      )
      set({ selectedAuction: response.data, isLoading: false })
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to fetch auction'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  createAuction: async (auctionData: any) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.post<Auction>(
        API_ENDPOINTS.AUCTIONS,
        auctionData
      )
      set({ isLoading: false })
      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to create auction'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  setFilters: (filters: AuctionFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters, page: 0 },
    }))
  },

  setSelectedAuction: (auction: Auction | null) => {
    set({ selectedAuction: auction })
  },

  updateAuctionPrice: (auctionId: string, newPrice: number) => {
    set((state) => ({
      auctions: state.auctions.map((auction) =>
        auction.id === auctionId
          ? { ...auction, currentPrice: newPrice }
          : auction
      ),
      selectedAuction:
        state.selectedAuction?.id === auctionId
          ? { ...state.selectedAuction, currentPrice: newPrice }
          : state.selectedAuction,
    }))
  },

  clearError: () => set({ error: null }),
}))
