// Water: what a hand-dug well gives in each kind of rock, how much the soil holds for crops,
// and how often people fall sick from dirty water.
// Well depths and yields: Driscoll, Groundwater and Wells (2nd ed., 1986); British Geological Survey,
// "Groundwater in hard rock" and aquifer properties manual (Allen et al., 1997): unconsolidated sand
// and gravel and karst limestone are the best aquifers, crystalline rock the poorest.
// Soil water: available water capacity of the root zone, FAO Irrigation and Drainage Paper 56 (Allen
// et al., 1998); water use: about 0.15 mm a day per °C (a simplified Hargreaves estimate) for a crop
// in full growth. People: WHO, Guidelines for Drinking-water Quality (4th ed., 2017): 20 L per person
// a day covers drinking, cooking and basic washing.
import type { Rock } from "../science/rocks";

export interface Aquifer {
  /** depth to the water table, m */
  depth: number;
  /** a hand-dug well's steady yield, litres a day */
  yield: number;
  /** soil water the root zone can hold for plants, mm */
  awc: number;
  note: string;
}
export const AQUIFER: Record<string, Aquifer> = {
  alluvium: { depth: 4, yield: 6000, awc: 150, note: "River sand and gravel: water a few metres down, and plenty of it." },
  sandstone: { depth: 15, yield: 3500, awc: 60, note: "Porous rock that holds water like a sponge." },
  limestone: { depth: 25, yield: 4000, awc: 90, note: "Water runs through cracks widened by solution: deep, but generous when you hit a fissure." },
  marble: { depth: 20, yield: 2000, awc: 80, note: "Cracked marble holds some water in its joints." },
  basalt: { depth: 18, yield: 2000, awc: 110, note: "Water moves along cooling cracks between old lava flows." },
  shale: { depth: 12, yield: 700, awc: 120, note: "Tight mudrock: water seeps in slowly." },
  slate: { depth: 14, yield: 600, awc: 100, note: "Water only in fractures." },
  granite: { depth: 15, yield: 600, awc: 70, note: "Solid crystalline rock: only the weathered top and its cracks hold water." },
  gneiss: { depth: 15, yield: 600, awc: 80, note: "Crystalline rock with water only in fractures." },
};
export const aquiferOf = (r: Rock) => AQUIFER[r.id] ?? AQUIFER.shale;

/** litres one person needs a day, drinking, cooking and washing */
export const WATER_PER_PERSON = 20;
/** Bouts of dysentery per person per day drinking untreated surface water in a small settlement,
 * before crowding and heat (a few episodes a person a year: WHO diarrhoeal disease estimates). */
export const SICK_RATE = 0.004;
/** how long a bout lasts, game minutes, and the health it costs a day */
export const SICK_MIN = 3 * 1440, SICK_SPAN = 3 * 1440, SICK_HURT_PER_DAY = 7;
/** fields this close to a river or lake can be watered by ditches */
export const DITCH_RANGE = 10;
