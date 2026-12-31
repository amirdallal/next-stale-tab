'use server'

import { revalidatePath } from 'next/cache'

// One more parameter: the only change in this release, and it gives the action a new id.
export async function stampCard(form, shelf = 'B') {
  globalThis.lanternStamp = `Stamped ${form.get('card')} for shelf ${shelf}`
  revalidatePath('/stamps')
}
