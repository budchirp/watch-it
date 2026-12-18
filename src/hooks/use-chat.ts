import { useCallback, useEffect, useRef, useState } from 'react'

import { config } from '../lib/config'

export type ChatStatus = 'connecting' | 'open' | 'closed'

export interface ChatMessage {
  id: string
  username: string
  content: string
  timestamp: string
}

interface UseChatOptions {
  token: string
  onUnauthorized: () => void
}

interface RawChatMessage {
  id?: unknown
  username?: unknown
  sender?: unknown
  content?: unknown
  timestamp?: unknown
}

interface ChatPayload {
  type?: unknown
  messages?: unknown
  message?: unknown
}

const RECONNECT_DELAY_MS = 2000

const AUTH_CLOSE_REASONS = new Set([
  'Invalid or expired token',
  'Authentication required',
  'Invalid user'
])

const normalizeMessage = (raw: unknown, index: number): ChatMessage | null => {
  if (!raw || typeof raw !== 'object') return null

  const value = raw as RawChatMessage
  if (typeof value.content !== 'string') return null

  const username =
    typeof value.username === 'string' && value.username.trim()
      ? value.username.trim()
      : typeof value.sender === 'string' && value.sender.trim()
        ? value.sender.trim()
        : 'Misafir'
  const timestamp =
    typeof value.timestamp === 'string' && value.timestamp
      ? value.timestamp
      : new Date().toISOString()
  const id =
    typeof value.id === 'string' && value.id
      ? value.id
      : `${username}-${timestamp}-${index}`

  return { id, username, content: value.content, timestamp }
}

export const useChat = ({ token, onUnauthorized }: UseChatOptions) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [status, setStatus] = useState<ChatStatus>('connecting')
  const [error, setError] = useState('')

  const socketRef = useRef<WebSocket | null>(null)
  const onUnauthorizedRef = useRef(onUnauthorized)

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized
  }, [onUnauthorized])

  useEffect(() => {
    let cancelled = false
    let reconnectTimer: number | undefined

    setMessages([])
    setError('')
    setStatus('connecting')

    const connect = (): void => {
      if (cancelled) return

      setStatus('connecting')
      setError('')

      const socket = new WebSocket(`${config.wsUrl}?token=${encodeURIComponent(token)}`)
      socketRef.current = socket

      socket.onopen = () => {
        if (cancelled) return
        setStatus('open')
        setError('')
      }

      socket.onmessage = (event) => {
        if (cancelled) return

        try {
          const payload = JSON.parse(String(event.data)) as ChatPayload

          if (payload.type === 'history' && Array.isArray(payload.messages)) {
            const history = payload.messages
              .map((item, index) => normalizeMessage(item, index))
              .filter((item): item is ChatMessage => item !== null)

            setMessages(history)
            return
          }

          if (payload.type === 'message' && payload.message) {
            const next = normalizeMessage(payload.message, 0)
            if (!next) return

            setMessages((previous) =>
              previous.some((message) => message.id === next.id) ? previous : [...previous, next]
            )
          }
        } catch {
          // Ignore malformed chat frames.
        }
      }

      socket.onclose = (event) => {
        if (cancelled) return

        setStatus('closed')

        if (event.code === 1008) {
          if (AUTH_CLOSE_REASONS.has(event.reason)) {
            onUnauthorizedRef.current()
            return
          }

          setError(event.reason || 'Sohbet sunucusu bağlantıyı reddetti.')
          return
        }

        reconnectTimer = window.setTimeout(connect, RECONNECT_DELAY_MS)
      }
    }

    connect()

    return () => {
      cancelled = true
      if (reconnectTimer !== undefined) {
        window.clearTimeout(reconnectTimer)
      }

      const socket = socketRef.current
      socketRef.current = null
      socket?.close()
    }
  }, [token])

  const sendMessage = useCallback((content: string): boolean => {
    const text = content.trim()
    const socket = socketRef.current

    if (!text || !socket || socket.readyState !== WebSocket.OPEN) return false

    socket.send(JSON.stringify({ type: 'message', content: text }))
    return true
  }, [])

  return { messages, status, error, sendMessage }
}
