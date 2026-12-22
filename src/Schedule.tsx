import { useId } from 'react'
import { curve, type Segment } from './model'

const W = 420, H = 210, L = 40, B = 26, T = 12

export function Schedule({ segments, start, onStart, onChange, onReset }: {
  segments: Segment[]; start: string
  onStart: (v: string) => void; onChange: (s: Segment[]) => void; onReset: () => void
}) {
  const id = useId()
  const c = curve(segments)
  const top = Math.max(1300, c.peak)
  const x = (h: number) => L + (h / c.total) * (W - L - 8)
  const y = (t: number) => H - B - (t / top) * (H - B - T)
  const line = c.points.map((p, i) => `${i ? 'L' : 'M'}${x(p.hour).toFixed(1)} ${y(p.temp).toFixed(1)}`).join('')
  const step = c.total > 40 ? 12 : 6
  const begin = new Date(start)
  const at = (h: number) => Number.isNaN(+begin) ? 'Pick a start time' :
    new Date(+begin + h * 36e5).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const edit = (i: number, key: keyof Segment, raw: string) => {
    const v = Number(raw)
    const [lo, hi] = key === 'rate' ? [10, 400] : key === 'target' ? [50, 1300] : [0, 600]
    if (Number.isFinite(v) && v >= lo && v <= hi) onChange(segments.map((s, j) => (j === i ? { ...s, [key]: v } : s)))
  }
  return (
    <section className="schedule" aria-labelledby={id}>
      <h2 id={id}>Firing schedule</h2>
      <svg className="curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Peaks at ${c.peak} degrees after ${c.heating.toFixed(1)} hours, ready to unload after ${c.total.toFixed(1)} hours`}>
        {[0, 400, 800, 1200].map((t) => (
          <g key={t}><path className="grid" d={`M${L} ${y(t)}H${W - 8}`} /><text x={L - 6} y={y(t) + 4} textAnchor="end">{t}°</text></g>
        ))}
        {Array.from({ length: Math.floor(c.total / step) + 1 }, (_, i) => i * step).map((h) => (
          <text key={h} x={x(h)} y={H - 6} textAnchor="middle">{h}h</text>
        ))}
        <path className="heat" d={`${line}L${x(c.total)} ${y(0)}L${L} ${y(0)}Z`} />
        <path className="line" d={line} />
        <circle cx={x(c.heating)} cy={y(c.points.find((p) => p.hour === c.heating)?.temp ?? c.peak)} r="5" className="peak" />
      </svg>
      <dl className="times">
        <div><dt>Kiln switches off</dt><dd>{at(c.heating)}</dd></div>
        <div><dt>Safe to unload</dt><dd>{at(c.total)}</dd></div>
      </dl>
      <label className="field">Start<input type="datetime-local" value={start} onChange={(e) => onStart(e.target.value)} /></label>
      <table>
        <thead><tr><th scope="col">Step</th><th scope="col">°C per hour</th><th scope="col">Up to °C</th><th scope="col">Hold, min</th></tr></thead>
        <tbody>
          {segments.map((s, i) => (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              {(['rate', 'target', 'hold'] as const).map((k) => (
                <td key={k}><input key={s[k]} type="number" defaultValue={s[k]} aria-label={`Step ${i + 1} ${k}`}
                  onBlur={(e) => { edit(i, k, e.target.value); e.target.value = String(s[k]) }}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button className="text" onClick={onReset}>Restore standard schedule</button>
    </section>
  )
}
