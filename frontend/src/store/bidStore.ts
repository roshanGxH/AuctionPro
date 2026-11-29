import { create } from 'zustand'
import { Bid } from '@/types'
import axiosInstance from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/constants'

interface BidState {
  bids: Bid[]
  bidHistory: Bid[]
  isLoading: boolean
  error: string | null

  fetchBidHistory: (auctionId: string) => Promise<void>
  placeBid: (auctionId: string, amount: number) => Promise<Bid>
  addBid: (bid: Bid) => void
  clearError: () => void
  resetBids: () => void
}

export const useBidStore = create<BidState>((set) => ({
  bids: [],
  bidHistory: [],
  isLoading: false,
  error: null,

  fetchBidHistory: async (auctionId: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.get<Bid[]>(
        API_ENDPOINTS.BID_HISTORY(auctionId)
      )
      set({ bidHistory: response.data, isLoading: false })
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to fetch bid history'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  placeBid: async (auctionId: string, amount: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.post<Bid>(API_ENDPOINTS.PLACE_BID, {
        auctionId,
        amount,
      })
      const newBid = response.data
      set((state) => ({
        bids: [...state.bids, newBid],
        isLoading: false,
      }))
      return newBid
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to place bid'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  addBid: (bid: Bid) => {
    set((state) => {
      const exists = state.bidHistory.some((b) => String(b.id) === String(bid.id))
      if (exists) {
        return state
      }
      return {
        bids: [bid, ...state.bids],
        bidHistory: [bid, ...state.bidHistory],
      }
    })
  },

  clearError: () => set({ error: null }),

  resetBids: () => {
    set({ bids: [], bidHistory: [], error: null })
  },
}))
