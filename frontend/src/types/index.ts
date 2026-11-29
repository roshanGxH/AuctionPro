export type AuctionType = 'FORWARD' | 'REVERSE'
export type AuctionStatus = 'PENDING' | 'ACTIVE' | 'ENDED' | 'CLOSED'

export interface Auction {
  id: string | number
  title: string
  description: string
  type: AuctionType
  status: AuctionStatus
  startPrice: number
  currentPrice: number
  startTime: string
  endTime: string
  category: string
  imageUrl?: string
  sellerId: string | number
  sellerName?: string
  bidCount?: number
  winnerBidId?: string | number
}

export interface Bid {
  id: string | number
  auctionId: string | number
  bidderId: string | number
  amount: number
  timestamp: string
  bidderName: string
}

export interface User {
  id: string | number
  email: string
  name: string
  role: 'USER' | 'ADMIN'
  createdAt: string
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED'
}

export interface AuthToken {
  accessToken: string
  refreshToken?: string
  expiresIn: number
}

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  currentPage: number
  pageSize: number
}

export interface WebSocketMessage {
  type: 'BID_PLACED' | 'AUCTION_ENDED' | 'USER_CONNECTED' | 'PRICE_UPDATE'
  data: Record<string, any>
  timestamp: string
}
