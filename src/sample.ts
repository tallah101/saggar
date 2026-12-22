import type { Piece } from './model'

export const GLAZES: Record<string, { label: string; hex: string }> = {
  celadon: { label: 'Celadon', hex: '#8fc0a9' },
  cobalt: { label: 'Cobalt', hex: '#4a6be0' },
  yolk: { label: 'Yolk', hex: '#f3bd2e' },
  chun: { label: 'Chun blue', hex: '#a9cdea' },
  peach: { label: 'Peach bloom', hex: '#f09aa6' },
  tenmoku: { label: 'Tenmoku', hex: '#7a4032' },
  white: { label: 'Tin white', hex: '#f6f5ee' },
}

type Row = [string, string, Piece['shape'], number, number, 6 | 10, string, Piece['stage']]
const rows: Row[] = [
  ['Ramen bowl', 'Ines', 'bowl', 19, 9, 6, 'cobalt', 'glazed'],
  ['Ramen bowl', 'Ines', 'bowl', 19, 9, 6, 'yolk', 'glazed'],
  ['Tall stem vase', 'Haruto', 'vase', 14, 29, 6, 'celadon', 'glazed'],
  ['Breakfast mug', 'Zara', 'mug', 12, 10, 6, 'peach', 'glazed'],
  ['Breakfast mug', 'Zara', 'mug', 12, 10, 6, 'white', 'glazed'],
  ['Milk jug', 'Tomas', 'jug', 15, 18, 6, 'chun', 'glazed'],
  ['Dinner plate', 'Amara', 'plate', 27, 3, 6, 'white', 'glazed'],
  ['Dinner plate', 'Amara', 'plate', 27, 3, 6, 'cobalt', 'glazed'],
  ['Fern planter', 'Bilal', 'planter', 22, 19, 6, 'yolk', 'glazed'],
  ['Bud vase', 'Haruto', 'vase', 8, 14, 6, 'peach', 'glazed'],
  ['Serving bowl', 'Zara', 'bowl', 30, 12, 6, 'celadon', 'glazed'],
  ['Tea bowl', 'Haruto', 'bowl', 12, 8, 10, 'tenmoku', 'glazed'],
  ['Tea bowl', 'Haruto', 'bowl', 12, 8, 10, 'celadon', 'glazed'],
  ['Storage jar', 'Tomas', 'planter', 20, 26, 10, 'tenmoku', 'glazed'],
  ['Wine jug', 'Ines', 'jug', 16, 24, 10, 'chun', 'glazed'],
  ['Moon vase', 'Amara', 'vase', 24, 26, 6, 'white', 'greenware'],
  ['Espresso cup', 'Bilal', 'mug', 8, 6, 6, 'cobalt', 'greenware'],
  ['Espresso cup', 'Bilal', 'mug', 8, 6, 6, 'yolk', 'greenware'],
  ['Side plate', 'Ines', 'plate', 20, 2.5, 6, 'peach', 'greenware'],
  ['Mixing bowl', 'Tomas', 'bowl', 28, 15, 10, 'celadon', 'greenware'],
]
export const SAMPLE: Piece[] = rows.map(([name, maker, shape, w, h, cone, glaze, stage], i) => ({
  id: `s${i}`, name, maker, shape, w, h, cone, glaze, stage,
}))
