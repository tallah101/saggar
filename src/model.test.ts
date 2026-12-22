import { describe, expect, it } from 'vitest'
import { autoLoad, canFire, curve, KILN, loadHeight, place, PROGRAMS, shelfWidth, type Piece } from './model'
import { SAMPLE } from './sample'

const piece = (over: Partial<Piece>): Piece => ({
  id: Math.random().toString(36), name: 'Pot', maker: 'Ada', shape: 'bowl',
  w: 20, h: 10, cone: 6, glaze: 'celadon', stage: 'glazed', ...over,
})

describe('loading', () => {
  it('fills beside a tall piece before opening a new shelf', () => {
    const next = place([[piece({ h: 30 })]], piece({ h: 10 }))
    expect(next).toHaveLength(1)
  })
  it('opens a new shelf when the row is full', () => {
    expect(place([[piece({ w: 50 })]], piece({ w: 20 }))).toHaveLength(2)
  })
  it('refuses pieces that are too wide or too tall', () => {
    expect(place([], piece({ w: KILN.width + 1 }))).toBeNull()
    expect(place([], piece({ h: KILN.height }))).toBeNull()
  })
  it('never overfills the kiln', () => {
    const shelves = autoLoad(Array.from({ length: 60 }, (_, i) => piece({ w: 8 + (i % 17), h: 5 + (i % 23) })))
    expect(loadHeight(shelves)).toBeLessThanOrEqual(KILN.height)
    for (const s of shelves) expect(shelfWidth(s)).toBeLessThanOrEqual(KILN.width)
  })
})

describe('firing rules', () => {
  it('keeps cone 6 clay out of a cone 10 firing', () => {
    expect(canFire(piece({ cone: 6 }), 'cone10')).toBe(false)
    expect(canFire(piece({ cone: 10 }), 'cone10')).toBe(true)
  })
  it('only bisques greenware', () => {
    expect(canFire(piece({ stage: 'greenware' }), 'bisque')).toBe(true)
    expect(canFire(piece({ stage: 'glazed' }), 'bisque')).toBe(false)
  })
  it('has sample work for every program', () => {
    for (const p of ['bisque', 'cone6', 'cone10'] as const) expect(SAMPLE.some((x) => canFire(x, p))).toBe(true)
  })
})

describe('curve', () => {
  it('adds up ramps and holds', () => {
    const c = curve([{ rate: 100, target: 120, hold: 30 }])
    expect(c.heating).toBeCloseTo(1.5)
    expect(c.peak).toBe(120)
  })
  it('cools to a safe unloading temperature', () => {
    const c = curve(PROGRAMS.cone6.segments)
    expect(c.points.at(-1)!.temp).toBeCloseTo(60)
    expect(c.total).toBeGreaterThan(c.heating)
  })
})
