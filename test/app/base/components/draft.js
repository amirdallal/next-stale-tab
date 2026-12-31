'use client'

import { useState } from 'react'

export function Draft({ id, label, name }) {
  const [text, setText] = useState('')
  return (
    <label>
      {label}
      <textarea id={id} name={name} value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  )
}
