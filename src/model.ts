export type Shape = 'bowl' | 'mug' | 'vase' | 'plate' | 'jug' | 'planter'
export type Stage = 'greenware' | 'glazed' | 'finished'
export type Cone = 6 | 10
export type Program = 'bisque' | 'cone6' | 'cone10'

export interface Piece {
  id: string
  name: string
  maker: string
  shape: Shape
  /** Outside size in centimetres. */
  w: number
  h: number
  /** Cone the clay body matures at. */
  cone: Cone
  glaze: string
  stage: Stage
}

export interface Segment {
  /** Degrees C per hour. */
  rate: number
  target: number
  /** Minutes held at the target. */
  hold: number
}

export interface Firing {
  id: string
  program: Program
  startedAt: string
  hours: number
  pieces: { name: string; maker: string }[]
}

/** Each inner list is one shelf, bottom shelf first. */
export type Load = string[][]

/** Usable inside of the kiln and the furniture that eats into it, in cm. */
export const KILN = { width: 62, height: 72, gap: 1.5, headroom: 2, shelf: 2 }
export const ROOM_TEMP = 20
export const UNLOAD_TEMP = 60

export const PROGRAMS: Record<Program, { label: string; segments: Segment[] }> = {
  bisque: {
    label: 'Bisque, cone 06',
    segments: [
      { rate: 60, target: 120, hold: 60 },
      { rate: 100, target: 600, hold: 0 },
      { rate: 150, target: 999, hold: 10 },
    ],
  },
  cone6: {
    label: 'Glaze, cone 6',
    segments: [
      { rate: 120, target: 600, hold: 0 },
      { rate: 180, target: 1120, hold: 0 },
      { rate: 60, target: 1222, hold: 15 },
    ],
  },
  cone10: {
    label: 'Glaze, cone 10',
    segments: [
      { rate: 120, target: 600, hold: 0 },
      { rate: 170, target: 1180, hold: 0 },
      { rate: 60, target: 1285, hold: 20 },
    ],
  },
}

/** A piece may only go in a firing that suits its stage and its clay. */
export function canFire(piece: Piece, program: Program): boolean {
  if (program === 'bisque') return piece.stage === 'greenware'
  return piece.stage === 'glazed' && piece.cone === (program === 'cone6' ? 6 : 10)
}

export const nextStage = (stage: Stage): Stage => (stage === 'greenware' ? 'glazed' : 'finished')

export const shelfWidth = (shelf: Piece[]) =>
  shelf.reduce((sum, p) => sum + p.w, 0) + Math.max(0, shelf.length - 1) * KILN.gap

export const shelfHeight = (shelf: Piece[]) =>
  shelf.length ? Math.max(...shelf.map((p) => p.h)) + KILN.headroom + KILN.shelf : 0

export const loadHeight = (shelves: Piece[][]) => shelves.reduce((sum, s) => sum + shelfHeight(s), 0)

/**
 * Put one piece where it wastes the least kiln height.
 * Returns null when it does not fit anywhere.
 */
export function place(shelves: Piece[][], piece: Piece): Piece[][] | null {
  if (piece.w > KILN.width) return null
  let best: { height: number; slack: number; next: Piece[][] } | null = null
  for (let i = 0; i <= shelves.length; i++) {
    const next = i === shelves.length ? [...shelves, [piece]] : shelves.map((s, j) => (j === i ? [...s, piece] : s))
    const width = shelfWidth(next[i])
    const height = loadHeight(next)
    if (width > KILN.width || height > KILN.height) continue
    const slack = KILN.width - width
    if (!best || height < best.height || (height === best.height && slack < best.slack)) best = { height, slack, next }
  }
  return best?.next ?? null
}

/** Tallest first, so each shelf is set by its first piece and shorter ones fill in beside it. */
export function autoLoad(pieces: Piece[]): Piece[][] {
  return [...pieces]
    .sort((a, b) => b.h - a.h || b.w - a.w)
    .reduce<Piece[][]>((shelves, piece) => place(shelves, piece) ?? shelves, [])
}

export interface Point { hour: number; temp: number }

/**
 * Time and temperature through the firing. Cooling follows Newton's law with
 * a constant typical of a mid-size brick kiln left shut.
 */
export function curve(segments: Segment[]): { points: Point[]; heating: number; total: number; peak: number } {
  const points: Point[] = [{ hour: 0, temp: ROOM_TEMP }]
  let hour = 0
  let temp = ROOM_TEMP
  for (const s of segments) {
    if (s.rate > 0) hour += Math.abs(s.target - temp) / s.rate
    temp = s.target
    points.push({ hour, temp })
    if (s.hold > 0) points.push({ hour: (hour += s.hold / 60), temp })
  }
  const heating = hour
  const peak = Math.max(...points.map((p) => p.temp))
  const k = 0.17
  const cooling = temp > UNLOAD_TEMP ? Math.log((temp - ROOM_TEMP) / (UNLOAD_TEMP - ROOM_TEMP)) / k : 0
  for (let i = 1; i <= 24; i++) {
    const t = (cooling * i) / 24
    points.push({ hour: heating + t, temp: ROOM_TEMP + (temp - ROOM_TEMP) * Math.exp(-k * t) })
  }
  return { points, heating, total: heating + cooling, peak }
}
