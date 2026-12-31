'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useState } from 'react'
import { renewLoan, saveNote } from '../lib/desk-api'
import { Draft } from './draft'

const SlipPrinter = dynamic(() => import('./slip-printer'))

export function Desk() {
  const router = useRouter()
  const [status, setStatus] = useState('Nothing yet')
  const [printing, setPrinting] = useState(false)
  const [saved, submit] = useActionState(saveNote, 'Not saved')

  return (
    <section>
      <form id="note-form" action={submit}>
        <Draft id="page-draft" name="note" label="Note for the next shift" />
        <button id="submit-note">Save note</button>
        <output id="saved">{saved}</output>
      </form>
      <button id="save-click" onClick={async () => setStatus(await saveNote(null, new FormData()))}>
        Quick save
      </button>
      <button id="renew-click" onClick={async () => setStatus(await renewLoan())}>
        Renew loan
      </button>
      <button id="open-printer" onClick={() => setPrinting(true)}>
        Open slip printer
      </button>
      <button
        id="look-up-fine"
        onClick={async () => setStatus((await import('./fine-table')).fineFor(3))}
      >
        Look up fine
      </button>
      <button id="refresh" onClick={() => router.refresh()}>
        Refresh
      </button>
      <p id="status">{status}</p>
      {printing ? <SlipPrinter /> : null}
      <nav>
        <Link id="to-shelves" href="/shelves">Shelves</Link>
        <Link id="to-members" href="/members" prefetch={false}>Members</Link>
      </nav>
    </section>
  )
}
