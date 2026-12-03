// Real crops for the first farms, and what the soil under them gives.
// Base temperatures, growing degree-days and frost limits: FAO Ecocrop; Miller et al., "Using growing
// degree days to predict plant stages" (Montana State Univ. MT200103, 2001). Pre-modern yields: Reynolds,
// Butser Ancient Farm experiments (emmer and spelt 1.5–2.5 t/ha); Campbell, English Seigniorial
// Agriculture 1250–1450 (2000): wheat 0.7–1.1 t/ha, barley 0.9–1.3, peas 0.6–0.9. Food values: USDA
// FoodData Central (emmer/farro, pearled barley, whole rye, dry split peas). Nutrients taken off in
// the grain: IPNI "Nutrient removal by crops" (N, P and K in kg per tonne of grain, as elements).
import type { ResourceId } from "./types";

export interface Crop {
  id: string;
  name: string;
  /** what the harvest goes into */
  res: ResourceId;
  requires: string;
  /** growth stops below this daily mean, °C */
  baseC: number;
  /** degree-days above base from sowing to ripe grain */
  gdd: number;
  /** a hard frost below this (°C, air) kills the young crop */
  killC: number;
  /** sow only once the daily mean is at least this warm, °C */
  sowC: number;
  /** good pre-modern harvest on good soil, tonnes per hectare */
  yield: number;
  /** seed sown per hectare, kg */
  seed: number;
  /** nutrients the crop needs for a full harvest, kg per hectare */
  need: { n: number; p: number; k: number };
  /** nutrients carried off in a tonne of grain, kg */
  removal: { n: number; p: number; k: number };
  /** nitrogen the crop leaves behind, kg/ha (peas and beans fix it from the air) */
  fixes?: number;
  /** soil pH it grows well in */
  ph: [number, number];
  kcalPerKg: number;
  proteinPct: number;
  facts: string;
}

export const CROPS: Crop[] = [
  { id: "emmer", name: "Emmer wheat", res: "grain", requires: "farming", baseC: 0, gdd: 1750, killC: -12, sowC: 6, yield: 1.4, seed: 150, need: { n: 70, p: 12, k: 45 }, removal: { n: 23, p: 3.9, k: 4.6 }, ph: [6.0, 7.5], kcalPerKg: 3380, proteinPct: 14.7, facts: "One of the first crops ever farmed, about 10,500 years ago in the Fertile Crescent. A hulled wheat: the husk has to be pounded off before it can be ground." },
  { id: "barley", name: "Barley", res: "grain", requires: "farming", baseC: 0, gdd: 1450, killC: -9, sowC: 5, yield: 1.5, seed: 140, need: { n: 60, p: 11, k: 45 }, removal: { n: 18, p: 3.5, k: 5 }, ph: [6.0, 8.3], kcalPerKg: 3540, proteinPct: 12.5, facts: "Ripens faster than wheat and copes with poor, salty or chalky ground. The first beer was barley." },
  { id: "rye", name: "Rye", res: "grain", requires: "farming", baseC: 0, gdd: 1600, killC: -25, sowC: 4, yield: 1.1, seed: 140, need: { n: 50, p: 9, k: 40 }, removal: { n: 19, p: 3.5, k: 5 }, ph: [5.0, 7.0], kcalPerKg: 3380, proteinPct: 10.3, facts: "Started as a weed in wheat fields and became a crop where wheat struggles: sour granite soils and hard winters. Grows on soils too acid for any other grain." },
  { id: "pea", name: "Field peas", res: "pulses", requires: "farming", baseC: 5, gdd: 1000, killC: -5, sowC: 8, yield: 0.9, seed: 180, need: { n: 0, p: 10, k: 50 }, removal: { n: 36, p: 3.9, k: 10 }, fixes: 60, ph: [6.0, 7.5], kcalPerKg: 3410, proteinPct: 24.5, facts: "Bacteria in nodules on the roots turn nitrogen from the air into fertiliser, so peas feed the next crop. Twice the protein of grain." },
];
export const CROP = Object.fromEntries(CROPS.map((c) => [c.id, c])) as Record<string, Crop>;

/** One field on the map is this many hectares. */
export const FIELD_HA = 4;
/** Hand tillage and sowing, worker-minutes per hectare (hoe and digging stick: about 100 hours a hectare). */
export const TILL_WORK = 1500;
/** Reaping with sickles, worker-minutes per hectare (about 40 hours a hectare). */
export const REAP_WORK = 600;

/** What each rock gives the soil above it: pH, and plant-available N, P and K in kg/ha each season.
 * pH follows the parent rock (acid over granite, alkaline over limestone); P from apatite in basalt;
 * K from feldspar and mica (Brady & Weil, The Nature and Properties of Soils, 15th ed., 2017). */
export const SOIL: Record<string, { ph: number; n: number; p: number; k: number }> = {
  granite: { ph: 5.4, n: 45, p: 9, k: 120 },
  gneiss: { ph: 5.8, n: 50, p: 10, k: 110 },
  basalt: { ph: 6.6, n: 70, p: 24, k: 60 },
  limestone: { ph: 7.9, n: 60, p: 12, k: 40 },
  marble: { ph: 8.0, n: 50, p: 10, k: 30 },
  sandstone: { ph: 6.0, n: 40, p: 8, k: 45 },
  shale: { ph: 6.5, n: 65, p: 15, k: 100 },
  slate: { ph: 5.9, n: 55, p: 12, k: 90 },
  alluvium: { ph: 6.9, n: 90, p: 22, k: 95 },
};

/** Food values for everything people eat. Units of the food resource are 10 g of mixed fresh food (about 115 kcal). */
export const KCAL_PER_DAY = 2000;
export const EDIBLE: Partial<Record<ResourceId, { kcal: number; protein: number; fresh: boolean }>> = {
  food: { kcal: 11.5, protein: 0.5, fresh: true },
  grain: { kcal: 3400, protein: 130, fresh: false },
  pulses: { kcal: 3410, protein: 245, fresh: false },
  milk: { kcal: 640, protein: 33, fresh: true },
};
