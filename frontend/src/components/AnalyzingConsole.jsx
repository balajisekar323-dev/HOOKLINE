import { useEffect, useState } from 'react'

const STATUS_LINES = [
  'Reading video and audio tracks…',
  'Detecting spoken language…',
  'Identifying topic and niche…',
  'Drafting scroll-stopping hooks…',
  'Writing engaging captions…',
  'Selecting hashtags…',
  'Finalizing your results…',
]

const BAR_COUNT = 28

export default function AnalyzingConsole() {
  const [lineIndex, setLineIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((i) => (i + 1) % STATUS_LINES.length)
    }, 1900)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="overflow-hidden rounded-xl2 border border-border bg-console px-6 py-8 text-center sm:py-12">
      <div className="mx-auto flex h-12 max-w-md items-end justify-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <span
            key={i}
            className="w-1.5 origin-bottom rounded-full bg-gradient-to-t from-amber to-teal animate-scan"
            style={{
              height: '100%',
              animationDelay: `${(i % 7) * 0.09}s`,
              animationDuration: `${0.9 + (i % 5) * 0.12}s`,
            }}
          />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-rose animate-pulseSoft" />
        <p
          key={lineIndex}
          className="font-mono text-xs uppercase tracking-[0.16em] text-console-text sm:text-sm"
        >
          {STATUS_LINES[lineIndex]}
        </p>
      </div>
      <p className="mt-2 text-xs text-console-muted">
        Gemini is watching your video — this usually takes 20-90 seconds.
      </p>
    </div>
  )
}
