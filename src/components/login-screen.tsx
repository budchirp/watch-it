import type React from 'react'
import { useState } from 'react'

import { Alert, Button, Input, Text } from '@trash-kit/ui'

import { API_URL } from '../lib/config'
import type { Session } from '../lib/session'

interface LoginScreenProps {
  onSignedIn: (session: Session) => void
}

interface LoginResponse {
  token?: string
  username?: string
  error?: string
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSignedIn }): React.ReactNode => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    if (loading) return

    if (!username.trim() || !password) {
      setError('Kullanıcı adı ve şifre gerekli.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      })

      const data = (await response.json().catch(() => ({}))) as LoginResponse
      if (!response.ok) {
        setError(data.error || 'Giriş yapılamadı.')
        return
      }

      onSignedIn({ token: data.token!, username: data.username! })
    } catch {
      setError('Sunucuya ulaşılamadı.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='flex h-dvh w-full items-center justify-center overflow-hidden bg-surface-primary px-4'>
      <form onSubmit={(event) => void handleSubmit(event)} className='grid w-full max-w-sm gap-4'>
        {error && <Alert color="danger">{error}</Alert>}

        <Input
          color='secondary'
          name='username'
          placeholder='Kullanıcı adı'
          value={username}
          onChange={(event) => {
            setUsername(event.target.value)
            if (error) setError('')
          }}
          autoComplete='username'
          autoFocus
          required
          disabled={loading}
        />

        <Input
          color='secondary'
          name='password'
          type='password'
          placeholder='Şifre'
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            if (error) setError('')
          }}
          autoComplete='current-password'
          required
          disabled={loading}
        />

        <Button
          type='submit'
          loading={loading}
          disabled={!(username.trim().length > 0 && password.length > 0 && !loading)}
          className='w-full'
        >
          Giriş Yap
        </Button>
      </form>
    </main>
  )
}
