'use client'

import { useState } from 'react'
import { openingHours } from '../lib/hours'

export function NewArrivals() {
  const [open, setOpen] = useState(false)
  return (
    <button id="arrivals" onClick={() => setOpen(true)}>
      {open ? openingHours().join(', ') : 'Opening hours'}
    </button>
  )
}
