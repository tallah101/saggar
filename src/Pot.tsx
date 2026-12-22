import type { Piece, Shape } from './model'
import { GLAZES } from './sample'

/** Side profiles drawn in a 100 x 100 box, then stretched to the piece's real size. */
const PROFILE: Record<Shape, string> = {
  bowl: 'M0 0H100C98 50 80 84 66 90V100H34V90C20 84 2 50 0 0Z',
  mug: 'M4 0H76V92Q76 100 68 100H12Q4 100 4 92Z',
  vase: 'M36 0H64C60 14 60 24 66 32C90 42 100 56 100 68C100 86 84 96 70 100H30C16 96 0 86 0 68C0 56 10 42 34 32C40 24 40 14 36 0Z',
  plate: 'M0 0H100C94 50 80 78 70 80V100H30V80C20 78 6 50 0 0Z',
  jug: 'M4 4L20 8L66 0C62 20 62 26 68 38C82 54 82 82 68 100H20C6 82 6 54 20 38C24 26 22 16 4 4Z',
  planter: 'M0 0H100V14H95L82 100H18L5 14H0Z',
}
const HANDLE: Partial<Record<Shape, string>> = {
  mug: 'M76 20C104 16 104 76 76 72',
  jug: 'M65 12C104 4 104 66 77 68',
}
const CLAY = '#d9cdbb'

/** Drawn at the origin with its foot on y = h. */
export function PotShape({ piece }: { piece: Piece }) {
  const { shape, w, h, id } = piece
  const raw = piece.stage === 'greenware'
  const colour = raw ? CLAY : GLAZES[piece.glaze].hex
  const t = `scale(${w / 100} ${h / 100})`
  return (
    <g transform={t}>
      <clipPath id={`c-${id}`}><path d={PROFILE[shape]} /></clipPath>
      {HANDLE[shape] && <path d={HANDLE[shape]} fill="none" stroke={colour} strokeWidth={9} />}
      <path d={PROFILE[shape]} fill={colour} />
      <g clipPath={`url(#c-${id})`}>
        {!raw && <path d="M0 88Q25 82 50 88T100 88V100H0Z" fill={CLAY} />}
        <rect x="0" y="0" width="100" height="100" fill="#1c2f7a" opacity=".13" transform="translate(66)" />
      </g>
    </g>
  )
}

export function PotIcon({ piece }: { piece: Piece }) {
  const size = Math.max(piece.w, piece.h, 14)
  return (
    <svg className="pot-icon" viewBox={`${(piece.w - size) / 2 - 1} ${piece.h - size - 1} ${size + 2} ${size + 2}`} aria-hidden="true">
      <PotShape piece={{ ...piece, id: `icon-${piece.id}` }} />
    </svg>
  )
}
