// v0.125: stone edges wear out. A flint edge dulls with use and has to be retouched or replaced, so a stone-tool
// people spend part of every day knapping, and use up stone doing it. How much edge a kilogram of flint gives
// depends on the method. Leroi-Gourhan (Le Geste et la Parole, 1964) put it at 10 cm for a pebble tool, 40 cm for
// a hand axe, 2 m for Levallois flakes and 6 to 20 m for blades. Experiments since (Dogandžić et al., PLoS ONE
// 2015; Muller and Clarkson, PLoS ONE 2016) found the later gains far smaller than that: blades give more edge
// per kilogram than flakes, but by tens of percent, not tenfold. We use the measured, modest steps. Iron holds an
// edge and is sharpened on a whetstone in minutes: knapping stops.

/** metres of working edge a person wears out in a day */
export const EDGE_M_DAY = 0.05;
/** minutes to knap a kilogram of stone into tools, cores and retouch */
export const KNAP_MIN_KG = 30;
/** metres of edge per kilogram of stone, by the best method known */
export function edgePerKg(has: (t: string) => boolean) {
  return has("blades") ? 2.5 : has("prepared_cores") ? 1.8 : has("hand_axes") ? 0.4 : 0.1;
}
/** kilograms of stone each person knaps away in a day (0 once iron tools take over) */
export function stonePerDay(has: (t: string) => boolean) {
  if (!has("stone_tools") || has("metal_tools")) return 0;
  return EDGE_M_DAY / edgePerKg(has);
}
/** share of the working day spent knapping; worn edges (no stone to hand) take longer to work with */
export function knapShare(has: (t: string) => boolean, awakeH: number, short = false) {
  const kg = stonePerDay(has);
  return Math.min(0.1, (kg * KNAP_MIN_KG) / (awakeH * 60) * (short ? 3 : 1));
}
