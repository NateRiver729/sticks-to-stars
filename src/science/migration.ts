// v0.133: herds on the move. Where the great herds migrate, they pass within reach of camp at the same season each
// year, and for a few days the hunting is the best of the year.
// - Taiga: wild reindeer (caribou) trek to the calving grounds in spring and back in autumn; the Porcupine herd's
//   round trip is over 2,000 km a year (Fancy et al., Canadian Journal of Zoology 1989).
// - Great Plains: bison drifted between summer and winter ranges in herds of thousands; travellers in the 1800s
//   described columns that took days to pass (Hornaday, The Extermination of the American Bison, 1889).
// - East Africa: about 1.3 million wildebeest with 200,000 zebra circle the Serengeti–Mara following the rains,
//   north in June and July, south again in November (Thirgood et al., Animal Conservation 2004).

export interface Migration { name: string; plural: string; windows: { start: number; days: number; dir: string }[] }
export const MIGRATION: Record<string, Migration> = {
  taiga: { name: "reindeer", plural: "reindeer", windows: [{ start: 110, days: 6, dir: "north to the calving grounds" }, { start: 270, days: 6, dir: "south to the winter forest" }] },
  plains: { name: "bison", plural: "bison", windows: [{ start: 130, days: 5, dir: "north onto the summer grass" }, { start: 290, days: 5, dir: "south to the winter range" }] },
  rift: { name: "wildebeest", plural: "wildebeest and zebra", windows: [{ start: 165, days: 7, dir: "north after the rains" }, { start: 315, days: 7, dir: "south as the short rains come" }] },
};
export const migrationOf = (loc?: string) => MIGRATION[loc ?? ""];
/** game trails the passing herd makes within reach, and how far out they pass, tiles */
export const HERD_TRAILS = 8, HERD_R = [18, 24] as const;
/** is a herd passing on this day of the year? the window it falls in, if so */
export function herdWindow(loc: string | undefined, doy: number) {
  const m = migrationOf(loc);
  return m?.windows.find((w) => doy >= w.start && doy < w.start + w.days);
}
