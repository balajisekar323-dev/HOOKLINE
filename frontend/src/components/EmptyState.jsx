import { Clapperboard } from 'lucide-react'

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-border px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-panel-raised text-muted">
        <Clapperboard size={20} />
      </div>
      <p className="mt-4 font-display text-base font-semibold text-ink">
        Your results will show up here
      </p>
      <p className="mt-1 max-w-xs text-sm text-muted">
        Drop a video above and hit analyze — hooks, captions, and hashtags appear in seconds.
      </p>
    </div>
  )
}
