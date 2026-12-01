import { useState, type ReactNode } from 'react'
import { mediaUrl, type Photo, type RichContent } from '../content'
import { AudioPlayer, Figure, Lightbox, Video } from './Media'

interface Props {
  eyebrow: ReactNode
  fallbackTitle: string
  content: RichContent
  /** Dica exibida apenas em desenvolvimento, indicando onde editar. */
  devPath?: string
  footer?: ReactNode
  emptyNote?: string
}

/** Corpo editorial de uma memória/planeta/segredo, com placeholders discretos. */
export function Entry({ eyebrow, fallbackTitle, content, devPath, footer, emptyNote }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const photos: Photo[] = [...(content.cover ? [content.cover] : []), ...(content.gallery ?? [])]
  const hasText = Boolean(content.text?.length)
  const empty = !content.title && !hasText && !content.cover && !content.gallery?.length && !content.audio && !content.video

  return (
    <article className="entry">
      <div className="entry__meta">
        <span className="eyebrow">{eyebrow}</span>
        <span className="rule" />
      </div>

      <h2 className="entry__title" data-empty={!content.title}>
        {content.title ?? fallbackTitle}
      </h2>

      <div className="entry__date" data-empty={!content.date}>
        {content.date ?? '— — · — — · — — — —'}
      </div>

      {content.cover ? (
        <Figure photo={content.cover} onOpen={() => setLightbox(0)} />
      ) : (
        <div className="frame-placeholder" aria-hidden>
          <span>Fotografia</span>
        </div>
      )}

      {hasText ? (
        <div className="entry__text">
          {content.text!.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      ) : (
        <div className="entry__placeholder-lines" aria-hidden>
          <i style={{ width: '100%' }} />
          <i style={{ width: '92%' }} />
          <i style={{ width: '96%' }} />
          <i style={{ width: '58%' }} />
        </div>
      )}

      {empty && emptyNote && <p className="entry__empty-note">{emptyNote}</p>}

      {content.gallery && content.gallery.length > 0 && (
        <>
          <div className="section-label">Galeria</div>
          <div className="gallery">
            {content.gallery.map((g, i) => (
              <button key={g.src + i} onClick={() => setLightbox(i + (content.cover ? 1 : 0))} aria-label={g.alt ?? `Foto ${i + 1}`}>
                <img src={mediaUrl(g.src)} alt={g.alt ?? ''} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </>
      )}

      {content.audio && (
        <>
          <div className="section-label">Áudio</div>
          <AudioPlayer track={content.audio} />
        </>
      )}

      {content.video && (
        <>
          <div className="section-label">Vídeo</div>
          <Video clip={content.video} />
        </>
      )}

      {import.meta.env.DEV && devPath && <div className="dev-hint">editar em {devPath}</div>}

      {footer}

      {lightbox !== null && photos.length > 0 && (
        <Lightbox photos={photos} index={lightbox} onClose={() => setLightbox(null)} />
      )}
    </article>
  )
}
