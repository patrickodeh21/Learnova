import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'

export default function VideoPlayer({ src, videoUrl, onTimeUpdate, onEnded }) {
  const videoRef = useRef(null)
  const [isHls, setIsHls] = useState(false)

  useEffect(() => {
    if (!videoRef.current || !src) return

    const video = videoRef.current

    // Determine if it's HLS stream
    const isHlsStream = src.includes('.m3u8')
    setIsHls(isHlsStream)

    if (isHlsStream && Hls.isSupported()) {
      const hls = new Hls()
      hls.loadSource(src)
      hls.attachMedia(video)

      return () => {
        hls.destroy()
      }
    }
  }, [src])

  return (
    <div className="w-full bg-black rounded-card overflow-hidden shadow-soft">
      <video
        ref={videoRef}
        src={src && !src.includes('.m3u8') ? src : undefined}
        controls
        className="w-full aspect-video"
        onTimeUpdate={(e) => {
          if (onTimeUpdate) {
            onTimeUpdate(e.target.currentTime)
          }
        }}
        onEnded={onEnded}
      />
    </div>
  )
}
