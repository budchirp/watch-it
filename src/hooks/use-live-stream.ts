import { useCallback, useEffect, useRef, useState } from 'react'

import { config } from '../lib/config'

export type StreamStatus = 'connecting' | 'live' | 'offline' | 'error'

interface UseLiveStreamOptions {
  token: string
  onUnauthorized: () => void
}

interface StreamKeyResponse {
  token?: string
  error?: string
}

const ICE_GATHERING_TIMEOUT_MS = 1500

const waitForIceGathering = (peer: RTCPeerConnection): Promise<void> =>
  new Promise((resolve) => {
    if (peer.iceGatheringState === 'complete') {
      resolve()
      return
    }

    let settled = false
    let timer: number | undefined

    const finish = (): void => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      peer.removeEventListener('icegatheringstatechange', handleStateChange)
      resolve()
    }
    const handleStateChange = (): void => {
      if (peer.iceGatheringState === 'complete') finish()
    }

    timer = window.setTimeout(finish, ICE_GATHERING_TIMEOUT_MS)
    peer.addEventListener('icegatheringstatechange', handleStateChange)
  })

export const useLiveStream = ({ token, onUnauthorized }: UseLiveStreamOptions) => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const onUnauthorizedRef = useRef(onUnauthorized)

  const [status, setStatus] = useState<StreamStatus>('connecting')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized
  }, [onUnauthorized])

  useEffect(() => {
    let cancelled = false
    let peer: RTCPeerConnection | null = null
    let sessionUrl: string | null = null
    let streamToken: string | null = null

    const controller = new AbortController()
    const remoteStream = new MediaStream()

    const closePeer = (): void => {
      if (!peer) return
      peer.ontrack = null
      peer.onconnectionstatechange = null
      peer.close()
      peer = null
    }

    const connect = async (): Promise<void> => {
      setStatus('connecting')
      setError('')

      try {
        const keyResponse = await fetch(`${config.apiUrl}/stream-key`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        })

        if (keyResponse.status === 401) {
          if (!cancelled) onUnauthorizedRef.current()
          return
        }

        const keyData = (await keyResponse.json().catch(() => null)) as StreamKeyResponse | null
        if (!keyResponse.ok) {
          throw new Error(keyData?.error || 'Yayın anahtarı alınamadı.')
        }
        if (!keyData?.token) {
          throw new Error('Yayın anahtarı yanıtı geçersiz.')
        }

        streamToken = keyData.token
        if (cancelled) return

        peer = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        })
        peer.addTransceiver('video', { direction: 'recvonly' })
        peer.addTransceiver('audio', { direction: 'recvonly' })

        peer.ontrack = (event) => {
          if (cancelled) return
          if (!remoteStream.getTracks().includes(event.track)) {
            remoteStream.addTrack(event.track)
          }

          const video = videoRef.current
          if (video && video.srcObject !== remoteStream) {
            video.srcObject = remoteStream
            video.muted = true
            void video.play().catch(() => {})
          }
        }

        peer.onconnectionstatechange = () => {
          if (cancelled || !peer) return

          switch (peer.connectionState) {
            case 'connected':
              setStatus('live')
              setError('')
              break
            case 'connecting':
            case 'new':
              setStatus('connecting')
              break
            case 'disconnected':
              setStatus('offline')
              setError('Yayın bağlantısı kesildi.')
              break
            case 'failed':
              setStatus('offline')
              setError('Yayın bağlantısı başarısız oldu.')
              break
            case 'closed':
              break
          }
        }

        const offer = await peer.createOffer()
        await peer.setLocalDescription(offer)
        await waitForIceGathering(peer)

        if (cancelled || !peer.localDescription) return

        const whepResponse = await fetch(config.streamUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/sdp',
            Authorization: `Bearer ${streamToken}`
          },
          body: peer.localDescription.sdp,
          signal: controller.signal
        })

        if (whepResponse.status === 404) {
          closePeer()
          setStatus('offline')
          setError('Yayın şu anda çevrimdışı.')
          return
        }

        if (whepResponse.status === 401 || whepResponse.status === 403) {
          closePeer()
          setStatus('error')
          setError('Yayın kimlik bilgileri reddedildi.')
          return
        }

        if (!whepResponse.ok) {
          throw new Error(`Yayın bağlantısı kurulamadı (${whepResponse.status}).`)
        }

        const location = whepResponse.headers.get('location')
        if (location) {
          sessionUrl = new URL(location, config.streamUrl).toString()
        }

        const answerSdp = await whepResponse.text()
        if (cancelled || !peer) {
          if (sessionUrl && streamToken) {
            void fetch(sessionUrl, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${streamToken}` }
            }).catch(() => {})
          }
          return
        }

        await peer.setRemoteDescription({ type: 'answer', sdp: answerSdp })
      } catch (caught) {
        if (cancelled || controller.signal.aborted) return
        if (caught instanceof DOMException && caught.name === 'AbortError') return

        setStatus('error')
        setError(caught instanceof Error ? caught.message : 'Yayına bağlanılamadı.')
      }
    }

    void connect()

    return () => {
      cancelled = true
      controller.abort()
      closePeer()

      if (videoRef.current) {
        videoRef.current.srcObject = null
      }

      if (sessionUrl && streamToken) {
        void fetch(sessionUrl, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${streamToken}` }
        }).catch(() => {})
      }
    }
  }, [token, attempt])

  const reconnect = useCallback((): void => {
    setAttempt((value) => value + 1)
  }, [])

  return { videoRef, status, error, reconnect }
}
