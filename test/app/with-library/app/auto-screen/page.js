'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const SlipPrinter = dynamic(() => import('../../components/slip-printer'), { ssr: false })

// Once armed it draws its lazy component on every load, and has no error.js: the failure takes the root layout away.
export default function AutoScreenPage() {
  const [armed, setArmed] = useState(false)
  useEffect(() => setArmed(window.sessionStorage.getItem('lantern-armed') === 'yes'), [])
  const arm = () => {
    window.sessionStorage.setItem('lantern-armed', 'yes')
    setArmed(true)
  }
  return armed ? <SlipPrinter /> : <button id="arm" onClick={arm}>Start</button>
}
