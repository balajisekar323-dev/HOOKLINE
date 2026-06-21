import { Globe2, Tags, Users } from 'lucide-react'

function MetaCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="flex items-start gap-3 rounded-xl2 border border-border bg-panel p-4">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accent.wrap}`}>
        <Icon size={16} className={accent.icon} />
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-ink" title={value}>
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

export default function MetaCards({ language, category, targetAudience }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <MetaCard
        icon={Globe2}
        label="Language"
        value={language}
        accent={{ wrap: 'bg-teal/15', icon: 'text-teal' }}
      />
      <MetaCard
        icon={Tags}
        label="Category"
        value={category}
        accent={{ wrap: 'bg-amber/15', icon: 'text-amber' }}
      />
      <MetaCard
        icon={Users}
        label="Target audience"
        value={targetAudience}
        accent={{ wrap: 'bg-rose/15', icon: 'text-rose' }}
      />
    </div>
  )
}
