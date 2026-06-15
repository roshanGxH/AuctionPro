const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws'

type MessageCallback = (data: any) => void
type ConnectionCallback = () => void
type ErrorCallback = (error: any) => void

class WebSocketService {
  private ws: WebSocket | null = null
  private listeners: Map<string, MessageCallback[]> = new Map()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 3000
  private token: string = ''
  private messageQueue: Array<{ type: string; data: any }> = []
  private isConnected = false

  connect(token: string, onConnect?: ConnectionCallback, onError?: ErrorCallback): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.token = token
        const wsUrl = WS_URL.startsWith('ws') ? WS_URL : `ws${WS_URL.substring(4)}`
        
        this.ws = new WebSocket(wsUrl)
        
        this.ws.onopen = () => {
          this.reconnectAttempts = 0
          this.isConnected = true
          console.log('[WebSocket] Connected')
          
          // Send auth message
          this.send('auth', { token })
          
          // Process queued messages
          while (this.messageQueue.length > 0) {
            const msg = this.messageQueue.shift()
            if (msg) {
              this.send(msg.type, msg.data)
            }
          }
          
          if (onConnect) onConnect()
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data)
            const { type, data } = message
            
            if (type) {
              this.emit(type, data)
            }
          } catch (error) {
            console.error('[WebSocket] Failed to parse message:', error)
          }
        }

        this.ws.onerror = (error) => {
          console.error('[WebSocket] Error:', error)
          this.isConnected = false
          if (onError) onError(error)
        }

        this.ws.onclose = () => {
          this.isConnected = false
          console.log('[WebSocket] Disconnected')
          this.attemptReconnect(token, onConnect, onError)
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  private attemptReconnect(token: string, onConnect?: ConnectionCallback, onError?: ErrorCallback): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`[WebSocket] Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      
      setTimeout(() => {
        this.connect(token, onConnect, onError).catch((error) => {
          console.error('[WebSocket] Reconnection failed:', error)
        })
      }, this.reconnectDelay)
    } else {
      console.error('[WebSocket] Max reconnection attempts reached')
    }
  }

  subscribe(destination: string, callback: MessageCallback): void {
    if (!this.listeners.has(destination)) {
      this.listeners.set(destination, [])
    }
    this.listeners.get(destination)!.push(callback)
    
    // Subscribe on server
    this.send('subscribe', { destination })
  }

  unsubscribe(destination: string): void {
    this.listeners.delete(destination)
    this.send('unsubscribe', { destination })
  }

  send(type: string, data: any): void {
    const message = JSON.stringify({ type, data })
    
    if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(message)
    } else {
      // Queue message for when connection is ready
      this.messageQueue.push({ type, data })
    }
  }

  on(event: string, callback: MessageCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(callback)
  }

  off(event: string, callback: MessageCallback): void {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(data))
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.isConnected = false
      this.listeners.clear()
      this.messageQueue = []
      console.log('[WebSocket] Disconnected')
    }
  }

  getIsConnected(): boolean {
    return this.isConnected
  }
}

export default new WebSocketService()
