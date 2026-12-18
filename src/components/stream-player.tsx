import type React from 'react'
import type { RefObject } from 'react'

import type { StreamStatus } from '../hooks/use-live-stream'

import { PlayerStatus } from './player-status'

interface StreamPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>
  status: StreamStatus
  error: string
  onReconnect: () => void
}

export const StreamPlayer: React.FC<StreamPlayerProps> = ({
  videoRef,
  status,
  error,
  onReconnect
}): React.ReactNode => (
  <section className='order-1 h-[52dvh] w-full shrink-0 overflow-hidden bg-black lg:order-2 lg:h-full lg:min-w-0 lg:flex-1'>
    <div className='relative size-full'>
      <video
        ref={videoRef}
        className='size-full object-contain'
        autoPlay
        playsInline
        controls={status === 'live'}
        muted
      />

      {status !== 'live' && (
        <PlayerStatus status={status} error={error} onRetry={onReconnect} />
      )}
    </div>
  </section>
)
