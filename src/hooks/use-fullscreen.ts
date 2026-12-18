import { useCallback, useEffect, useRef, useState } from 'react'

export const useFullscreen = <T extends HTMLElement>() => {
  const ref = useRef<T | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const handleChange = (): void => setIsFullscreen(document.fullscreenElement === ref.current)
    document.addEventListener('fullscreenchange', handleChange)
    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  const toggleFullscreen = useCallback((): void => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {})
      return
    }

    const element = ref.current
    if (element) void element.requestFullscreen().catch(() => {})
  }, [])

  return { ref, isFullscreen, toggleFullscreen }
}
