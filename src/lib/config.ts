const trimTrailingSlashes = (value: string): string => value.replace(/\/+$/, '')

export const API_URL = trimTrailingSlashes(import.meta.env.API_URL)

export const STREAM_URL = import.meta.env.STREAM_URL

const toWebSocketUrl = (apiUrl: string): string => {
  const absolute =
    apiUrl.startsWith('/') && typeof window !== 'undefined'
      ? new URL(apiUrl, window.location.origin).toString()
      : apiUrl

  return `${absolute.replace(/^http/i, 'ws')}/ws`
}

export const WS_URL = toWebSocketUrl(API_URL)
