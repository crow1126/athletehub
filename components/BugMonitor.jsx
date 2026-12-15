'use client'
import { useEffect } from 'react'
import * as Sentry from '@sentry/nextjs'

const SEEN = new Set()

function reportBug(message, stack = '', context = {}, rawError = null) {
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
    Sentry.captureException(rawError instanceof Error ? rawError : new Error(msg), {
      extra: { url: window.location.pathname + window.location.search, ...context },
    })
  } catch {}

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
        { type: 'window.error' },
        event?.error
      )
    }

    const onRejection = (event) => {
      const reason = event?.reason
      const msg = reason?.message || (typeof reason === 'string' ? reason : 'Unhandled Promise Rejection')
      reportBug(msg, reason?.stack || '', { type: 'unhandledrejection' }, reason)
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
