import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { CreateListingModal } from '@/components/auctions/CreateListingModal'
import { useState, useEffect } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { toast } from 'sonner'
import { Home, Store, Shield, Search, ChevronDown, LogOut, User, Plus, ShoppingCart, Zap, ShoppingBag, Gift, CreditCard, Bell, Headphones, TrendingUp, Heart, Download, Gavel, EllipsisVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { subscribe, unsubscribe } = useWebSocket()
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return

    const topic = `/topic/notifications/${user.email}`
    
    const timer = setTimeout(() => {
      subscribe(topic, (data) => {
        if (data && data.notification) {
          setNotifications((prev) => [data.notification, ...prev])
          toast.info(data.notification.title, {
            description: data.notification.body,
          })
        }
      })
    }, 1000)

    return () => {
      clearTimeout(timer)
      unsubscribe(topic)
    }
  }, [isAuthenticated, user?.email, subscribe, unsubscribe])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="bg-card text-foreground border-b border-border shadow-sm sticky top-0 z-50 h-14">
      <div className="max-w-7xl mx-auto px-4 h-full flex justify-between items-center">
        {/* Left: Brand logo & Mock Search Bar */}
        <div className="flex items-center gap-2 flex-1">
          <Link to="/" className="flex items-center justify-center select-none shrink-0">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-black text-2xl pb-1 hover:brightness-95 transition-all shadow-sm">
              a
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-2 bg-secondary hover:bg-secondary/80 transition px-3 py-2 rounded-full text-muted-foreground w-60 cursor-pointer">
            <Search className="w-4 h-4" />
            <span className="text-sm">Search AuctionPro</span>
          </div>
        </div>

        {/* Center: Facebook-style Tabbed Navigation */}
        <div className="flex items-center justify-center h-full flex-1 max-w-md">
          <Link
            to="/"
            className={`flex items-center justify-center w-20 md:w-28 h-full border-b-[3px] transition ${
              isActive('/')
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:bg-secondary/40'
            }`}
            title="Home Feed"
          >
            <Home className="w-7 h-7" />
          </Link>

          {isAuthenticated && (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`flex items-center justify-center w-20 md:w-28 h-full border-b-[3px] transition ${
                    isActive('/admin')
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:bg-secondary/40'
                  }`}
                  title="Admin Dashboard"
                >
                  <Shield className="w-7 h-7" />
                </Link>
              )}
            </>
          )}
        </div>

        {/* Right: Actions / Profile Menu */}
        <div className="flex items-center justify-end gap-6 flex-1 select-none h-full">
          
          {/* 1. Login / User Dropdown (Hover-triggered) */}
          <div className="relative group py-4 h-full flex items-center">
            {isAuthenticated ? (
              <button className="flex items-center gap-1.5 hover:text-primary transition font-semibold text-sm cursor-pointer h-full">
                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-xs shrink-0">
                  {user?.name?.slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden sm:inline max-w-[90px] truncate">{user?.name?.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:rotate-180 transition-transform duration-200 hidden sm:inline" />
              </button>
            ) : (
              <button onClick={() => navigate('/login')} className="flex items-center gap-1.5 hover:text-primary transition font-semibold text-sm cursor-pointer h-full">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="hidden sm:inline">Login</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:rotate-180 transition-transform duration-200 hidden sm:inline" />
              </button>
            )}

            {/* Dropdown Menu Panel */}
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 top-full pt-1.5 w-64 z-50 transition-all duration-200">
              <div className="bg-card border border-border shadow-xl rounded-xl p-3 space-y-2.5 text-foreground text-sm relative">
                {/* Arrow pointer */}
                <div className="absolute -top-1.5 right-6 w-2.5 h-2.5 bg-card border-t border-l border-border rotate-45" />

                {/* Guest Signup header */}
                {!isAuthenticated && (
                  <div className="flex justify-between items-center pb-2 border-b border-border text-xs font-semibold">
                    <span className="text-muted-foreground">New customer?</span>
                    <button onClick={() => navigate('/register')} className="text-primary hover:underline font-bold">
                      Sign Up
                    </button>
                  </div>
                )}

                {/* Dropdown Menu Items */}
                <div className="space-y-0.5 max-h-[70vh] overflow-y-auto scrollbar-none">
                  {/* My Profile */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=profile' : '/login?redirect=profile')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>My Profile</span>
                  </button>

                  {/* My Bids */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=bids' : '/login?redirect=bids')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <ShoppingBag className="w-4 h-4 text-muted-foreground" />
                    <span>My Bids</span>
                  </button>

                  {/* Watchlist */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=watchlist' : '/login?redirect=watchlist')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Heart className="w-4 h-4 text-muted-foreground" />
                    <span>Watchlist</span>
                  </button>

                  {/* Become a Seller */}
                  <div className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Store className="w-4 h-4 text-muted-foreground shrink-0" />
                    <CreateListingModal trigger={<button className="text-left font-medium w-full">Become a Seller</button>} />
                  </div>

                  {/* Rewards */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=rewards' : '/login?redirect=rewards')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Gift className="w-4 h-4 text-muted-foreground" />
                    <span>Rewards</span>
                  </button>

                  {/* Gift Cards */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=giftcards' : '/login?redirect=giftcards')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <CreditCard className="w-4 h-4 text-muted-foreground" />
                    <span>Gift Cards</span>
                  </button>

                  {/* Notifications */}
                  <button onClick={() => navigate(isAuthenticated ? '/profile?tab=notifications' : '/login?redirect=notifications')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Bell className="w-4 h-4 text-muted-foreground" />
                    <span>Notification Preferences</span>
                  </button>

                  {/* Support */}
                  <button onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Headphones className="w-4 h-4 text-muted-foreground" />
                    <span>24x7 Customer Care</span>
                  </button>

                  {/* Advertise */}
                  <button onClick={() => window.dispatchEvent(new CustomEvent('open-advertise-modal'))} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span>Advertise Listing</span>
                  </button>

                  {/* Download App */}
                  <button onClick={() => window.dispatchEvent(new CustomEvent('open-download-app-modal'))} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                    <Download className="w-4 h-4 text-muted-foreground" />
                    <span>Download App</span>
                  </button>

                  {/* Log Out (Authenticated only) */}
                  {isAuthenticated && (
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-red-500/10 text-red-600 rounded-lg text-left transition font-bold mt-2 pt-2 border-t border-border">
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. More Dropdown (Hover-triggered) */}
          <div className="relative group py-4 h-full flex items-center">
            <button className="flex items-center gap-1 hover:text-primary transition font-semibold text-sm cursor-pointer h-full">
              <span className="hidden sm:inline">More</span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:rotate-180 transition-transform duration-200 hidden sm:inline" />
              <EllipsisVertical className="w-5 h-5 text-muted-foreground sm:hidden" />
            </button>

            {/* Dropdown Menu Panel */}
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 top-full pt-1.5 w-56 z-50 transition-all duration-200">
              <div className="bg-card border border-border shadow-xl rounded-xl p-3 space-y-0.5 text-foreground text-sm relative">
                {/* Arrow pointer */}
                <div className="absolute -top-1.5 right-6 w-2.5 h-2.5 bg-card border-t border-l border-border rotate-45" />

                {/* Become a Seller */}
                <div className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                  <Store className="w-4 h-4 text-muted-foreground shrink-0" />
                  <CreateListingModal trigger={<button className="text-left font-medium w-full">Become a Seller</button>} />
                </div>

                {/* Notification Settings */}
                <button onClick={() => navigate(isAuthenticated ? '/profile?tab=notifications' : '/login?redirect=notifications')} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <span>Notification Settings</span>
                </button>

                {/* Customer Care */}
                <button onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                  <Headphones className="w-4 h-4 text-muted-foreground" />
                  <span>24x7 Customer Care</span>
                </button>

                {/* Advertise */}
                <button onClick={() => window.dispatchEvent(new CustomEvent('open-advertise-modal'))} className="w-full flex items-center gap-3 px-2 py-2 hover:bg-secondary/60 rounded-lg text-left transition font-medium text-foreground cursor-pointer">
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  <span>Advertise Listing</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. Notification Bell Dropdown (Hover-triggered) */}
          {isAuthenticated && (
            <div className="relative group py-4 h-full flex items-center">
              <button className="relative p-1.5 hover:bg-secondary/60 rounded-full transition cursor-pointer text-muted-foreground hover:text-foreground">
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Dropdown Menu Panel */}
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 top-full pt-1.5 w-80 z-50 transition-all duration-200">
                <div className="bg-card border border-border shadow-xl rounded-xl p-3 space-y-2.5 text-foreground text-sm relative">
                  {/* Arrow pointer */}
                  <div className="absolute -top-1.5 right-4 w-2.5 h-2.5 bg-card border-t border-l border-border rotate-45" />

                  <div className="flex justify-between items-center pb-2 border-b border-border select-none">
                    <span className="font-bold text-sm">Notifications</span>
                    {notifications.length > 0 && (
                      <button 
                        onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))} 
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="max-h-[300px] overflow-y-auto space-y-1.5 scrollbar-none">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground text-xs font-medium">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item))
                            navigate(`/auction/${n.auctionId}`)
                          }}
                          className={`flex flex-col gap-0.5 p-2 rounded-lg cursor-pointer transition text-left ${
                            n.read ? 'hover:bg-secondary/40' : 'bg-primary/5 hover:bg-primary/10 border-l-2 border-primary'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-xs text-foreground">{n.title}</span>
                            <span className="text-[10px] text-muted-foreground">{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-xs text-foreground/80 leading-normal">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. Cart Button */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-1.5 hover:text-primary transition font-semibold text-sm cursor-pointer py-2 h-full"
          >
            <ShoppingCart className="w-4.5 h-4.5 text-muted-foreground" />
            <span className="hidden sm:inline">Cart</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
