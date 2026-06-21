import { useEffect, useMemo } from 'react'

export default function VideoPreview({ file, src, onError, className = '' }) {
  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  const videoSrc = src || objectUrl
  if (!videoSrc) return null

  return (
    <div className={`overflow-hidden rounded-xl2 border border-border bg-black ${className}`}>
      <video
        src={videoSrc}
        controls
        preload="metadata"
        onError={onError}
        className="aspect-video w-full bg-black"
      />
    </div>
  )
}
