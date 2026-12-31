'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { jam } from '../../lib/actions/jam'

function Broken() {
  throw new Error('The lamp went out')
}

const later = (run) => () => void setTimeout(run)

export default function FaultsPage() {
  const router = useRouter()
  const [broken, setBroken] = useState(false)
  const fine = async () => (await import('../../components/fine-table')).fineFor(1)
  const missing = '/not-in-any-release.js'
  const faults = {
    O1: () => setBroken(true),
    O2: () => void fetch('http://127.0.0.1:4359/nothing-listens-here'),
    O3: () => void jam(),
    O4a: () => void fine(),
    O4b: () => void jam(),
    O5a: later(() => {
      throw new TypeError('e[o] is not a function')
    }),
    O5b: later(() => {
      throw new TypeError("Cannot read properties of undefined (reading 'call')")
    }),
    O6: () => {
      const script = document.createElement('script')
      script.src = 'http://127.0.0.1:4359/widget.js'
      document.head.append(script)
    },
    O7: () => {
      router.push('/members')
      router.push('/shelves')
    },
    O8a: () => void import(/* webpackIgnore: true */ /* turbopackIgnore: true */ missing),
    O8b: () => void fine(),
    O9: () => void fine(),
    O10: later(() => {
      throw new Error('Label export: the module factory is not available on Sundays')
    }),
    O11: later(() => {
      throw new Error('Module 7 was instantiated because it was required from module 9, but the module factory is not available.')
    }),
    O12: later(() => {
      throw Object.assign(new Error('Invalid menu command'), { name: 'UnrecognizedActionError' })
    }),
  }
  return (
    <>
      <h1>Back room</h1>
      {Object.entries(faults).map(([id, run]) => (
        <button key={id} id={id} onClick={run}>{id}</button>
      ))}
      {broken ? <Broken /> : null}
    </>
  )
}
