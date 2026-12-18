import type React from 'react'
import type { RefObject } from 'react'

import type { StreamStatus } from '../hooks/use-live-stream'
import { useFullscreen } from '../hooks/use-fullscreen'

import { PlayerControls } from './player-controls'
import { PlayerStatus } from './player-status'

interface StreamPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>
  status: StreamStatus
  error: string
  chatOpen: boolean
  onToggleChat: () => void
  onReconnect: () => void
}

export const StreamPlayer: React.FC<StreamPlayerProps> = ({
  videoRef,
  status,
  error,
  chatOpen,
  onToggleChat,
  onReconnect
}): React.ReactNode => {
  const { ref, isFullscreen, toggleFullscreen } = useFullscreen<HTMLElement>()

  return (
    <section
      ref={ref}
      className='order-1 min-h-0 w-full flex-1 shrink-0 overflow-hidden bg-black lg:h-full lg:min-w-0'
    >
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
          onToggleFullscreen={toggleFullscreen}
          onToggleChat={onToggleChat}
        />

        {status !== 'live' && (
          <PlayerStatus status={status} error={error} onRetry={onReconnect} />
        )}
      </div>
    </section>
  )
}
