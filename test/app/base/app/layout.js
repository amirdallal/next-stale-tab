import { ClientMark } from '../components/client-mark'
import { Draft } from '../components/draft'
import { Slot } from '../components/slot'
import { RELEASE } from '../lib/release'

export const metadata = { title: 'Lantern Library' }

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          Lantern Library <span id="server-release" data-release={RELEASE} />
          <ClientMark />
        </header>
        <Draft id="layout-draft" label="Shift scratchpad" />
        <Slot />
        <main>{children}</main>
      </body>
    </html>
  )
}
