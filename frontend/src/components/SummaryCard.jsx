import { ScrollText } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

export default function SummaryCard({ summary }) {
  return (
    <section className="rounded-xl2 border border-border bg-panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <ScrollText size={15} className="text-ink-soft" />
          Summary
        </h3>
        {summary && <CopyButton text={summary} label="Copy" toastLabel="Summary copied" />}
      </div>
      <p className="text-sm leading-relaxed text-ink-soft">{summary || 'No summary available.'}</p>
    </section>
  )
}
