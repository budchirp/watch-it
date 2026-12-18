import type React from 'react'
import { useCallback, useRef, useState } from 'react'

import { cn } from '@trash-kit/ui'

import { useChat } from '../hooks/use-chat'
import { useFullscreen } from '../hooks/use-fullscreen'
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
  const { ref: roomRef, isFullscreen, toggleFullscreen } = useFullscreen<HTMLElement>()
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
    <main
      ref={roomRef}
      className='flex h-dvh w-full flex-col overflow-hidden bg-surface-primary wide:flex-row'
    >
      <StreamPlayer
        videoRef={stream.videoRef}
        status={stream.status}
        error={stream.error}
        chatOpen={chatOpen}
        isFullscreen={isFullscreen}
        onToggleChat={() => setChatOpen((open) => !open)}
        onToggleFullscreen={toggleFullscreen}
        onReconnect={stream.reconnect}
      />

      <aside
        className={cn(
          'order-2 min-h-0 flex-1 flex-col border-t border-outline bg-surface-primary wide:h-full wide:w-[clamp(260px,32vw,420px)] wide:flex-none wide:border-t-0 wide:border-l',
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
