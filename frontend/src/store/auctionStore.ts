import { create } from 'zustand'
import { Auction, PaginatedResponse } from '@/types'
import axiosInstance from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/constants'

// Mock auction data for development
const MOCK_AUCTIONS: Auction[] = [
  {
    id: '1',
    title: 'Vintage Rolex Submariner',
    description: 'Classic automatic watch in excellent condition',
    category: 'Watches',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 500,
    currentPrice: 1250,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 3600000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=400&fit=crop',
    sellerId: '10',
  },
  {
    id: '2',
    title: 'Professional Camera Lens',
    description: 'Canon EF 24-70mm f/2.8L II USM',
    category: 'Photography',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 300,
    currentPrice: 850,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 7200000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=400&h=400&fit=crop',
    sellerId: '11',
  },
  {
    id: '3',
    title: 'Apple MacBook Pro 14"',
    description: 'M2 Pro, 16GB RAM, 512GB SSD - Like new',
    category: 'Electronics',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 1200,
    currentPrice: 1850,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 5400000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    sellerId: '12',
  },
  {
    id: '4',
    title: 'Gaming Mechanical Keyboard',
    description: 'RGB Custom Build - Cherry MX Switches',
    category: 'Gaming',
    type: 'REVERSE',
    status: 'ACTIVE',
    startPrice: 200,
    currentPrice: 85,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 1800000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1587829191301-11db59a44f6b?w=400&h=400&fit=crop',
    sellerId: '13',
  },
  {
    id: '5',
    title: 'Vintage Leather Jacket',
    description: 'Italian leather, brown, size L',
    category: 'Fashion',
    type: 'FORWARD',
    status: 'ACTIVE',
    startPrice: 100,
    currentPrice: 350,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 9000000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=400&h=400&fit=crop',
    sellerId: '14',
  },
  {
    id: '6',
    title: 'Sony A7IV Camera',
    description: 'Full frame mirrorless with 2 lenses',
    category: 'Photography',
    type: 'REVERSE',
    status: 'ACTIVE',
    startPrice: 2000,
    currentPrice: 1650,
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 4320000).toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1606986628290-1e3a5dbd3e0e?w=400&h=400&fit=crop',
    sellerId: '15',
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
    set({ isLoading: true, error: null })
    try {
      const params = { ...filters }
      const response = await axiosInstance.get<PaginatedResponse<Auction>>(
        API_ENDPOINTS.AUCTIONS,
        { params }
      )

      set({
        auctions: response.data.content,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        isLoading: false,
      })
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to fetch auctions'
      set({ error: errorMessage, isLoading: false })
      throw error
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
