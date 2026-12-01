import { useEffect, useRef, useState } from 'react'
import { mediaUrl, type AudioTrack, type Photo, type VideoClip } from '../content'
import { audio } from '../lib/audio'
import { IconClose, IconPause, IconPlay } from './icons'

function fmt(t: number) {
  if (!Number.isFinite(t)) return '0:00'
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** Player de áudio minimalista. Abaixa a trilha ambiente enquanto toca. */
export function AudioPlayer({ track, label }: { track: AudioTrack; label?: string }) {
  const el = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => () => {
    if (playing) audio.duck(false)
  }, [playing])

  const toggle = () => {
    const a = el.current
    if (!a) return
    if (a.paused) a.play().catch(() => setFailed(true))
    else a.pause()
  }

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const a = el.current
    if (!a || !duration) return
    const r = e.currentTarget.getBoundingClientRect()
    a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration
  }

  return (
    <div className="player">
      <button
        className="player__btn"
        onClick={toggle}
        aria-label={playing ? 'Pausar áudio' : 'Tocar áudio'}
        disabled={failed}
      >
        {playing ? <IconPause /> : <IconPlay />}
      </button>
      <div className="player__info">
        <div className="player__title">{failed ? 'Áudio indisponível' : track.title ?? label ?? 'Áudio'}</div>
        <div
          className="player__bar"
          onPointerDown={seek}
          role="slider"
          aria-label="Posição do áudio"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onKeyDown={(e) => {
            const a = el.current
            if (!a) return
            if (e.key === 'ArrowRight') a.currentTime = Math.min(duration, a.currentTime + 5)
            if (e.key === 'ArrowLeft') a.currentTime = Math.max(0, a.currentTime - 5)
          }}
        >
          <i style={{ width: duration ? `${(time / duration) * 100}%` : 0 }} />
        </div>
      </div>
      <span className="player__time">
        {fmt(time)} / {fmt(duration)}
      </span>
      <audio
        ref={el}
        src={mediaUrl(track.src)}
        preload="metadata"
        onPlay={() => {
          setPlaying(true)
          audio.duck(true)
        }}
        onPause={() => {
          setPlaying(false)
          audio.duck(false)
        }}
        onEnded={() => {
          setPlaying(false)
          audio.duck(false)
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

export function Video({ clip }: { clip: VideoClip }) {
  return (
    <video
      className="video"
      src={mediaUrl(clip.src)}
      poster={clip.poster ? mediaUrl(clip.poster) : undefined}
      controls
      playsInline
      preload="none"
      onPlay={() => audio.duck(true)}
      onPause={() => audio.duck(false)}
      onEnded={() => audio.duck(false)}
      aria-label={clip.title ?? 'Vídeo'}
    />
  )
}

export function Figure({ photo, onOpen }: { photo: Photo; onOpen?: () => void }) {
  const [failed, setFailed] = useState(false)
  if (failed)
    return (
      <div className="frame-placeholder">
        <span>Imagem não encontrada</span>
      </div>
    )
  return (
    <figure className="figure">
      <button onClick={onOpen} aria-label={`Ampliar ${photo.alt ?? 'fotografia'}`} style={{ cursor: onOpen ? 'zoom-in' : 'default' }}>
        <img src={mediaUrl(photo.src)} alt={photo.alt ?? ''} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      </button>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  )
}

export function Lightbox({ photos, index, onClose }: { photos: Photo[]; index: number; onClose: () => void }) {
  const [i, setI] = useState(index)
  const startX = useRef<number | null>(null)
  const go = (d: number) => setI((v) => (v + d + photos.length) % photos.length)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const p = photos[i]
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Fotografia ampliada"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        startX.current = null
      }}
    >
      <button className="panel__close" onClick={onClose} aria-label="Fechar">
        <IconClose />
      </button>
      <img src={mediaUrl(p.src)} alt={p.alt ?? ''} />
      <div className="lightbox__bar">
        <button className="tool" onClick={() => go(-1)} disabled={photos.length < 2}>Anterior</button>
        <p>{p.caption}</p>
        <button className="tool" onClick={() => go(1)} disabled={photos.length < 2}>Próxima</button>
      </div>
    </div>
  )
}
