import type React from 'react'

import { Maximize2, MessageSquare, MessageSquareOff, Minimize2 } from 'lucide-react'

import { Button } from '@trash-kit/ui'

interface PlayerControlsProps {
  isFullscreen: boolean
  chatOpen: boolean
  onToggleFullscreen: () => void
  onToggleChat: () => void
}

const controlClassName =
  'border-white/15 bg-black/60 text-white backdrop-blur-md hover:border-white/25 hover:bg-black/80'

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  isFullscreen,
  chatOpen,
  onToggleFullscreen,
  onToggleChat
}): React.ReactNode => (
  <div className='absolute top-4 left-4 z-20 flex items-center gap-2'>
    <Button
      type='button'
      color='secondary'
      shape='circle'
      onClick={onToggleFullscreen}
      aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
      title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
      className={controlClassName}
    >
      {isFullscreen ? <Minimize2 className='size-4' /> : <Maximize2 className='size-4' />}
    </Button>

    <Button
      type='button'
      color='secondary'
      shape='circle'
      onClick={onToggleChat}
      aria-label={chatOpen ? 'Sohbeti gizle' : 'Sohbeti göster'}
      title={chatOpen ? 'Sohbeti gizle' : 'Sohbeti göster'}
      className={controlClassName}
    >
      {chatOpen ? <MessageSquare className='size-4' /> : <MessageSquareOff className='size-4' />}
    </Button>
  </div>
)
