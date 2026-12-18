import type React from 'react'
import type { RefObject } from 'react'

import type { StreamStatus } from '../hooks/use-live-stream'

import { PlayerControls } from './player-controls'
import { PlayerStatus } from './player-status'

interface StreamPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>
  status: StreamStatus
  error: string
  chatOpen: boolean
  isFullscreen: boolean
  onToggleChat: () => void
  onToggleFullscreen: () => void
  onReconnect: () => void
}

export const StreamPlayer: React.FC<StreamPlayerProps> = ({
  videoRef,
  status,
  error,
  chatOpen,
  isFullscreen,
  onToggleChat,
  onToggleFullscreen,
  onReconnect
}): React.ReactNode => {
  return (
    <section className='order-1 min-h-0 w-full flex-1 shrink-0 overflow-hidden bg-black wide:h-full wide:w-auto wide:min-w-0'>
      <div className='relative size-full'>
        <video
          ref={videoRef}
          className='size-full object-contain'
          autoPlay
          playsInline
          controls={status === 'live'}
          muted
        />

        <PlayerControls
          isFullscreen={isFullscreen}
          chatOpen={chatOpen}
          onToggleFullscreen={onToggleFullscreen}
          onToggleChat={onToggleChat}
        />

        {status !== 'live' && (
          <PlayerStatus status={status} error={error} onRetry={onReconnect} />
        )}
      </div>
    </section>
  )
}
