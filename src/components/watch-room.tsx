import type React from 'react'
import { useCallback, useRef } from 'react'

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
      <aside className='order-2 flex min-h-0 flex-1 flex-col border-t border-outline bg-surface-primary lg:order-1 lg:h-full lg:w-[380px] lg:flex-none lg:border-t-0 lg:border-r xl:w-[420px]'>
        <ChatPanel
          username={session.username}
          messages={chat.messages}
          status={chat.status}
          error={chat.error}
          onSend={chat.sendMessage}
        />
      </aside>

      <StreamPlayer
        videoRef={stream.videoRef}
        status={stream.status}
        error={stream.error}
        onReconnect={stream.reconnect}
      />
    </main>
  )
}
