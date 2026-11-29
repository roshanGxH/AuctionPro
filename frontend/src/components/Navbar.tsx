import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useAuctionStore } from '@/store/auctionStore'
import { CreateListingModal } from '@/components/auctions/CreateListingModal'
import { BrandLogo } from '@/components/BrandLogo'
import { useState, useEffect } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { toast } from 'sonner'
import {
  Store,
  Shield,
  Search,
  ChevronDown,
  LogOut,
  User,
  Gift,
  CreditCard,
  Bell,
  Headphones,
  TrendingUp,
  Heart,
  Download,
  Gavel,
  LayoutDashboard,
  X,
} from 'lucide-react'

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { filters, setFilters, fetchAuctions } = useAuctionStore()
  const navigate = useNavigate()
  const location = useLocation()
  const { subscribe, unsubscribe } = useWebSocket()
  const [notifications, setNotifications] = useState<any[]>([])
  const [searchValue, setSearchValue] = useState(filters.search || '')

  useEffect(() => {
    setSearchValue(filters.search || '')
  }, [filters.search])

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return

    const topic = `/topic/notifications/${user.email}`
    subscribe(topic, (data) => {
      if (data && data.notification) {
        setNotifications((prev) => [data.notification, ...prev])
        toast.info(data.notification.title, {
          description: data.notification.body,
        })
      }
    })

    return () => {
      unsubscribe(topic)
    }
  }, [isAuthenticated, user?.email, subscribe, unsubscribe])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchValue.trim()
    const nextFilters = { ...filters, search: trimmed || undefined, page: 0 }
    setFilters(nextFilters)
    fetchAuctions(nextFilters)
    if (location.pathname !== '/') {
      navigate('/')
    }
  }

  const handleClearSearch = () => {
    setSearchValue('')
    const nextFilters = { ...filters, search: undefined, page: 0 }
    setFilters(nextFilters)
    fetchAuctions(nextFilters)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <header className="bg-card/95 backdrop-blur-md text-foreground border-b border-border sticky top-0 z-50 h-16">
      <div className="max-w-7xl mx-auto px-4 h-full flex justify-between items-center gap-4">
        {/* Left: Brand & Search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <Link to="/" className="shrink-0 hover:opacity-95 transition">
            <BrandLogo size="md" showWordmark />
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center gap-2 bg-secondary/70 focus-within:bg-card focus-within:ring-2 focus-within:ring-primary/25 border border-border/70 transition px-3 py-1.5 rounded-xl w-72 lg:w-80"
          >
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search watches, cameras, tech..."
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none w-full"
            />
            {searchValue && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="text-muted-foreground hover:text-foreground p-0.5 rounded cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="flex items-center justify-center gap-1 h-full">
          <Link
            to="/"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
              isActive('/')
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            }`}
          >
            <Store className="w-4 h-4" />
            <span className="hidden sm:inline">Marketplace</span>
          </Link>

          {isAuthenticated && (
            <Link
              to="/profile"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                isActive('/profile')
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden lg:inline">My Hub</span>
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                isActive('/admin')
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
        </nav>

        {/* Right: Actions / Notifications / Account */}
        <div className="flex items-center justify-end gap-2.5 flex-1 select-none h-full">
          <div className="hidden sm:block">
            <CreateListingModal />
          </div>

          {isAuthenticated && (
            <button
              onClick={() => navigate('/profile?tab=watchlist')}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition cursor-pointer"
              title="Saved Watchlist"
            >
              <Heart className="w-4 h-4" />
              <span className="hidden xl:inline">Watchlist</span>
            </button>
          )}

          {/* Notification Bell Dropdown */}
          {isAuthenticated && (
            <div className="relative group py-3 h-full flex items-center">
              <button
                className="relative p-2 hover:bg-secondary/70 rounded-xl transition cursor-pointer text-muted-foreground hover:text-foreground"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 top-full pt-1 w-80 z-50 transition-all duration-150">
                <div className="bg-card border border-border shadow-xl rounded-xl p-3 space-y-2.5 text-foreground text-sm">
                  <div className="flex justify-between items-center pb-2 border-b border-border">
                    <span className="font-bold text-sm">Notifications</span>
                    {notifications.length > 0 && (
                      <button
                        onClick={() =>
                          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                        }
                        className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-[280px] overflow-y-auto space-y-1.5">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground text-xs">
                        No live outbid alerts yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((item) =>
                                item.id === n.id ? { ...item, read: true } : item
                              )
                            )
                            navigate(`/auction/${n.auctionId}`)
                          }}
                          className={`flex flex-col gap-0.5 p-2.5 rounded-lg cursor-pointer transition text-left ${
                            n.read
                              ? 'hover:bg-secondary/50'
                              : 'bg-primary/5 hover:bg-primary/10 border-l-2 border-primary'
                          }`}
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="font-semibold text-xs text-foreground">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {new Date(n.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-snug">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User / Login Dropdown */}
          <div className="relative group py-3 h-full flex items-center">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-secondary/70 transition font-semibold text-sm cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-xs shrink-0">
                  {user?.name?.slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate text-foreground">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:rotate-180 transition-transform duration-200 hidden sm:inline" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground hover:brightness-105 transition font-semibold text-sm cursor-pointer shadow-xs"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}

            {/* Dropdown Menu */}
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 top-full pt-1 w-64 z-50 transition-all duration-150">
              <div className="bg-card border border-border shadow-xl rounded-xl p-2.5 space-y-1 text-foreground text-sm">
                {!isAuthenticated ? (
                  <div className="flex justify-between items-center px-2 pb-2 mb-1 border-b border-border text-xs font-semibold">
                    <span className="text-muted-foreground">New to AuctionPro?</span>
                    <button
                      onClick={() => navigate('/register')}
                      className="text-primary hover:underline font-bold cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>
                ) : (
                  <div className="px-2.5 py-2 mb-1 border-b border-border">
                    <p className="font-bold text-sm truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                )}

                <div className="space-y-0.5 max-h-[70vh] overflow-y-auto">
                  <button
                    onClick={() =>
                      navigate(isAuthenticated ? '/profile?tab=profile' : '/login?redirect=profile')
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() =>
                      navigate(isAuthenticated ? '/profile?tab=bids' : '/login?redirect=bids')
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Gavel className="w-4 h-4 text-muted-foreground" />
                    <span>My Bids</span>
                  </button>

                  <button
                    onClick={() =>
                      navigate(
                        isAuthenticated ? '/profile?tab=watchlist' : '/login?redirect=watchlist'
                      )
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-muted-foreground" />
                    <span>Watchlist</span>
                  </button>

                  <CreateListingModal
                    trigger={
                      <button className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer">
                        <Store className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span>Sell an Item</span>
                      </button>
                    }
                  />

                  <button
                    onClick={() =>
                      navigate(isAuthenticated ? '/profile?tab=rewards' : '/login?redirect=rewards')
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-muted-foreground" />
                    <span>Rewards Hub</span>
                  </button>

                  <button
                    onClick={() =>
                      navigate(
                        isAuthenticated ? '/profile?tab=giftcards' : '/login?redirect=giftcards'
                      )
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-muted-foreground" />
                    <span>Wallet &amp; Promo Codes</span>
                  </button>

                  <button
                    onClick={() =>
                      navigate(
                        isAuthenticated
                          ? '/profile?tab=notifications'
                          : '/login?redirect=notifications'
                      )
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-muted-foreground" />
                    <span>Notification Settings</span>
                  </button>

                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Headphones className="w-4 h-4 text-muted-foreground" />
                    <span>Help &amp; Support</span>
                  </button>

                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('open-advertise-modal'))}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span>Promote Listing</span>
                  </button>

                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('open-download-app-modal'))}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-secondary/70 rounded-lg text-left transition font-medium cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-muted-foreground" />
                    <span>Mobile App</span>
                  </button>

                  {isAuthenticated && (
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-red-500/10 text-red-600 rounded-lg text-left transition font-semibold mt-1 pt-2 border-t border-border cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
