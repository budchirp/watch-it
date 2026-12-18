import type React from 'react'
import { useEffect, useRef } from 'react'

import { Column, Text } from '@trash-kit/ui'

import type { ChatMessage, ChatStatus } from '../hooks/use-chat'

import { ChatComposer } from './chat-composer'
import { ChatMessageItem } from './chat-message'

interface ChatPanelProps {
  username: string
  messages: ChatMessage[]
  status: ChatStatus
  error: string
  onSend: (content: string) => boolean
}

const getPlaceholder = (status: ChatStatus): string => {
  if (status === 'open') return 'Mesaj yaz…'
  if (status === 'connecting') return 'Bağlanıyor…'
  return 'Bağlantı kesildi'
}

const getEmptyMessage = (status: ChatStatus): string => {
  if (status === 'open') return 'Henüz mesaj yok.'
  if (status === 'connecting') return 'Sohbete bağlanılıyor…'
  return 'Sohbet bağlantısı kesildi.'
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  username,
  messages,
  status,
  error,
  onSend
}): React.ReactNode => {
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages])

  return (
    <Column className='h-full min-h-0 flex-1'>
      <div ref={listRef} className='chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4'>
        {messages.length === 0 ? (
          <div className='flex h-full items-center justify-center px-4 text-center'>
            <Text className='text-sm text-content-tertiary'>{getEmptyMessage(status)}</Text>
          </div>
        ) : (
          <Column className='gap-4'>
            {messages.map((message) => (
              <ChatMessageItem
                key={message.id}
                message={message}
                self={message.username === username}
              />
            ))}
          </Column>
        )}
      </div>

      {error && <Text className='px-4 pb-2 text-xs text-content-danger'>{error}</Text>}

      <ChatComposer
        disabled={status !== 'open'}
        placeholder={getPlaceholder(status)}
        onSend={onSend}
      />
    </Column>
  )
}
