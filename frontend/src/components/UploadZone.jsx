import { useCallback, useRef, useState } from 'react'
import { Film, UploadCloud, X } from 'lucide-react'
import toast from 'react-hot-toast'

const ACCEPTED_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo', 'video/x-matroska']
const MAX_SIZE_MB = 300

function isVideoFile(file) {
  if (file.type?.startsWith('video/')) return true
  return /\.(mp4|mov|webm|avi|mkv|m4v|mpeg|mpg|3gp)$/i.test(file.name)
}

export default function UploadZone({ onFileSelected, selectedFile, onClear, disabled }) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = useCallback(
    (fileList) => {
      const file = fileList?.[0]
      if (!file) return
      if (!isVideoFile(file)) {
        toast.error('Please upload a video file (MP4, MOV, WebM, AVI, MKV…).')
        return
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        toast.error(`That file is over ${MAX_SIZE_MB}MB. Try a smaller clip.`)
        return
      }
      onFileSelected(file)
    },
    [onFileSelected],
  )

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles, disabled],
  )

  if (selectedFile) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl2 border border-border bg-panel px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber">
            <Film size={18} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{selectedFile.name}</p>
            <p className="font-mono text-xs text-muted">
              {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
            </p>
          </div>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Remove selected video"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-rose/10 hover:text-rose"
          >
            <X size={16} />
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) inputRef.current?.click()
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-xl2 border-2 border-dashed px-6 py-14 text-center transition-all sm:py-20 ${
        isDragging
          ? 'border-amber bg-amber/5 scale-[1.005]'
          : 'border-border bg-panel hover:border-amber/40 hover:bg-panel-raised'
      } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
    >
      {/* sprocket strip, top + bottom, evokes a film reel edge */}
      <div className="sprocket-edge pointer-events-none absolute inset-x-0 top-0 h-3 opacity-70" />
      <div className="sprocket-edge pointer-events-none absolute inset-x-0 bottom-0 h-3 opacity-70" />

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-border bg-canvas text-amber transition-transform group-hover:scale-105">
        <UploadCloud size={24} />
      </div>
      <p className="mt-5 font-display text-lg font-semibold text-ink">
        Drop your video, or click to browse
      </p>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
        MP4, MOV, WebM, AVI or MKV — up to {MAX_SIZE_MB}MB. We&rsquo;ll detect the language and write
        your hooks, captions, and hashtags.
      </p>
    </div>
  )
}
