// Biome "lab" (Labor): white floor tiles, teal walkway as path, a water basin
// as "water", lab benches, shelves, fume hood and safety shower as decorations,
// a big Erlenmeyer flask as landmark. 16×16 tiles, 32×32 landmark. Ground,
// path and water tiles have no outline. Node sprites are the shared node shapes.
import { sprite } from '../schema.js'

const ground0 = sprite('lab-ground-0', `
    4444444444444444
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4444444444444444
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
  `)

const ground1 = sprite('lab-ground-1', `
    4444444444444444
    4555555545555555
    4555555545555555
    4553335545555555
    4552225545555555
    4553335545555555
    4555555545555555
    4555555545555555
    4444444444444444
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
  `)

const ground2 = sprite('lab-ground-2', `
    4444444444444444
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4555555545555555
    4444444444444444
    4555555545555555
    4555555545555555
    45555555455cc555
    45555555455ccc55
    455555554555c555
    4555555545555555
    4555555545555555
  `)

const path = sprite('lab-path', `
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTtTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTtTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTtTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
    TTtTTTTTTTTTTTTT
    TTTTTTTTTTTTTTTT
  `)

const water = sprite('lab-water', `
    cccccccccccccccc
    ccBBBccccccccccc
    cccccccccccccccc
    cccccccccccccccc
    cccccccccBBBcccc
    cccccccccccccccc
    cccc55cccccccccc
    cccccccccccccccc
    cccccccccccccccc
    ccccccccccccBBBc
    cccccccccccccccc
    cccccccccccccccc
    cccccBBBcccccccc
    cccccccccccccccc
    ccccccccccc55ccc
    cccccccccccccccc
  `)

const flasks = sprite('lab-flasks', `
    ................
    ................
    ................
    ................
    .....00.........
    ....0c50........
    ....0cc0...00...
    ...0cccc0.0c50..
    ...0llll0.0cc0..
    ..0lGlllG00BB0..
    ..0000000.0000..
    .00000000000000.
    .0kkkkkkkkkkkk0.
    .0NNNNNNNNNNNN0.
    .00N0......0N00.
    ..000......000..
  `)

const shelf = sprite('lab-shelf', `
    ................
    ................
    .00000000000000.
    .0kkkkkkkkkkkk0.
    .0nn0nnnnnn0nn0.
    .0nRRnnGGnnYYn0.
    .0nRRnnGGnnYYn0.
    .0nrrnnggnnyyn0.
    .0kkkkkkkkkkkk0.
    .0nnnnnn0nnnnn0.
    .0nVVnnBBnnOOn0.
    .0nVVnnBBnnOOn0.
    .0nvvnnbbnnoon0.
    .0kkkkkkkkkkkk0.
    .00000000000000.
    .00..........00.
  `)

const hood = sprite('lab-hood', `
    ................
    ................
    ..000000000000..
    ..033333333330..
    ..022222222220..
    ..0cccccccccc0..
    ..0c5cccc00cc0..
    ..0c5cccc00cc0..
    ..0ccccc0ll0c0..
    ..0cccc0lGll00..
    ..000000000000..
    ..044444444440..
    ..033300003330..
    ..033305503330..
    ..033300003330..
    ..000000000000..
  `)

const shower = sprite('lab-shower', `
    ................
    .....000000.....
    ....0GllllG0....
    .....000000.....
    .......00.......
    .......0G0......
    .......0G0000...
    .......0GGGG0...
    .......0G0000...
    .......0G0.0Y0..
    .......0G00YY0..
    .......0G0.00...
    .......0G0......
    .....0000000....
    ....033333330...
    ....000000000...
  `)

const landmark = sprite('lab-landmark', `
    ................................
    ................................
    ................................
    ............00000000............
    ............03333330............
    ............00000000............
    .............05ccc0.............
    .............05ccc0.............
    .............05ccc0.............
    .............05ccc0.............
    .............05ccc0.............
    .............05ccc0.............
    .............05ccc0.............
    ............05ccccc0............
    ...........05ccccccc0...........
    ...........05ccccccc0...........
    ..........05ccccccccc0..........
    .........05ccccccccccc0.........
    .........05ccccccccccc0.........
    ........05ccccccccccccc0........
    .......05ccccccccccccccc0.......
    .......0lllllllllllllllg0.......
    ......0lGGGGGGGGGGGGGGGGg0......
    .....0lGGGGGGGGGGGGGG5GGGg0.....
    .....0lGGG5GGG0000GGGGGGGg0.....
    ....0lGGGGGGGG0NN0GGGGGGGGg0....
    ...0lGGGGGGGGG0NY0G5GGGGGGGg0...
    ...0lGGGGGGG5G0NN0GGGGGGGGGg0...
    ..0lGGGGGGGGGG0NN0GGGGGGGGGGg0..
    .000000000000000000000000000000.
    .003333333333333333333333333300.
    .000000000000000000000000000000.
  `)

const nodeOpen = sprite('lab-node-open', `
    ................
    ................
    ................
    ................
    ................
    .....000000.....
    ...0055YYYY00...
    ..05YYYYYYYYY0..
    .05YYYYYYYYYYY0.
    .0YYYYYYYYYYYY0.
    .0yYYYYYYYYYYy0.
    .0yyYYYYYYYYyy0.
    ..0yyyyyyyyyy0..
    ...00yyyyyy00...
    .....000000.....
    ................
  `)

const nodeDone = sprite('lab-node-done', `
    ................
    .......0........
    .......0RR0.....
    .......0RRR0....
    .......0RR0.....
    .....000000.....
    ...00cc0TTT00...
    ..0cTTT0TTTTT0..
    .0cTTTTTTTTTTT0.
    .0TTTTTTTTTTTT0.
    .0tTTTTTTTTTTt0.
    .0ttTTTTTTTTtt0.
    ..0tttttttttt0..
    ...00tttttt00...
    .....000000.....
    ................
  `)

const nodeLocked = sprite('lab-node-locked', `
    ................
    ................
    ................
    ................
    ................
    .....000000.....
    ...0044333300...
    ..043333333330..
    .04333333333330.
    .03333333333330.
    .02333333333320.
    .02233333333220.
    ..022222222220..
    ...0022222200...
    .....000000.....
    ................
  `)

export default {
  id: 'lab',
  name: 'Labor',
  background: '4', // page background (palette key; unique per biome)
  pathEdge: 't', // 1 px border drawn around the path
  tiles: {
    ground: [ground0, ground1, ground2],
    path,
    water,
    decorations: [flasks, shelf, hood, shower],
    landmark,
    node: { open: nodeOpen, done: nodeDone, locked: nodeLocked },
  },
}
