'use client'

import { useStaleTab } from 'next-stale-tab/react'

export default function PageError({ error }) {
  const status = useStaleTab(error)
  return <p id="error-screen" data-status={status}>Something broke here.</p>
}
