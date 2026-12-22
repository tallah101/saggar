import { KILN, shelfHeight, shelfWidth, type Piece } from './model'
import { PotShape } from './Pot'

const WALL = 7
const ARCH = 15

/** The kiln in cross-section. One SVG unit is one centimetre. */
export function Kiln({ shelves, onRemove }: { shelves: Piece[][]; onRemove: (id: string) => void }) {
  const W = KILN.width + WALL * 2
  const H = KILN.height + ARCH + WALL * 2
  const floor = H - WALL
  let y = floor
  return (
    <svg className="kiln" viewBox={`0 0 ${W} ${H + 3}`} role="group" aria-label="Kiln interior, drawn to scale">
      <path className="kiln-wall" d={`M0 ${H}V${ARCH + WALL}C0 ${-4} ${W} ${-4} ${W} ${ARCH + WALL}V${H}Z`} />
      <rect className="kiln-wall" x="5" y={H - 1} width="9" height="4" />
      <rect className="kiln-wall" x={W - 14} y={H - 1} width="9" height="4" />
      <path className="kiln-room" d={`M${WALL} ${floor}V${ARCH + WALL + 1}C${WALL} ${WALL - 1} ${W - WALL} ${WALL - 1} ${W - WALL} ${ARCH + WALL + 1}V${floor}Z`} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} className="coil" d={`M${WALL} ${floor - 6 - i * 8}h1.6M${W - WALL} ${floor - 6 - i * 8}h-1.6`} />
      ))}
      {shelves.map((shelf, i) => {
        const base = y - KILN.shelf
        y -= shelfHeight(shelf)
        let x = WALL + (KILN.width - shelfWidth(shelf)) / 2
        return (
          <g key={i}>
            <rect className="shelf" x={WALL + 2} y={base} width={KILN.width - 4} height={KILN.shelf - 0.6} />
            {shelf.map((p) => {
              const at = x
              x += p.w + KILN.gap
              const take = () => onRemove(p.id)
              return (
                <g
                  key={p.id} className="placed" transform={`translate(${at} ${base - p.h})`}
                  role="button" tabIndex={0} aria-label={`Take out ${p.name} by ${p.maker}`}
                  onClick={take}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take() } }}
                >
                  <title>{`${p.name} by ${p.maker}, ${p.w} × ${p.h} cm. Select to take out.`}</title>
                  <rect x="0" y="0" width={p.w} height={p.h} fill="transparent" />
                  <PotShape piece={p} />
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
