import type React from 'react'
import { useCallback, useState } from 'react'

import { LoginScreen } from './components/login-screen'
import { WatchRoom } from './components/watch-room'
import { clearSession, loadSession, saveSession, type Session } from './lib/session'

export const App: React.FC = (): React.ReactNode => {
  const [session, setSession] = useState<Session | null>(() => loadSession())

  const handleSignedIn = useCallback((nextSession: Session): void => {
    saveSession(nextSession)
    setSession(nextSession)
  }, [])

  const handleSignOut = useCallback((): void => {
    clearSession()
    setSession(null)
  }, [])

  if (!session) {
    return <LoginScreen onSignedIn={handleSignedIn} />
  }

  return <WatchRoom key={session.token} session={session} onSignOut={handleSignOut} />
}
