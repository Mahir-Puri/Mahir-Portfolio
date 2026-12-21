import { useEffect, useRef, useState } from 'react'
import { pilot } from '../world/pilot'
import { hit, pluck, type Drum } from '../world/sound'

const drums: { drum: Drum; name: string; key: string; at: [number, number]; force: number; radius: number }[] = [
  { drum: 'crash', name: 'Crash', key: 'A', at: [0.24, 0.3], force: 20, radius: 0.2 },
  { drum: 'hat', name: 'Hi-hat', key: 'S', at: [0.36, 0.42], force: 9, radius: 0.06 },
  { drum: 'snare', name: 'Snare', key: 'D', at: [0.5, 0.55], force: 17, radius: 0.1 },
  { drum: 'tom', name: 'Tom', key: 'F', at: [0.66, 0.42], force: 19, radius: 0.13 },
  { drum: 'kick', name: 'Kick', key: 'G', at: [0.5, 0.8], force: 34, radius: 0.24 },
]

// An open D chord and its neighbours, so any strum sounds right.
const strings = [
  { note: 'D3', frequency: 146.83 }, { note: 'A3', frequency: 220 }, { note: 'D4', frequency: 293.66 },
  { note: 'F sharp 4', frequency: 369.99 }, { note: 'A4', frequency: 440 }, { note: 'D5', frequency: 587.33 },
]

// Drums and guitar that shake the photo behind them.
export default function Band() {
  const root = useRef<HTMLDivElement>(null)
  const [ringing, setRinging] = useState<Record<string, number>>({})
  const mark = (id: string) => setRinging((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }))

  function drum(index: number) {
    const { drum, at, force, radius } = drums[index]
    hit(drum)
    pilot.world?.ripples.strike(at[0], at[1], force, radius, innerWidth / innerHeight)
    mark(drum)
  }
  function string(index: number) {
    pluck(strings[index].frequency)
    pilot.world?.ripples.pluck(0.2 + index * 0.13, index % 2 ? -5 : 5)
    mark(`string${index}`)
  }

  const play = useRef(drum)
  play.current = drum
  useEffect(() => {
    let near = false
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting }, { threshold: 0.6 })
    observer.observe(root.current!)
    const press = (event: KeyboardEvent) => {
      if (!near || event.repeat || event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return
      const index = drums.findIndex(({ key }) => key === event.key.toUpperCase())
      if (index >= 0) play.current(index)
    }
    addEventListener('keydown', press)
    return () => { observer.disconnect(); removeEventListener('keydown', press) }
  }, [])

  return (
    <div className="band" ref={root}>
      <div className="strings" role="group" aria-label="Guitar strings">
        {strings.map(({ note }, i) => (
          <button type="button" key={note} aria-label={`Pluck ${note}`} onClick={(event) => { if (event.detail === 0) string(i) }}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') string(i) }}
            onPointerDown={(event) => { if (event.pointerType !== 'mouse') string(i) }}>
            <span key={ringing[`string${i}`] ?? 0} className={ringing[`string${i}`] ? 'rings' : undefined} style={{ height: `${4 - i * 0.5}px` }} />
          </button>
        ))}
      </div>
      <div className="drums" role="group" aria-label="Drum kit">
        {drums.map(({ drum: id, name, key }, i) => (
          <button type="button" key={id} className={id} onPointerDown={() => drum(i)} onClick={(event) => { if (event.detail === 0) drum(i) }}>
            <span key={ringing[id] ?? 0} className={ringing[id] ? 'skin struck' : 'skin'} aria-hidden="true" />
            <span className="label">{name}<kbd>{key}</kbd></span>
          </button>
        ))}
      </div>
    </div>
  )
}
