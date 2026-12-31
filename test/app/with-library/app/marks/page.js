'use client'

import { useState } from 'react'
import { saveNote } from '../../lib/desk-api'

// What an app can say itself: a drawing no field holds, and a search box nobody minds losing.
export default function MarksPage() {
  const [drawn, setDrawn] = useState(false)
  const [status, setStatus] = useState('Nothing yet')
  return (
    <>
      <button id="draw" data-hold-reload={drawn} onClick={() => setDrawn(true)}>{drawn ? 'One line drawn' : 'Draw'}</button>
      <label data-hold-reload="false">Search <input id="search" /></label>
      <button id="save-click" onClick={async () => setStatus(await saveNote(null, new FormData()))}>Quick save</button>
      <p id="status">{status}</p>
      <a id="to-shelves" href="/shelves">Shelves</a>
    </>
  )
}
