'use client'

import Link from 'next/link'
import { keepForm } from 'next-stale-tab/react'
import { saveNote } from '../../lib/desk-api'

const save = keepForm(async (form) => void (await saveNote(null, form)))

// Both forms are on their way at the same time, and both fail.
export default function TwoFormsPage() {
  const submitBoth = () => {
    for (const id of ['first', 'second']) document.querySelector(`#${id}`).requestSubmit()
  }
  return (
    <>
      <form id="first" action={save}>
        <textarea id="page-draft" name="note" />
      </form>
      <form id="second" action={save}>
        <textarea id="second-draft" name="note" />
      </form>
      <button id="submit-note" onClick={submitBoth}>Save both</button>
      <Link id="to-shelves" href="/shelves">Shelves</Link>
    </>
  )
}
