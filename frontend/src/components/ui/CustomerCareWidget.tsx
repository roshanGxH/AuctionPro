import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Headphones, Send, MessageSquare, Minimize2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

interface Message {
  id: string
  text: string
  sender: 'support' | 'user'
  timestamp: Date
}

export function CustomerCareWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const { user } = useAuth()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true)
      if (messages.length === 0) {
        setMessages([
          {
            id: 'welcome',
            text: `Hi ${user?.name || 'there'}! Welcome to AuctionPro Support. Ask about bidding rules, reverse auctions, selling items, or promo codes.`,
            sender: 'support',
            timestamp: new Date(),
          },
        ])
      }
    }

    window.addEventListener('open-customer-care', handleOpen)
    return () => window.removeEventListener('open-customer-care', handleOpen)
  }, [user, messages.length])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  const handleSendMessage = () => {
    if (!inputValue.trim()) return

    const userMsg: Message = {
      id: String(Date.now()),
      text: inputValue.trim(),
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputValue('')

    setTimeout(() => {
      const text = userMsg.text.toLowerCase()
      let replyText = ''

      if (text.includes('bid') || text.includes('place a bid') || text.includes('bidding')) {
        replyText =
          'To place a bid, open any active auction lot, enter your amount (minimum $100 step on active forward auctions), and submit. You cannot bid on your own listings.'
      } else if (text.includes('reverse')) {
        replyText =
          'In a Reverse Auction, the lowest valid bid wins. Each new bid must be at least $100 lower than the current lowest price.'
      } else if (text.includes('sell') || text.includes('create') || text.includes('listing')) {
        replyText =
          'Click "Sell Item" in the top bar to publish an auction. You can set the format (Forward or Reverse), starting price, deadline, and description.'
      } else if (text.includes('reward') || text.includes('point')) {
        replyText =
          'You earn 50 reward points per bid and 200 points per published listing. Visit My Hub → Rewards Hub to redeem points for wallet credits.'
      } else if (text.includes('gift') || text.includes('coupon') || text.includes('promo')) {
        replyText =
          'Redeem promo codes in My Hub → Wallet & Codes (for example, WELCOME100 or AUCTION50).'
      } else if (text.includes('admin') || text.includes('moderate')) {
        replyText =
          'Administrators can access the Admin page from the top navigation bar to monitor stats, suspend/activate accounts, or remove listings.'
      } else {
        replyText =
          'Thanks for reaching out! You can browse live auctions from the Marketplace, track bids in My Hub, or email support@auctionpro.com for account help.'
      }

      const supportMsg: Message = {
        id: String(Date.now() + 1),
        text: replyText,
        sender: 'support',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, supportMsg])
    }, 500)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))}
        className="fixed bottom-6 right-6 w-13 h-13 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all z-50 cursor-pointer border border-primary/20"
        title="Help & Support"
        aria-label="Open Help & Support"
      >
        <Headphones className="w-6 h-6" />
      </button>
    )
  }

  return (
    <Card className="fixed bottom-6 right-6 w-80 sm:w-96 h-[450px] shadow-2xl border border-border bg-card rounded-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5 duration-200">
      <CardHeader className="bg-primary text-primary-foreground p-4 flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 select-none">
          <div className="w-8 h-8 rounded-xl bg-primary-foreground/15 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">AuctionPro Support</CardTitle>
            <span className="text-[11px] text-primary-foreground/80 font-medium">
              Help Desk • Quick Answers
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1.5 hover:bg-primary-foreground/15 rounded-lg transition cursor-pointer"
          title="Minimize"
          aria-label="Minimize support chat"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isSupport = msg.sender === 'support'
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isSupport ? 'justify-start' : 'justify-end'}`}>
              {isSupport && (
                <div className="w-6 h-6 rounded-lg bg-secondary text-muted-foreground flex items-center justify-center shrink-0 mt-0.5">
                  <Headphones className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="max-w-[78%] flex flex-col gap-0.5">
                <div
                  className={`p-3 rounded-2xl text-xs leading-relaxed font-medium ${
                    isSupport
                      ? 'bg-secondary text-foreground rounded-tl-xs'
                      : 'bg-primary text-primary-foreground rounded-tr-xs'
                  }`}
                >
                  {msg.text}
                </div>
                <span
                  className={`text-[10px] text-muted-foreground px-1 ${!isSupport && 'text-right'}`}
                >
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {!isSupport && (
                <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-[10px] shrink-0 mt-0.5">
                  {user?.name?.slice(0, 2).toUpperCase() || 'U'}
                </div>
              )}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </CardContent>

      <div className="p-3 border-t border-border shrink-0 bg-card flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask about bidding, selling, rewards..."
          className="flex-1 bg-secondary/70 text-xs text-foreground px-3.5 py-2.5 rounded-xl border border-border focus:outline-hidden focus:ring-2 focus:ring-ring transition"
        />
        <Button onClick={handleSendMessage} className="p-2.5 rounded-xl shrink-0 cursor-pointer" size="icon">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}
