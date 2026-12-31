'use client'

import { useState } from 'react'

export function MemberList() {
  const [open, setOpen] = useState(false)
  return <button id="member" onClick={() => setOpen(true)}>{open ? 'Card A open' : 'Card A'}</button>
}
