'use client'

import Link from 'next/link'
import { keepForm } from 'next-stale-tab/react'
import { saveNote } from '../../lib/desk-api'

const save = keepForm(async (form) => void (await saveNote(null, form)))

// A field the browser holds, which React empties by itself after every action that does not throw.
export default function WrappedPlainPage() {
  return (
    <form action={save}>
      <textarea id="page-draft" name="note" />
      <button id="submit-note">Save note</button>
      <Link id="to-shelves" href="/shelves">Shelves</Link>
    </form>
  )
}
