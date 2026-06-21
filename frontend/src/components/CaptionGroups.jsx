import { Loader2, MessageSquareText, RefreshCcw } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

const GROUPS = [
  { key: 'engaging', label: 'Engaging', hint: '10 ready-to-post captions' },
  { key: 'short', label: 'Short & punchy', hint: 'Under 60 characters' },
  { key: 'long', label: 'Long-form', hint: 'Storytelling, with a CTA' },
]

export default function CaptionGroups({ captions, onRegenerate, isRegenerating, canRegenerate }) {
  return (
    <section className="rounded-xl2 border border-border bg-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <MessageSquareText size={15} className="text-teal" />
          Captions
        </h3>
        {canRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-teal/50 hover:text-teal disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRegenerating ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <RefreshCcw size={12} />
            )}
            {isRegenerating ? 'Regenerating…' : 'Regenerate'}
          </button>
        )}
      </div>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const items = captions?.[group.key] || []
          return (
            <div key={group.key}>
              <div className="mb-2 flex items-baseline gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-soft">
                  {group.label}
                </h4>
                <span className="font-mono text-[0.65rem] text-muted">{group.hint}</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {items.map((caption, i) => (
                  <div
                    key={`${group.key}-${i}`}
                    className="flex items-start justify-between gap-2 rounded-lg border border-border bg-panel-raised px-3 py-2.5"
                  >
                    <p className="text-sm leading-snug text-ink">{caption}</p>
                    <CopyButton
                      text={caption}
                      label=""
                      toastLabel="Caption copied"
                      className="!px-2 shrink-0"
                    />
                  </div>
                ))}
                {items.length === 0 && (
                  <p className="text-sm text-muted">No captions in this group.</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
