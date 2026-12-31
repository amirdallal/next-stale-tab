'use server'

import { RELEASE } from '../release'

// One more parameter: the only change in this release, and it gives the action a new id.
export async function saveNote(_previous, form, shelf = 'B') {
  const length = String(form?.get('note') ?? '').length
  return `Saved ${length} characters on shelf ${shelf}, release ${RELEASE}`
}
