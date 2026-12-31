'use client'

import { useState } from 'react'
import { saveNote } from '../../lib/desk-api'

// A field the app fills, held by React. Opened from the search box, it takes the box's place, and nothing on the page says
// whether its text came from the app or from the person.
function Title({ id }) {
  const [text, setText] = useState('Lantern oil')
  return <label>Title <input id={id} value={text} onChange={(event) => setText(event.target.value)} /></label>
}

export default function RecordPage() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('Nothing yet')
  return (
    <>
      <Title id="title" />
      {open ? <Title id="opened-title" /> : <label>Find <input id="find" /></label>}
      <button id="open-record" onClick={() => setOpen(true)}>Open</button>
      <button id="save-click" onClick={async () => setStatus(await saveNote(null, new FormData()))}>Quick save</button>
      <p id="status">{status}</p>
      <a id="to-shelves" href="/shelves">Shelves</a>
    </>
  )
}
