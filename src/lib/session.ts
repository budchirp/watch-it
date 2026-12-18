export interface Session {
  token: string
  username: string
}

const STORAGE_KEY = 'watch_it_session'

interface StoredSession {
  token?: unknown
  accessToken?: unknown
  username?: unknown
}

export const loadSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as StoredSession
    const token =
      typeof parsed.token === 'string'
        ? parsed.token
        : typeof parsed.accessToken === 'string'
          ? parsed.accessToken
          : ''
    const username = typeof parsed.username === 'string' ? parsed.username.trim() : ''

    if (!token || !username) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    const session: Session = { token, username }
    if (parsed.token !== token) saveSession(session)

    return session
  } catch {
    return null
  }
}

export const saveSession = (session: Session): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Storage may be unavailable (private mode / quota); the in-memory session still works.
  }
}

export const clearSession = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures on sign out.
  }
}
