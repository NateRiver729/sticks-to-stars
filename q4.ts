import { play } from "./tests/bot";
const seed = Number(process.argv[2] ?? 2);
const r = play(seed, 27*3600, undefined, 1);
console.log(seed,"won",r.g.s.won,r.minutes.toFixed(0),Object.keys(r.g.s.techs).length, r.g.s.loc);
