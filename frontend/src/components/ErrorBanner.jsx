import { AlertTriangle, X } from 'lucide-react'

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="flex items-start gap-3 rounded-xl2 border border-rose/30 bg-rose/10 px-4 py-3.5">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-rose" />
      <p className="flex-1 text-sm leading-snug text-ink">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 text-rose/70 transition-colors hover:text-rose"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}
