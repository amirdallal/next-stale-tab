'use client'

import Link from 'next/link'
import { keepForm } from 'next-stale-tab/react'
import { useActionState } from 'react'
import { Draft } from '../../components/draft'
import { saveNote } from '../../lib/desk-api'

const save = keepForm(saveNote)

// A field React controls, and useActionState.
export default function WrappedPage() {
  const [saved, submit] = useActionState(save, 'Not saved')
  return (
    <form action={submit}>
      <Draft id="page-draft" name="note" label="Note for the next shift" />
      <button id="submit-note">Save note</button>
      <output id="saved">{saved}</output>
      <Link id="to-shelves" href="/shelves">Shelves</Link>
    </form>
  )
}
