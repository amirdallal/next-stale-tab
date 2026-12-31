'use server'

export async function saveNote(previous, form) {
  return `Saved ${String(form.get('note')).length} characters`
}
