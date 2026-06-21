import { useEffect, useState } from 'react'
import { History as HistoryIcon, Loader2 } from 'lucide-react'
import { fetchHistory } from '../api/client.js'
import HistoryCard from '../components/HistoryCard.jsx'

export default function History() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchHistory()
      .then((data) => {
        if (!cancelled) setEntries(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleDeleted = (id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-10 sm:pt-14">
      <div className="mb-7 flex items-center gap-2.5">
        <HistoryIcon size={20} className="text-ink-soft" />
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">History</h1>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
          <Loader2 size={18} className="animate-spin" />
          Loading history…
        </div>
      )}

      {!loading && error && (
        <p className="rounded-xl2 border border-rose/30 bg-rose/10 px-4 py-3.5 text-sm text-ink">
          {error}
        </p>
      )}

      {!loading && !error && entries.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-border px-6 py-16 text-center">
          <p className="font-display text-base font-semibold text-ink">No videos analyzed yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">
            Once you analyze a video from the Studio, it&rsquo;ll show up here.
          </p>
        </div>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="space-y-3">
          {entries.map((entry) => (
            <HistoryCard key={entry.id} entry={entry} onDeleted={handleDeleted} />
          ))}
        </div>
      )}
    </div>
  )
}
