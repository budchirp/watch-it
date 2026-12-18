const apiUrl = import.meta.env.API_URL.replace(/\/+$/, '')

export const config = {
  apiUrl,
  streamUrl: import.meta.env.STREAM_URL,
  wsUrl: `${apiUrl.replace(/^http/i, 'ws')}/ws`
}
