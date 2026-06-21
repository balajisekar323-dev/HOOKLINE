import { Download, FileStack } from 'lucide-react'
import toast from 'react-hot-toast'
import { downloadTextFile, resultToText } from '../utils/download.js'

export default function ActionBar({ result, filename }) {
  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(resultToText(result, filename))
      toast.success('Everything copied to clipboard')
    } catch {
      toast.error('Could not copy to clipboard.')
    }
  }

  const handleDownload = () => {
    const safeName = (filename || 'video').replace(/\.[^/.]+$/, '')
    downloadTextFile(resultToText(result, filename), `${safeName}-captions.txt`)
    toast.success('Download started')
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleCopyAll}
        className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-canvas transition-opacity hover:opacity-90"
      >
        <FileStack size={15} />
        Copy all results
      </button>
      <button
        type="button"
        onClick={handleDownload}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-panel px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-amber/50 hover:text-amber"
      >
        <Download size={15} />
        Download .txt
      </button>
    </div>
  )
}
