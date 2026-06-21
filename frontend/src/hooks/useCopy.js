import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'

export function useCopy() {
  const [copiedKey, setCopiedKey] = useState(null)

  const copy = useCallback(async (text, key = 'default', label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      toast.success(label)
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1600)
    } catch {
      toast.error('Could not copy to clipboard.')
    }
  }, [])

  return { copy, copiedKey }
}
