import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'
import webSocketService from '@/lib/websocket'

export function useWebSocket() {
  const { token } = useAuthStore()
  const wsRef = useRef(webSocketService)
  const isConnectingRef = useRef(false)

  const connect = useCallback(async () => {
    if (!token || isConnectingRef.current) return

    isConnectingRef.current = true
    try {
      await wsRef.current.connect(
        token,
        () => console.log('[useWebSocket] Connected'),
        (error) => console.error('[useWebSocket] Error:', error)
      )
    } catch (error) {
      console.error('[useWebSocket] Connection failed:', error)
    } finally {
      isConnectingRef.current = false
    }
  }, [token])

  const disconnect = useCallback(() => {
    wsRef.current.disconnect()
  }, [])

  const subscribe = useCallback((destination: string, callback: (data: any) => void) => {
    if (wsRef.current.getIsConnected()) {
      wsRef.current.subscribe(destination, callback)
    }
  }, [])

  const unsubscribe = useCallback((destination: string) => {
    wsRef.current.unsubscribe(destination)
  }, [])

  const send = useCallback((destination: string, body: any) => {
    if (wsRef.current.getIsConnected()) {
      wsRef.current.send(destination, body)
    }
  }, [])

  const isConnected = useCallback(() => {
    return wsRef.current.getIsConnected()
  }, [])

  useEffect(() => {
    if (token) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [token, connect, disconnect])

  return {
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    send,
    isConnected,
  }
}
