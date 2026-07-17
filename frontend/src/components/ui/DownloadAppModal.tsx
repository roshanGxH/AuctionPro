import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Smartphone, Download, Check, Sparkles } from 'lucide-react'

interface DownloadAppModalProps {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

import { useEffect } from 'react'

export function DownloadAppModal({ trigger, open, onOpenChange }: DownloadAppModalProps) {
  const [localOpen, setLocalOpen] = useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : localOpen

  const setIsOpen = (val: boolean) => {
    if (onOpenChange) onOpenChange(val)
    setLocalOpen(val)
  }

  const [downloading, setDownloading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  // Listen to open-download-app-modal event
  useEffect(() => {
    const handleOpen = () => setIsOpen(true)
    window.addEventListener('open-download-app-modal', handleOpen)
    return () => window.removeEventListener('open-download-app-modal', handleOpen)
  }, [])

  const handleDownloadDemo = () => {
    setDownloading(true)
    setTimeout(() => {
      setDownloading(false)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 3000)
    }, 2000)
  }

  const modalContent = (
    <DialogContent className="max-w-md w-full bg-card p-6 border border-border rounded-2xl shadow-2xl">
      <DialogHeader>
        <DialogTitle className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2 select-none">
          <Smartphone className="w-6 h-6 text-primary" />
          Get the AuctionPro App
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-6 pt-4 text-center">
        <p className="text-muted-foreground text-sm leading-relaxed">
          Bid on the go, track listings, and get real-time outbid notifications instantly on your iOS or Android device.
        </p>

        {/* QR Code Graphic */}
        <div className="flex flex-col items-center justify-center bg-secondary/35 border border-border/80 rounded-2xl p-6 max-w-[240px] mx-auto shadow-inner relative group overflow-hidden">
          <div className="absolute top-0 right-0 bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded-bl-lg flex items-center gap-1 select-none">
            <Sparkles className="w-2.5 h-2.5" /> Fast Scan
          </div>
          
          {/* Simulated Premium SVG QR Code */}
          <svg viewBox="0 0 100 100" className="w-36 h-36 text-foreground fill-current">
            {/* Outer square borders */}
            <path d="M 0 0 h 30 v 10 h -20 v 20 h -10 Z" />
            <path d="M 70 0 h 30 v 30 h -10 v -20 h -20 Z" />
            <path d="M 0 70 h 10 v 20 h 20 v 10 h -30 Z" />
            <path d="M 90 70 h 10 v 30 h -30 v -10 h 20 Z" />
            
            {/* Corner squares (position detection) */}
            <rect x="5" y="5" width="20" height="20" rx="2" />
            <rect x="8" y="8" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="11" y="11" width="8" height="8" rx="0.5" />
            
            <rect x="75" y="5" width="20" height="20" rx="2" />
            <rect x="78" y="8" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="81" y="11" width="8" height="8" rx="0.5" />

            <rect x="5" y="75" width="20" height="20" rx="2" />
            <rect x="8" y="78" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="11" y="81" width="8" height="8" rx="0.5" />

            {/* Random QR noise blocks */}
            <rect x="35" y="10" width="8" height="8" rx="1" />
            <rect x="48" y="5" width="12" height="6" rx="0.5" />
            <rect x="35" y="25" width="15" height="4" rx="0.5" />
            <rect x="55" y="22" width="10" height="10" rx="1" />
            
            <rect x="10" y="35" width="8" height="15" rx="1" />
            <rect x="25" y="45" width="20" height="10" rx="1" />
            <rect x="15" y="58" width="12" height="6" rx="0.5" />

            <rect x="55" y="45" width="8" height="18" rx="1" />
            <rect x="70" y="38" width="22" height="8" rx="1" />
            <rect x="80" y="52" width="12" height="12" rx="1.5" />

            <rect x="38" y="65" width="10" height="22" rx="1" />
            <rect x="55" y="75" width="18" height="8" rx="1" />
            <rect x="78" y="75" width="15" height="15" rx="1" />
          </svg>
          <span className="text-[11px] font-bold text-foreground/80 mt-3 select-none">
            Scan with iOS or Android
          </span>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a
            href="https://www.apple.com/app-store/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2 px-3 bg-foreground text-background hover:bg-foreground/90 font-bold text-xs rounded-xl shadow-sm transition"
          >
            <span> App Store</span>
          </a>
          <a
            href="https://play.google.com/store"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2 px-3 bg-foreground text-background hover:bg-foreground/90 font-bold text-xs rounded-xl shadow-sm transition"
          >
            <span>🤖 Google Play</span>
          </a>
        </div>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-muted-foreground text-[10px] font-bold uppercase tracking-wider">or direct link</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        <Button
          onClick={handleDownloadDemo}
          className="w-full font-bold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition"
          disabled={downloading}
          variant="secondary"
        >
          {downloading ? (
            'Preparing Download...'
          ) : downloaded ? (
            <>
              <Check className="w-4 h-4 text-green-500" />
              Direct Download Started!
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Download APK Directly
            </>
          )}
        </Button>
      </div>

      <div className="flex justify-end pt-4 border-t border-border mt-4">
        <DialogClose asChild>
          <Button variant="outline" className="rounded-xl px-5 text-sm font-semibold">
            Close
          </Button>
        </DialogClose>
      </div>
    </DialogContent>
  )

  if (trigger) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        {modalContent}
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {modalContent}
    </Dialog>
  )
}
