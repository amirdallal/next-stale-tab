'use client'
import { useActionState } from 'react'
import { keepForm } from 'next-stale-tab/react'
import { saveNote } from './actions'

const save = keepForm(saveNote)

export function NoteForm() {
  const [saved, submit] = useActionState(save, 'Not saved')
  return (
    <form action={submit}>
      <textarea name="note" />
      <button>Save note</button>
      <output>{saved}</output>
    </form>
  )
}
