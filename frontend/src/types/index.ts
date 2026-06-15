export type AuctionType = 'FORWARD' | 'REVERSE'
export type AuctionStatus = 'PENDING' | 'ACTIVE' | 'ENDED' | 'CLOSED'

export interface Auction {
  id: string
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
  sellerId: string
  winnerBidId?: string
}

export interface Bid {
  id: string
  auctionId: string
  bidderId: string
  amount: number
  timestamp: string
  bidderName: string
}

export interface User {
  id: string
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
