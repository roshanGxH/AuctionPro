import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Smartphone, Download, Check, QrCode } from 'lucide-react'

interface DownloadAppModalProps {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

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
    }, 1200)
  }

  const modalContent = (
    <DialogContent className="max-w-md w-full bg-card p-6 border border-border rounded-2xl shadow-2xl">
      <DialogHeader>
        <DialogTitle className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2 select-none">
          <Smartphone className="w-5 h-5 text-primary" />
          AuctionPro Mobile App
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-6 pt-3 text-center">
        <p className="text-muted-foreground text-sm leading-relaxed">
          Place bids on the go, manage your watchlist, and receive instant outbid notifications on iOS and Android.
        </p>

        <div className="flex flex-col items-center justify-center bg-secondary/35 border border-border rounded-2xl p-6 max-w-[240px] mx-auto relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-primary/10 text-primary text-[10px] font-bold px-2.5 py-1 rounded-bl-xl flex items-center gap-1 select-none">
            <QrCode className="w-3 h-3" /> Scan QR
          </div>

          <svg viewBox="0 0 100 100" className="w-36 h-36 text-foreground fill-current mt-2">
            <path d="M 0 0 h 30 v 10 h -20 v 20 h -10 Z" />
            <path d="M 70 0 h 30 v 30 h -10 v -20 h -20 Z" />
            <path d="M 0 70 h 10 v 20 h 20 v 10 h -30 Z" />
            <path d="M 90 70 h 10 v 30 h -30 v -10 h 20 Z" />
            <rect x="5" y="5" width="20" height="20" rx="2" />
            <rect x="8" y="8" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="11" y="11" width="8" height="8" rx="0.5" />
            <rect x="75" y="5" width="20" height="20" rx="2" />
            <rect x="78" y="8" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="81" y="11" width="8" height="8" rx="0.5" />
            <rect x="5" y="75" width="20" height="20" rx="2" />
            <rect x="8" y="78" width="14" height="14" fill="var(--card)" rx="1" />
            <rect x="11" y="81" width="8" height="8" rx="0.5" />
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
          <span className="text-[11px] font-semibold text-muted-foreground mt-3 select-none">
            Scan with iOS or Android camera
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <a
            href="https://www.apple.com/app-store/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-foreground text-background hover:bg-foreground/90 font-semibold text-xs rounded-xl shadow-xs transition"
          >
            App Store (iOS)
          </a>
          <a
            href="https://play.google.com/store"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-foreground text-background hover:bg-foreground/90 font-semibold text-xs rounded-xl shadow-xs transition"
          >
            Google Play
          </a>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-border" />
          <span className="flex-shrink mx-4 text-muted-foreground text-[10px] font-bold uppercase tracking-wider">
            or direct install
          </span>
          <div className="flex-grow border-t border-border" />
        </div>

        <Button
          onClick={handleDownloadDemo}
          className="w-full font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          disabled={downloading}
          variant="secondary"
        >
          {downloading ? (
            'Preparing Package...'
          ) : downloaded ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              Package Ready
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Download Android APK
            </>
          )}
        </Button>
      </div>

      <div className="flex justify-end pt-4 border-t border-border mt-4">
        <DialogClose asChild>
          <Button variant="outline" className="rounded-xl px-5 text-sm font-semibold cursor-pointer">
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
