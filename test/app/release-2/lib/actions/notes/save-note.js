'use server'

import { RELEASE } from '../../release'

export async function saveNote(_previous, form) {
  const length = String(form?.get('note') ?? '').length
  return `Saved ${length} characters, release ${RELEASE}`
}
