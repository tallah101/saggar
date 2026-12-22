import { useEffect, useMemo, useState } from 'react'
import { autoLoad, canFire, curve, KILN, loadHeight, nextStage, place, PROGRAMS, type Firing, type Load, type Piece, type Program, type Segment } from './model'
import { Kiln } from './Kiln'
import { Pieces } from './Pieces'
import { PotIcon } from './Pot'
import { SAMPLE } from './sample'
import { Schedule } from './Schedule'

interface State {
  pieces: Piece[]
  program: Program
  load: Load
  schedules: Record<Program, Segment[]>
  log: Firing[]
}
const KEY = 'saggar-v1'
const standard = () => Object.fromEntries(Object.entries(PROGRAMS).map(([k, p]) => [k, p.segments])) as State['schedules']
const fresh = (): State => ({
  pieces: SAMPLE, program: 'cone6', schedules: standard(), log: [],
  load: autoLoad(SAMPLE.filter((p) => canFire(p, 'cone6')).slice(0, 7)).map((s) => s.map((p) => p.id)),
})
function restore(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.pieces && saved.load && saved.schedules && saved.log) return saved
  } catch { /* unreadable or blocked storage: start with the sample studio */ }
  return fresh()
}
const localNow = () => {
  const d = new Date()
  return new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
}
type View = 'kiln' | 'pieces' | 'log'
const VIEWS: [View, string][] = [['kiln', 'Load the kiln'], ['pieces', 'Pieces'], ['log', 'Past firings']]

export function App() {
  const [s, setS] = useState(restore)
  const [view, setView] = useState<View>('kiln')
  const [start, setStart] = useState(localNow)
  const [note, setNote] = useState('')
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* works without saving */ } }, [s])

  const byId = useMemo(() => new Map(s.pieces.map((p) => [p.id, p])), [s.pieces])
  const shelves = s.load.map((ids) => ids.flatMap((id) => byId.get(id) ?? [])).filter((x) => x.length)
  const inside = new Set(shelves.flat().map((p) => p.id))
  const eligible = s.pieces.filter((p) => canFire(p, s.program))
  const waiting = eligible.filter((p) => !inside.has(p.id))
  const left = KILN.height - loadHeight(shelves)

  const setLoad = (next: Piece[][]) => setS({ ...s, load: next.map((x) => x.map((p) => p.id)) })
  const add = (p: Piece) => {
    const next = place(shelves, p)
    setNote(next ? '' : `${p.name} doesn’t fit. Take something out, or save it for the next firing.`)
    if (next) setLoad(next)
  }
  const remove = (id: string) => { setNote(''); setLoad(shelves.map((x) => x.filter((p) => p.id !== id)).filter((x) => x.length)) }
  const fill = () => {
    const next = autoLoad(eligible)
    const out = eligible.length - next.flat().length
    setNote(out ? `${out} ${out === 1 ? 'piece' : 'pieces'} left for the next firing.` : 'Everything fits.')
    setLoad(next)
  }
  const fire = () => {
    const pieces = shelves.flat()
    setS({
      ...s, load: [],
      pieces: s.pieces.map((p) => (inside.has(p.id) ? { ...p, stage: nextStage(p.stage) } : p)),
      log: [{ id: crypto.randomUUID(), program: s.program, startedAt: start, hours: curve(s.schedules[s.program]).total, pieces: pieces.map(({ name, maker }) => ({ name, maker })) }, ...s.log],
    })
    setNote(`Firing logged. ${pieces.length} ${pieces.length === 1 ? 'piece' : 'pieces'} moved on.`)
  }

  return (
    <>
      <header>
        <h1>Saggar</h1>
        <nav aria-label="Main">{VIEWS.map(([k, label]) => (
          <button key={k} aria-current={view === k ? 'page' : undefined} onClick={() => { setView(k); setNote('') }}>{label}</button>
        ))}</nav>
      </header>
      <main>
        {view === 'kiln' && (
          <div className="bench">
            <section className="tray" aria-label="Pieces waiting">
              <label className="field">Firing
                <select value={s.program} onChange={(e) => { setNote(''); setS({ ...s, program: e.target.value as Program, load: [] }) }}>
                  {Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
                </select>
              </label>
              <h2>Waiting <span>{waiting.length}</span></h2>
              {waiting.length ? <ul>{waiting.map((p) => (
                <li key={p.id}><button onClick={() => add(p)} aria-label={`Load ${p.name} by ${p.maker}`}>
                  <PotIcon piece={p} /><span><strong>{p.name}</strong><small>{p.maker}, {p.h} cm tall</small></span>
                </button></li>))}</ul>
                : <p className="empty">{inside.size ? 'Everything for this firing is in the kiln.' : 'Nothing is ready for this firing. Add work under Pieces, or pick another firing.'}</p>}
            </section>
            <section className="chamber" aria-label="Kiln">
              <Kiln shelves={shelves} onRemove={remove} />
              <p className="note" role="status">{note || (inside.size ? `${left.toFixed(left % 1 ? 1 : 0)} cm of height left. Select a pot to take it out.` : 'The kiln is empty. Select a waiting piece to load it.')}</p>
              <div className="actions">
                <button className="solid" disabled={!inside.size} onClick={fire}>Log firing</button>
                <button className="outline" disabled={!eligible.length} onClick={fill}>Fill for me</button>
                <button className="outline" disabled={!inside.size} onClick={() => { setNote(''); setLoad([]) }}>Empty kiln</button>
              </div>
            </section>
            <Schedule segments={s.schedules[s.program]} start={start} onStart={setStart}
              onChange={(x) => setS({ ...s, schedules: { ...s.schedules, [s.program]: x } })}
              onReset={() => setS({ ...s, schedules: { ...s.schedules, [s.program]: PROGRAMS[s.program].segments } })} />
          </div>
        )}
        {view === 'pieces' && <Pieces pieces={s.pieces} onAdd={(p) => setS({ ...s, pieces: [p, ...s.pieces] })} onDelete={(id) => setS({ ...s, pieces: s.pieces.filter((p) => p.id !== id) })} />}
        {view === 'log' && (
          <section className="log">
            <h2>Past firings</h2>
            {s.log.length ? <ol>{s.log.map((f) => (
              <li key={f.id}><h3>{PROGRAMS[f.program].label}</h3>
                <p>{f.startedAt ? new Date(f.startedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'No start time'}, {f.hours.toFixed(0)} hours to unloading</p>
                <p>{f.pieces.map((p) => `${p.name} (${p.maker})`).join(', ')}</p></li>))}</ol>
              : <p className="empty">No firings yet. Load the kiln, then choose Log firing.</p>}
          </section>
        )}
      </main>
      <footer><p>Saved in this browser only.</p><button className="text" onClick={() => { if (confirm('Replace everything with the sample studio?')) { setS(fresh()); setNote('') } }}>Reset to sample studio</button></footer>
    </>
  )
}
