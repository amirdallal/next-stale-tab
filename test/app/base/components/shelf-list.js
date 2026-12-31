'use client'

import { useState } from 'react'

export function ShelfList() {
  const [open, setOpen] = useState(false)
  return <button id="shelf" onClick={() => setOpen(true)}>{open ? 'Shelf A open' : 'Shelf A'}</button>
}
