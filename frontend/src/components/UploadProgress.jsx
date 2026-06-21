export default function UploadProgress({ progress, label = 'Uploading' }) {
  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between font-mono text-xs text-ink-soft">
        <span className="uppercase tracking-[0.14em]">{label}</span>
        <span className="font-tabular">{progress}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-panel-raised">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber to-rose transition-[width] duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
