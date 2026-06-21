import { Hash } from 'lucide-react'
import CopyButton from './CopyButton.jsx'
import { useCopy } from '../hooks/useCopy.js'

export default function HashtagCloud({ hashtags }) {
  const { copy } = useCopy()
  const allText = hashtags.join(' ')

  return (
    <section className="rounded-xl2 border border-border bg-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <Hash size={15} className="text-rose" />
          Hashtags
          <span className="font-mono text-xs font-normal text-muted">({hashtags.length})</span>
        </h3>
        {hashtags.length > 0 && (
          <button
            type="button"
            onClick={() => copy(allText, 'all-hashtags', 'All hashtags copied')}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-rose/50 hover:text-rose"
          >
            Copy all
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {hashtags.map((tag) => (
          <span
            key={tag}
            className="group inline-flex items-center gap-1 rounded-full border border-border bg-panel-raised px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-rose/40 hover:text-ink"
          >
            {tag.startsWith('#') ? tag : `#${tag}`}
            <CopyButton text={tag} label="" toastLabel="Hashtag copied" className="!border-0 !bg-transparent !p-0.5" />
          </span>
        ))}
        {hashtags.length === 0 && <p className="text-sm text-muted">No hashtags generated yet.</p>}
      </div>
    </section>
  )
}
