# Saggar

A kiln loading and firing planner for shared pottery studios. Load the kiln to scale, plan the firing, and see when the pots will be safe to unload.

![The kiln loaded with glazed pots, next to the firing schedule](docs/kiln.png)

## What it does

- Draws the kiln in cross-section at one unit per centimetre, so what fits on screen fits on the shelf
- Packs a load for you, tallest pieces first
- Keeps raw and glazed work apart, and cone 6 clay out of a cone 10 firing
- Turns heating rates and holds into a curve, a switch-off time and an unloading time
- Follows each piece from raw clay to ready to collect, and logs past firings

Data is saved in the browser. There is no account or server. Cooling times are estimates: check the kiln's own temperature reading before opening it.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Built with React, TypeScript and Vite. The packing, firing rules and curve maths are in `src/model.ts`, separate from the interface and covered by tests.

## Licence

MIT
