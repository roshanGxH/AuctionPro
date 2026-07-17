import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Headphones, Send, X, Bot, User, Minimize2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

interface Message {
  id: string
  text: string
  sender: 'bot' | 'user'
  timestamp: Date
}

export function CustomerCareWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const { user, isAuthenticated } = useAuth()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Register custom event listener to open chat from anywhere
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true)
      // Welcome message if chat empty
      if (messages.length === 0) {
        setMessages([
          {
            id: 'welcome',
            text: `Hi ${user?.name || 'there'}! Welcome to AuctionPro Support. 24x7 Customer Care here. How can I help you today?`,
            sender: 'bot',
            timestamp: new Date(),
          },
        ])
      }
    }

    window.addEventListener('open-customer-care', handleOpen)
    return () => window.removeEventListener('open-customer-care', handleOpen)
  }, [user, messages.length])

  // Scroll to bottom on message updates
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

    // Generate responsive response
    setTimeout(() => {
      const text = userMsg.text.toLowerCase()
      let replyText = ''

      if (text.includes('bid') || text.includes('place a bid') || text.includes('bidding')) {
        replyText = 'To place a bid: navigate to an active auction page, type your bid amount in the "Place a Bid" box, and submit. Bids must meet the minimum increments ($100). You cannot bid on your own listings.'
      } else if (text.includes('reverse') || text.includes('reverse auction')) {
        replyText = 'In a Reverse Auction, the lowest unique bid wins! The price decrements, and sellers offer lower prices to secure the deal. Bids must be at least $100 lower than the current minimum.'
      } else if (text.includes('sell') || text.includes('create') || text.includes('listing') || text.includes('seller')) {
        replyText = 'Ready to sell? Open the user dropdown and click "Become a Seller" or tap the "+" composer in the home feed. You can describe your item, set prices, and use our Gemini AI to auto-fill description text!'
      } else if (text.includes('reward') || text.includes('point')) {
        replyText = 'You earn 50 rewards points for placing bids and 200 points for creating listings! Visit the Rewards tab in your Profile to view your balance and redeem points for digital gift cards.'
      } else if (text.includes('gift') || text.includes('coupon') || text.includes('promo')) {
        replyText = 'Redeem promo codes in the Gift Cards tab in your Profile (e.g. use code "WELCOME100" for an instant $100 virtual balance credit).'
      } else if (text.includes('admin') || text.includes('moderate')) {
        replyText = 'Administrators have access to the Admin Dashboard (shield icon in the navbar) to manage user accounts, suspend violations, or cancel listing items.'
      } else {
        replyText = "Thanks for asking! I'm the AuctionPro Help Assistant. For specific inquiries, you can also contact support@auctionpro.com or call our toll-free support line at 1-800-AUCTION-PRO."
      }

      const botMsg: Message = {
        id: String(Date.now() + 1),
        text: replyText,
        sender: 'bot',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, botMsg])
    }, 1000)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => window.dispatchEvent(new CustomEvent('open-customer-care'))}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all z-50 cursor-pointer border border-primary/20"
        title="24x7 Support Care"
      >
        <Headphones className="w-6 h-6" />
      </button>
    )
  }

  return (
    <Card className="fixed bottom-6 right-6 w-80 sm:w-96 h-[460px] shadow-2xl border border-border bg-card rounded-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5 duration-200">
      <CardHeader className="bg-primary text-primary-foreground p-4 flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2 select-none">
          <div className="w-8 h-8 rounded-full bg-primary-foreground/15 flex items-center justify-center font-bold">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div>
            <CardTitle className="text-sm font-black tracking-tight">Customer Care Chat</CardTitle>
            <span className="text-[10px] text-primary-foreground/75 font-semibold">Online • Average reply 1 min</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-primary-foreground/15 rounded-lg transition"
            title="Minimize"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-muted/60 scrollbar-track-transparent">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot'
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}>
              {isBot && (
                <div className="w-6 h-6 rounded-full bg-secondary text-muted-foreground flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="max-w-[75%] flex flex-col gap-0.5">
                <div className={`p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-xs ${
                  isBot 
                    ? 'bg-secondary text-foreground rounded-tl-xs' 
                    : 'bg-primary text-primary-foreground rounded-tr-xs'
                }`}>
                  {msg.text}
                </div>
                <span className={`text-[9px] text-muted-foreground mt-0.5 px-1 ${!isBot && 'text-right'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {!isBot && (
                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-[10px] shrink-0">
                  {user?.name?.slice(0, 2).toUpperCase() || 'U'}
                </div>
              )}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Input */}
      <div className="p-3 border-t border-border shrink-0 bg-card flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask a question about bidding, selling..."
          className="flex-1 bg-secondary text-xs text-foreground px-3.5 py-2.5 rounded-xl border border-border/80 focus:outline-hidden focus:ring-2 focus:ring-ring transition"
        />
        <Button onClick={handleSendMessage} className="p-2.5 rounded-xl shrink-0" size="icon">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}
