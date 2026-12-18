import type React from 'react'

import { RefreshCw } from 'lucide-react'

import { Button, Column, Spinner, Text } from '@trash-kit/ui'

import type { StreamStatus } from '../hooks/use-live-stream'

interface PlayerStatusProps {
  status: Exclude<StreamStatus, 'live'>
  error: string
  onRetry: () => void
}

export const PlayerStatus: React.FC<PlayerStatusProps> = ({
  status,
  error,
  onRetry
}): React.ReactNode => {
  const isConnecting = status === 'connecting'
  const title = isConnecting
    ? 'Yayına bağlanılıyor…'
    : status === 'offline'
      ? 'Yayın çevrimdışı'
      : 'Yayına bağlanılamadı'
  const description = isConnecting ? '' : error

  return (
    <div className='absolute inset-0 flex items-center justify-center bg-black/75 p-6'>
      <Column className='max-w-sm items-center gap-4 text-center'>
        {isConnecting ? (
          <Spinner size='lg' className='text-white' label='Yayına bağlanılıyor' />
        ) : null}

        <Column className='items-center'>
          <Text className='font-semibold'>{title}</Text>
          {description && <Text className='text-sm text-content-tertiary'>{description}</Text>}
        </Column>

        {!isConnecting && (
          <Button color='secondary' onClick={onRetry}>
            <RefreshCw className='size-4' />
            Tekrar dene
          </Button>
        )}
      </Column>
    </div>
  )
}
