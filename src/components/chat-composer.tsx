import type React from 'react'
import { useState } from 'react'

import { Send } from 'lucide-react'

import { Button, Input } from '@trash-kit/ui'

interface ChatComposerProps {
  disabled: boolean
  placeholder: string
  onSend: (content: string) => boolean
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  disabled,
  placeholder,
  onSend
}): React.ReactNode => {
  const [message, setMessage] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        
        if (onSend(message)) setMessage('')
      }}
      className='flex w-full shrink-0 items-center gap-2 border-t border-outline bg-surface-primary p-3'
    >
      <Input
        color='secondary'
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={1000}
        autoComplete='off'
        className="h-10"
      />

      <Button
        type='submit'
        disabled={!(!disabled && message.trim().length > 0)}
        shape="circle"
      >
        <Send className="size-4" />
      </Button>
    </form>
  )
}
