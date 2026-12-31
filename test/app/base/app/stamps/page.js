import { stampCard } from '../../lib/actions/stamp-card'

export const dynamic = 'force-dynamic'

// A Server Component hands the action to its form, so the action's id is in no script file.
export default function StampsPage() {
  return (
    <form action={stampCard}>
      <h1>Stamps</h1>
      <input type="hidden" name="card" value="12" />
      <button id="stamp-card">Stamp card</button>
      <p id="stamped">{globalThis.lanternStamp ?? 'Nothing stamped'}</p>
    </form>
  )
}
