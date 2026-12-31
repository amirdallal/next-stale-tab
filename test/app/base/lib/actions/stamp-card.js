'use server'

import { revalidatePath } from 'next/cache'

export async function stampCard(form) {
  globalThis.lanternStamp = `Stamped ${form.get('card')}`
  revalidatePath('/stamps')
}
