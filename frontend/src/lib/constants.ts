export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',

  // Auctions
  AUCTIONS: '/auctions',
  AUCTION_DETAIL: (id: string) => `/auctions/${id}`,
  AUCTION_BIDS: (id: string) => `/auctions/${id}/bids`,

  // Bids
  PLACE_BID: '/bids',
  BID_HISTORY: (auctionId: string) => `/bids/auction/${auctionId}`,

  // Users
  USERS: '/users',
  USER_PROFILE: (id: string) => `/users/${id}`,
  USER_AUCTIONS: (id: string) => `/users/${id}/auctions`,
  USER_BIDS: (id: string) => `/users/${id}/bids`,

  // Admin
  ADMIN_USERS: '/admin/users',
  ADMIN_AUCTIONS: '/admin/auctions',
  ADMIN_STATS: '/admin/stats',
}

export const WS_DESTINATIONS = {
  BIDS: '/topic/bids',
  AUCTION_UPDATES: (auctionId: string) => `/topic/auction/${auctionId}`,
  USER_NOTIFICATIONS: '/user/queue/notifications',
}

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
}

export const AUCTION_CONFIG = {
  MIN_BID_INCREMENT: 100,
  MIN_STARTING_PRICE: 1000,
  MIN_AUCTION_DURATION: 60 * 1000, // 1 minute in ms
}

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
}
