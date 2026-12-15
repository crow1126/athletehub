'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body style={{ fontFamily: 'sans-serif', padding: 32, background: '#F8FAFC', color: '#0F172A' }}>
        <div style={{ maxWidth: 480, margin: '48px auto', background: '#FFFFFF', padding: 28, borderRadius: 16, border: '1px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800 }}>Something went wrong</h2>
          <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#475569', lineHeight: 1.5 }}>
            An unexpected error occurred and has been reported automatically to our monitoring system.
          </p>
          <button
            type="button"
            onClick={() => reset?.()}
            style={{ background: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
