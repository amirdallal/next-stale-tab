'use server'

import { revalidatePath } from 'next/cache'

export async function renewLoan() {
  revalidatePath('/desk')
  return 'Renewed'
}
