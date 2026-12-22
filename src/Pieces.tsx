import { useState, type FormEvent } from 'react'
import { KILN, type Piece, type Shape, type Stage } from './model'
import { PotIcon } from './Pot'
import { GLAZES } from './sample'

const STAGES: { key: Stage; title: string; empty: string }[] = [
  { key: 'greenware', title: 'Waiting for bisque', empty: 'No raw work. Add a piece to start.' },
  { key: 'glazed', title: 'Waiting for glaze firing', empty: 'Pieces move here after a bisque firing.' },
  { key: 'finished', title: 'Ready to collect', empty: 'Pieces move here after a glaze firing.' },
]
const SHAPES: Shape[] = ['bowl', 'mug', 'vase', 'plate', 'jug', 'planter']
const BLANK = { name: '', maker: '', shape: 'bowl' as Shape, w: '16', h: '9', cone: '6', glaze: 'celadon', stage: 'greenware' as Stage }

export function Pieces({ pieces, onAdd, onDelete }: { pieces: Piece[]; onAdd: (p: Piece) => void; onDelete: (id: string) => void }) {
  const [form, setForm] = useState(BLANK)
  const [query, setQuery] = useState('')
  const set = (k: keyof typeof BLANK) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onAdd({ ...form, id: crypto.randomUUID(), name: form.name.trim(), maker: form.maker.trim(), w: +form.w, h: +form.h, cone: form.cone === '10' ? 10 : 6 })
    setForm({ ...BLANK, maker: form.maker })
  }
  const q = query.trim().toLowerCase()
  const shown = pieces.filter((p) => `${p.name} ${p.maker}`.toLowerCase().includes(q))
  return (
    <div className="pieces">
      <form onSubmit={submit}>
        <h2>Add a piece</h2>
        <label className="field">What is it?<input required maxLength={40} pattern=".*\S.*" value={form.name} onChange={set('name')} placeholder="Soup bowl" /></label>
        <label className="field">Who made it?<input required maxLength={30} pattern=".*\S.*" value={form.maker} onChange={set('maker')} placeholder="Ines" /></label>
        <label className="field">Shape<select value={form.shape} onChange={set('shape')}>{SHAPES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label>
        <div className="pair">
          <label className="field">Width, cm<input type="number" required min={3} max={KILN.width} step="0.5" value={form.w} onChange={set('w')} /></label>
          <label className="field">Height, cm<input type="number" required min={1} max={KILN.height - KILN.headroom - KILN.shelf} step="0.5" value={form.h} onChange={set('h')} /></label>
        </div>
        <div className="pair">
          <label className="field">Clay<select value={form.cone} onChange={set('cone')}><option value="6">Cone 6</option><option value="10">Cone 10</option></select></label>
          <label className="field">Glaze<select value={form.glaze} onChange={set('glaze')}>{Object.entries(GLAZES).map(([k, g]) => <option key={k} value={k}>{g.label}</option>)}</select></label>
        </div>
        <label className="field">Stage<select value={form.stage} onChange={set('stage')}><option value="greenware">Raw, needs bisque</option><option value="glazed">Glazed, needs glaze firing</option></select></label>
        <button className="solid">Add piece</button>
      </form>
      <div>
        <label className="field search">Find a piece or maker<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        {STAGES.map((s) => {
          const list = shown.filter((p) => p.stage === s.key)
          return (
            <section key={s.key} className="stage">
              <h2>{s.title} <span>{list.length}</span></h2>
              {list.length ? <ul>{list.map((p) => (
                <li key={p.id}>
                  <PotIcon piece={p} />
                  <div><strong>{p.name}</strong><small>{p.maker}, {p.w} × {p.h} cm, cone {p.cone}</small></div>
                  <button className="text" onClick={() => onDelete(p.id)} aria-label={`${s.key === 'finished' ? 'Mark collected' : 'Remove'}: ${p.name} by ${p.maker}`}>{s.key === 'finished' ? 'Collected' : 'Remove'}</button>
                </li>))}</ul> : <p className="empty">{q ? 'Nothing here matches your search.' : s.empty}</p>}
            </section>
          )
        })}
      </div>
    </div>
  )
}
