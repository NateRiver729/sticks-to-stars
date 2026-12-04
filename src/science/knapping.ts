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
/** v0.126: the toolstone matters too. Fine flint or obsidian (q = 1) holds its edge; coarse quartzite or basalt
 *  (q near 0.3) dulls about twice as fast, so it wears through twice the stone */
export const stoneWear = (q = 0.5) => 1 / (0.5 + 0.5 * Math.max(0, Math.min(1, q)));
/** kilograms of stone each person knaps away in a day (0 once iron tools take over) */
export function stonePerDay(has: (t: string) => boolean, q?: number) {
  if (!has("stone_tools") || has("metal_tools")) return 0;
  return (EDGE_M_DAY / edgePerKg(has)) * stoneWear(q);
}
/** v0.146: metres of working edge in a kilogram of finished, retouched tools from the knapping floor */
export const TOOL_EDGE_M_KG = 2;
/** kg of finished stone tools each person wears out in a day (0 once iron tools take over) */
export function toolWearPerDay(has: (t: string) => boolean, q?: number) {
  if (!has("stone_tools") || has("metal_tools")) return 0;
  return (EDGE_M_DAY / TOOL_EDGE_M_KG) * stoneWear(q);
}
/** v0.147: kg of hafted axe a woodcutter wears out or breaks in a day of felling */
export const AXE_KG_DAY = 0.05;
/** v0.147: kg of points a hunter loses or breaks in a day (about four a day at 5 g) */
export const POINT_KG_DAY = 0.02;
/** v0.147: a woodcutter with only a hand-held edge where hafted axes are known: no leverage */
export const NO_AXE = 0.8;
/** v0.147: a hunter with darts or arrows but nothing to tip them with: fire-hardened wood only */
export const NO_POINTS = 0.65;
/** v0.146: how many blanks a core gives against middling stone: fine flint breaks true, coarse stone shatters */
export const blankYield = (q = 0.5) => (0.6 + 0.4 * Math.max(0, Math.min(1, q))) / 0.8;
/** share of the working day spent knapping; worn edges (no stone to hand) take longer to work with */
export function knapShare(has: (t: string) => boolean, awakeH: number, short = false, q?: number) {
  const kg = stonePerDay(has, q);
  return Math.min(0.1, (kg * KNAP_MIN_KG) / (awakeH * 60) * (short ? 3 : 1));
}
