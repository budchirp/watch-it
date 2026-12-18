import type React from 'react'

import { Box, BoxContent, Column, Text, cn } from '@trash-kit/ui'

import type { ChatMessage } from '../hooks/use-chat'

interface ChatMessageItemProps {
  message: ChatMessage
  self: boolean
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  self
}): React.ReactNode => (
  <Column className={cn('gap-1', self ? 'items-end' : 'items-start')}>
    <Text className='px-1 text-xs font-medium text-content-tertiary'>
      {self ? 'Sen' : message.username}
    </Text>

    <Box color={self ? "accent" : "secondary"} className='max-w-[85%] w-min leading-relaxed'>
      <BoxContent className='px-3 py-1.5'>
        <Text className='wrap-break-word'>
          {message.content}
        </Text>
      </BoxContent>
    </Box>
  </Column>
)
