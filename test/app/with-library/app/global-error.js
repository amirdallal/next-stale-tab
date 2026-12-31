'use client'

import { StaleTab, useStaleTab } from 'next-stale-tab/react'

// This screen replaces the root layout, so the message needs a place here too.
export default function GlobalError({ error }) {
  useStaleTab(error)
  return (
    <html lang="en">
      <body>
        <StaleTab />
        <p id="error-screen">Something broke.</p>
      </body>
    </html>
  )
}
