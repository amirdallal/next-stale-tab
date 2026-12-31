'use client'

import { useEffect, useState } from 'react'

// Loads its lazy file by itself on every load once armed: the worst case for a reload loop.
export default function AutoPage() {
  const [fine, setFine] = useState('Waiting')
  const load = () => void import('../../components/fine-table').then((m) => setFine(m.fineFor(1)))
  useEffect(() => {
    if (window.sessionStorage.getItem('lantern-armed') === 'yes') load()
  }, [])
  const arm = () => {
    window.sessionStorage.setItem('lantern-armed', 'yes')
    load()
  }
  return (
    <>
      <h1>Self-serve</h1>
      <button id="arm" onClick={arm}>Start</button>
      <p id="status">{fine}</p>
      <a id="plain-home" href="/shelves">Leave</a>
    </>
  )
}
