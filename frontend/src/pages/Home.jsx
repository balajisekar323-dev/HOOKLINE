import { useCallback, useState } from 'react'
import { Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyzeVideo, regenerateCaptions, regenerateHooks } from '../api/client.js'
import AnalyzingConsole from '../components/AnalyzingConsole.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorBanner from '../components/ErrorBanner.jsx'
import ResultsPanel from '../components/ResultsPanel.jsx'
import UploadProgress from '../components/UploadProgress.jsx'
import UploadZone from '../components/UploadZone.jsx'
import VideoPreview from '../components/VideoPreview.jsx'

const STATUS = {
  IDLE: 'idle',
  UPLOADING: 'uploading',
  ANALYZING: 'analyzing',
  DONE: 'done',
  ERROR: 'error',
}

export default function Home() {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState(STATUS.IDLE)
  const [progress, setProgress] = useState(0)
  const [entryId, setEntryId] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [regeneratingHooks, setRegeneratingHooks] = useState(false)
  const [regeneratingCaptions, setRegeneratingCaptions] = useState(false)

  const isBusy = status === STATUS.UPLOADING || status === STATUS.ANALYZING

  const handleFileSelected = useCallback((selected) => {
    setFile(selected)
    setResult(null)
    setEntryId(null)
    setError(null)
    setStatus(STATUS.IDLE)
  }, [])

  const handleClear = useCallback(() => {
    setFile(null)
    setResult(null)
    setEntryId(null)
    setError(null)
    setStatus(STATUS.IDLE)
    setProgress(0)
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!file) return
    setError(null)
    setStatus(STATUS.UPLOADING)
    setProgress(0)

    try {
      const data = await analyzeVideo(file, (pct) => {
        setProgress(pct)
        if (pct >= 100) setStatus(STATUS.ANALYZING)
      })
      setEntryId(data.id)
      setResult(data.result)
      setStatus(STATUS.DONE)
      toast.success('Your results are ready')
    } catch (err) {
      setError(err.message)
      setStatus(STATUS.ERROR)
      toast.error('Analysis failed')
    }
  }, [file])

  const handleRegenerateHooks = useCallback(async () => {
    if (!entryId) return
    setRegeneratingHooks(true)
    try {
      const hooks = await regenerateHooks(entryId)
      setResult((prev) => ({ ...prev, hooks }))
      toast.success('New hooks generated')
    } catch (err) {
      toast.error(err.message || 'Could not regenerate hooks')
    } finally {
      setRegeneratingHooks(false)
    }
  }, [entryId])

  const handleRegenerateCaptions = useCallback(async () => {
    if (!entryId) return
    setRegeneratingCaptions(true)
    try {
      const captions = await regenerateCaptions(entryId)
      setResult((prev) => ({ ...prev, captions }))
      toast.success('New captions generated')
    } catch (err) {
      toast.error(err.message || 'Could not regenerate captions')
    } finally {
      setRegeneratingCaptions(false)
    }
  }, [entryId])

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-10 sm:pt-14">
      <section className="mb-8 text-center sm:mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-panel px-3 py-1 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">
          <Sparkles size={12} className="text-amber" />
          Powered by Gemini
        </span>
        <h1 className="mx-auto mt-4 max-w-2xl text-balance font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Drop footage. Get the hook.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-balance text-sm text-ink-soft sm:text-base">
          Upload any video and Gemini writes your viral hooks, captions, hashtags, and a summary
          — in the language your video already speaks.
        </p>
      </section>

      <div className="space-y-5">
        <UploadZone
          onFileSelected={handleFileSelected}
          selectedFile={file}
          onClear={handleClear}
          disabled={isBusy}
        />

        {file && status !== STATUS.DONE && (
          <VideoPreview file={file} key={file.name + file.size} />
        )}

        {file && status === STATUS.IDLE && (
          <button
            type="button"
            onClick={handleAnalyze}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber px-5 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.01] active:scale-[0.99] sm:w-auto"
          >
            <Sparkles size={16} />
            Analyze video
          </button>
        )}

        {status === STATUS.UPLOADING && <UploadProgress progress={progress} label="Uploading video" />}
        {status === STATUS.ANALYZING && <AnalyzingConsole />}

        {status === STATUS.ERROR && (
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        )}

        {status === STATUS.DONE && result && (
          <>
            <VideoPreview file={file} key={`${file?.name}-done`} />
            <ResultsPanel
              result={result}
              filename={file?.name}
              onRegenerateHooks={handleRegenerateHooks}
              onRegenerateCaptions={handleRegenerateCaptions}
              regeneratingHooks={regeneratingHooks}
              regeneratingCaptions={regeneratingCaptions}
            />
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleClear}
                className="text-sm font-medium text-ink-soft underline-offset-4 hover:text-amber hover:underline"
              >
                Analyze another video
              </button>
            </div>
          </>
        )}

        {status === STATUS.IDLE && !file && <EmptyState />}
      </div>
    </div>
  )
}
