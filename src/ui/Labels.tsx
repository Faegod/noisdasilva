import { constellations, getMemory, moon, planets } from '../content'
import { registerLabel } from '../lib/labels'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'
import { go } from './nav'

/**
 * Rótulos discretos dos astros. São botões reais (acessíveis por teclado);
 * a posição é atualizada a cada quadro pelo LabelProjector da cena.
 */
export function Labels() {
  const phase = useStore((s) => s.phase)
  if (phase === 'intro') return null
  const hover = () => audio.sfx('hover')

  return (
    <div className="labels">
      {constellations.map((c) => (
        <button
          key={c.id}
          ref={(el) => registerLabel(`c:${c.id}`, el)}
          className="label"
          data-anchor={`constellation:${c.id}`}
          data-group="constellation"
          data-offset={-c.scale * 1.05}
          data-far={760}
          onClick={() => go({ kind: 'constellation', id: c.id })}
          onPointerEnter={hover}
        >
          <span className="label__num">{c.numeral}</span>
          <span className="label__name">{c.name}</span>
        </button>
      ))}
      {planets.map((p) => (
        <button
          key={p.id}
          ref={(el) => registerLabel(`p:${p.id}`, el)}
          className="label"
          data-anchor={`planet:${p.id}`}
          data-group="body"
          data-offset={-p.radius * 2.4}
          data-far={620}
          onClick={() => go({ kind: 'planet', id: p.id })}
          onPointerEnter={hover}
        >
          <span className="label__tick" />
          <span className="label__name">{p.name}</span>
        </button>
      ))}
      <button
        ref={(el) => registerLabel('moon', el)}
        className="label"
        data-anchor="moon"
        data-group="body"
        data-offset={-moon.radius * 3}
        data-far={620}
        onClick={() => go({ kind: 'moon' })}
        onPointerEnter={hover}
      >
        <span className="label__tick" />
        <span className="label__name">{moon.name}</span>
      </button>
      {constellations.flatMap((c) =>
        c.stars.map((s, i) => {
          const m = getMemory(s.memoryId)
          return (
            <button
              key={s.memoryId}
              ref={(el) => registerLabel(`s:${s.memoryId}`, el)}
              className="label label--star"
              data-anchor={`star:${s.memoryId}`}
              data-group={`stars:${c.id}`}
              data-offset={-c.scale * 0.17}
              data-far={400}
              onClick={() => go({ kind: 'memory', constellationId: c.id, memoryId: s.memoryId })}
              onPointerEnter={hover}
            >
              <span className="label__name">{m.title ?? `${c.numeral} · ${String(i + 1).padStart(2, '0')}`}</span>
            </button>
          )
        }),
      )}
    </div>
  )
}
