import { useState } from 'react'
import { ChevronDown, Film, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  deleteHistoryEntry,
  fetchHistoryEntry,
  regenerateCaptions,
  regenerateHooks,
  videoStreamUrl,
} from '../api/client.js'
import ResultsPanel from './ResultsPanel.jsx'
import VideoPreview from './VideoPreview.jsx'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function HistoryCard({ entry, onDeleted }) {
  const [expanded, setExpanded] = useState(false)
  const [detail, setDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [regeneratingHooks, setRegeneratingHooks] = useState(false)
  const [regeneratingCaptions, setRegeneratingCaptions] = useState(false)

  const toggleExpanded = async () => {
    const next = !expanded
    setExpanded(next)
    if (next && !detail) {
      setLoadingDetail(true)
      try {
        const data = await fetchHistoryEntry(entry.id)
        setDetail(data)
      } catch (err) {
        toast.error(err.message || 'Could not load this entry')
        setExpanded(false)
      } finally {
        setLoadingDetail(false)
      }
    }
  }

  const handleDelete = async (e) => {
    e.stopPropagation()
    setDeleting(true)
    try {
      await deleteHistoryEntry(entry.id)
      toast.success('Removed from history')
      onDeleted(entry.id)
    } catch (err) {
      toast.error(err.message || 'Could not delete this entry')
      setDeleting(false)
    }
  }

  const handleRegenerateHooks = async () => {
    setRegeneratingHooks(true)
    try {
      const hooks = await regenerateHooks(entry.id)
      setDetail((prev) => ({ ...prev, hooks }))
      toast.success('New hooks generated')
    } catch (err) {
      toast.error(err.message || 'Could not regenerate hooks')
    } finally {
      setRegeneratingHooks(false)
    }
  }

  const handleRegenerateCaptions = async () => {
    setRegeneratingCaptions(true)
    try {
      const captions = await regenerateCaptions(entry.id)
      setDetail((prev) => ({ ...prev, captions }))
      toast.success('New captions generated')
    } catch (err) {
      toast.error(err.message || 'Could not regenerate captions')
    } finally {
      setRegeneratingCaptions(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-xl2 border border-border bg-panel">
      <button
        type="button"
        onClick={toggleExpanded}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-panel-raised sm:gap-4 sm:px-5"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber">
          <Film size={16} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{entry.original_filename}</p>
          <p className="mt-0.5 font-mono text-xs text-muted">{formatDate(entry.created_at)}</p>
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {entry.category && (
            <span className="rounded-full bg-amber/10 px-2.5 py-1 text-xs font-medium text-amber">
              {entry.category}
            </span>
          )}
          {entry.language && (
            <span className="rounded-full bg-teal/10 px-2.5 py-1 text-xs font-medium text-teal">
              {entry.language}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          aria-label="Delete this entry"
          className="ml-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-rose/10 hover:text-rose disabled:opacity-50"
        >
          {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
        </button>

        <ChevronDown
          size={16}
          className={`shrink-0 text-ink-soft transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="border-t border-border px-4 py-5 sm:px-5">
          {loadingDetail && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted">
              <Loader2 size={16} className="animate-spin" />
              Loading details…
            </div>
          )}

          {!loadingDetail && detail && (
            <div className="space-y-5">
              {!videoError && (
                <VideoPreview
                  src={videoStreamUrl(entry.id)}
                  onError={() => setVideoError(true)}
                />
              )}
              <ResultsPanel
                result={detail}
                filename={entry.original_filename}
                onRegenerateHooks={handleRegenerateHooks}
                onRegenerateCaptions={handleRegenerateCaptions}
                regeneratingHooks={regeneratingHooks}
                regeneratingCaptions={regeneratingCaptions}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
