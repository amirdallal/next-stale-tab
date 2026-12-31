'use client'

import { RELEASE } from '../lib/release'

// The release compiled into the browser code this tab is running.
export function ClientMark() {
  return <span id="client-release" data-release={RELEASE} />
}
