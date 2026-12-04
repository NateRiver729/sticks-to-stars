// v0.107: space stations. A crew in orbit lives on what the rockets bring up. Each person uses about 0.84 kg of
// oxygen, 1.8 kg of packaged food and 3.5 kg of drinking and food water a day (NASA's ISS planning figures, BVAD,
// NASA/TP-2015-218570). Recycling cuts the water bill: Skylab and Mir's first years recycled almost nothing; the ISS
// Water Recovery System (2008) gets back about 90% of urine and condensate, 98% since 2023. Plants grown aboard give
// some food and oxygen back. A cargo ship (Progress, about 2.4 tonnes) brings water, food and air, and fires its
// engine to boost the station, which at 400 km sinks a couple of kilometres a month and lasts about a year unboosted.
// Science: the ISS crews put in about 35 research hours a week each; more lab modules mean more of it.
import { orbitLife } from "./orbit";

/** daily use per crew member, kg */
export const PER_DAY = { o2: 0.84, food: 1.8, water: 3.5 };
/** kg of consumables a station starts with, and that a cargo ship brings */
export const CORE_STORE = 1000;
export const CARGO_KG = 2400;
/** the station's orbit, km */
export const STATION_ALT = 400;
/** a crew comes home after this many days aboard (an ISS expedition is about six months) */
export const TOUR_DAYS = 180;
/** an orbit at 400 km takes about 92 minutes */
export const ORBIT_MIN = 92;
/** most modules a station can be built up to (the ISS has 16 pressurised modules) */
export const MAX_MODULES = 16;
/** knowledge a crew member earns a day aboard, before extra labs */
export const SCIENCE_DAY = 6;

export interface Station { modules: number; crew: { name: string; t: number; /** v0.115: % of hip bone mineral lost aboard */ bone?: number }[]; kg: number; life: number; since: number; days?: number; /** v0.114: the crew is in the storm shelter until this game minute */ shelterUntil?: number }

/** kg of supplies one person uses a day, with what the colony knows about recycling */
export function useKg(has: (t: string) => boolean) {
  const water = PER_DAY.water * (has("closed_loop_water") ? 0.1 : has("life_support") ? 0.5 : 1);
  const grown = has("bioregenerative") ? 0.25 : 0;
  return PER_DAY.o2 * (1 - 2 * grown) + PER_DAY.food * (1 - grown) + water;
}
/** how many people the station holds: a core for three, and more room with each module, up to seven */
export const berths = (modules: number) => Math.min(7, 2 + modules);
/** knowledge a day for the whole crew */
export const scienceDay = (s: Station) => s.crew.length * SCIENCE_DAY * (1 + 0.15 * (s.modules - 1));
/** years of orbit left after a full boost */
export const boostLife = () => orbitLife(STATION_ALT);
