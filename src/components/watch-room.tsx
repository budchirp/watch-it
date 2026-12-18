import type React from 'react'
import { useCallback, useRef, useState } from 'react'

import { cn } from '@trash-kit/ui'

import { useChat } from '../hooks/use-chat'
import { useLiveStream } from '../hooks/use-live-stream'
import type { Session } from '../lib/session'

import { ChatPanel } from './chat-panel'
import { StreamPlayer } from './stream-player'

interface WatchRoomProps {
  session: Session
  onSignOut: () => void
}

export const WatchRoom: React.FC<WatchRoomProps> = ({ session, onSignOut }): React.ReactNode => {
  const [chatOpen, setChatOpen] = useState(true)
  const unauthorizedHandledRef = useRef(false)

  const handleUnauthorized = useCallback((): void => {
    if (unauthorizedHandledRef.current) return
    unauthorizedHandledRef.current = true
    onSignOut()
  }, [onSignOut])

  const stream = useLiveStream({
    token: session.token,
    onUnauthorized: handleUnauthorized
  })
  const chat = useChat({
    token: session.token,
    onUnauthorized: handleUnauthorized
  })

  return (
    <main className='flex h-dvh w-full flex-col overflow-hidden bg-surface-primary lg:flex-row'>
      <StreamPlayer
        videoRef={stream.videoRef}
        status={stream.status}
        error={stream.error}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((open) => !open)}
        onReconnect={stream.reconnect}
      />

      <aside
        className={cn(
          'order-2 min-h-0 flex-1 flex-col border-t border-outline bg-surface-primary lg:h-full lg:w-[380px] lg:flex-none lg:border-t-0 lg:border-l xl:w-[420px]',
          chatOpen ? 'flex' : 'hidden'
        )}
      >
        <ChatPanel
          username={session.username}
          messages={chat.messages}
          status={chat.status}
          error={chat.error}
          onSend={chat.sendMessage}
        />
      </aside>
    </main>
  )
}
