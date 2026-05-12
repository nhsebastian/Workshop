import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState<'loading' | 'ok' | 'down'>('loading')

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? setStatus('ok') : setStatus('down')))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-semibold">playground</h1>
        <p className="text-slate-600">Vite + React + TS + Tailwind, with an Express backend.</p>
        <p className="text-sm">
          API:{' '}
          <span
            className={
              status === 'ok'
                ? 'text-emerald-600'
                : status === 'down'
                ? 'text-red-600'
                : 'text-slate-500'
            }
          >
            {status}
          </span>
        </p>
      </div>
    </main>
  )
}
