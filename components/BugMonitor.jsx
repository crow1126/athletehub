'use client'
import { useEffect } from 'react'

const SEEN = new Set()

function reportBug(message, stack = '', context = {}) {
  if (typeof window === 'undefined' || !message) return
  const msg = String(message).slice(0, 500)
  // Ignore noisy third-party / browser extension / ResizeObserver benign warnings
  if (
    msg.includes('ResizeObserver loop') ||
    msg.includes('Script error.') ||
    msg.includes('ChunkLoadError')
  ) {
    return
  }

  const key = `${msg}|${window.location.pathname}`
  if (SEEN.has(key)) return
  SEEN.add(key)

  try {
    fetch('/api/admin/client-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: 'error',
        message: msg,
        stack: stack ? String(stack).slice(0, 4000) : null,
        url: window.location.pathname + window.location.search,
        context: { ...context, source: 'BugMonitor' },
      }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}

export default function BugMonitor() {
  useEffect(() => {
    const onError = (event) => {
      reportBug(
        event?.message || 'Unhandled window error',
        event?.error?.stack || `${event?.filename || ''}:${event?.lineno || 0}`,
        { type: 'window.error' }
      )
    }

    const onRejection = (event) => {
      const reason = event?.reason
      const msg = reason?.message || (typeof reason === 'string' ? reason : 'Unhandled Promise Rejection')
      reportBug(msg, reason?.stack || '', { type: 'unhandledrejection' })
    }

    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  return null
}
