import { Check, Copy } from 'lucide-react'
import { useCopy } from '../hooks/useCopy.js'

export default function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', toastLabel, className = '' }) {
  const { copy, copiedKey } = useCopy()
  const isCopied = copiedKey === text

  return (
    <button
      type="button"
      onClick={() => copy(text, text, toastLabel || copiedLabel)}
      className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-panel px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-amber/50 hover:text-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${className}`}
    >
      {isCopied ? <Check size={12} className="text-teal" /> : <Copy size={12} />}
      {isCopied ? copiedLabel : label}
    </button>
  )
}
