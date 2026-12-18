import { defineConfig, loadEnv } from 'vite'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const DEFAULT_API_URL = 'https://watch-it-server.cankolay.dev'
const DEFAULT_STREAM_URL = 'https://stream.cankolay.dev/live/whep'

const readEnv = (env: Record<string, string>, key: string, fallback: string): string => {
  const value = env[key]?.trim() || env[`VITE_${key}`]?.trim()

  return value || fallback
}

export default defineConfig(({ mode }) => {
  // Prefix '' also picks up unprefixed process.env values (e.g. API_URL, STREAM_URL).
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom']
    },
    define: {
      'import.meta.env.API_URL': JSON.stringify(readEnv(env, 'API_URL', DEFAULT_API_URL)),
      'import.meta.env.STREAM_URL': JSON.stringify(readEnv(env, 'STREAM_URL', DEFAULT_STREAM_URL))
    }
  }
})
