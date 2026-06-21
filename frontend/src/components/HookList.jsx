import { Flame, Loader2, RefreshCcw } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

export default function HookList({ hooks, onRegenerate, isRegenerating, canRegenerate }) {
  return (
    <section className="rounded-xl2 border border-border bg-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <Flame size={15} className="text-amber" />
          Viral hooks
          <span className="font-mono text-xs font-normal text-muted">({hooks.length})</span>
        </h3>
        {canRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-amber/50 hover:text-amber disabled:cursor-not-allowed disabled:opacity-60"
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

      <ol className="space-y-2">
        {hooks.map((hook, i) => (
          <li
            key={`${i}-${hook.slice(0, 12)}`}
            className="group flex items-start gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-panel-raised"
          >
            <span className="mt-0.5 shrink-0 select-none font-mono text-xs text-amber/80">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="flex-1 text-sm leading-snug text-ink">{hook}</p>
            <span className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
              <CopyButton text={hook} label="" toastLabel="Hook copied" className="!px-2" />
            </span>
          </li>
        ))}
        {hooks.length === 0 && (
          <p className="px-2 py-3 text-sm text-muted">No hooks generated yet.</p>
        )}
      </ol>
    </section>
  )
}
