// Days, seasons and weather on Earth. In v0.05 the seasons change how the world looks and sounds;
// they start to matter for crops when farming arrives. Pure functions so tests can check them.

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"] as const;
export type Season = 0 | 1 | 2 | 3;
export type Weather = "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog";

export interface CalendarState { t: number; seed: number }

export interface Moment {
  day: number;
  /** 0 = midnight, 0.5 = noon */
  timeOfDay: number;
  season: Season;
  /** 0..1 through the current season */
  seasonProgress: number;
  /** 0..1 through the year, 0 = start of spring */
  yearFrac: number;
  year: number;
  /** fraction of the day the sun is up */
  daylight: number;
  sunrise: number;
  sunset: number;
  /** 0 = dark night, 1 = full day */
  light: number;
  weather: Weather;
  /** 0..1 how hard it is raining, snowing or foggy right now */
  intensity: number;
  /** air temperature in kelvin */
  kelvin: number;
}

const WEATHER: Record<Season, [Weather, number][]> = {
  0: [["clear", 0.45], ["cloudy", 0.25], ["rain", 0.25], ["fog", 0.05]],
  1: [["clear", 0.6], ["cloudy", 0.18], ["rain", 0.12], ["storm", 0.1]],
  2: [["clear", 0.35], ["cloudy", 0.3], ["rain", 0.25], ["fog", 0.1]],
  3: [["clear", 0.35], ["cloudy", 0.25], ["snow", 0.35], ["fog", 0.05]],
};
/** average daytime temperature for each season, °C, for a temperate climate */
const SEASON_C = [12, 23, 12, -2];

function hash(a: number, b: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const smooth = (e0: number, e1: number, x: number) => { const k = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };

export function weatherFor(seed: number, day: number, season: Season): Weather {
  const r = hash(seed, day);
  let acc = 0;
  for (const [w, p] of WEATHER[season]) { acc += p; if (r < acc) return w; }
  return "clear";
}

/** Where the calendar is, given seconds elapsed, seconds per day and days per season. */
export function moment(c: CalendarState, dayLen: number, daysPerSeason: number): Moment {
  const t = c.t + dayLen * 0.3; // a new game starts on a spring morning
  const day = Math.floor(t / dayLen);
  const timeOfDay = (t / dayLen) % 1;
  const dayInYear = day % (daysPerSeason * 4);
  const yearFrac = (dayInYear + timeOfDay) / (daysPerSeason * 4);
  const season = (Math.floor(dayInYear / daysPerSeason) % 4) as Season;
  const seasonProgress = ((dayInYear % daysPerSeason) + timeOfDay) / daysPerSeason;
  // longest day midway through summer, shortest midway through winter
  const daylight = 0.5 + 0.15 * Math.sin(2 * Math.PI * (yearFrac - 0.125));
  const sunrise = 0.5 - daylight / 2, sunset = 0.5 + daylight / 2;
  const tw = 0.035;
  const light = smooth(sunrise - tw, sunrise + tw, timeOfDay) * (1 - smooth(sunset - tw, sunset + tw, timeOfDay));
  const weather = weatherFor(c.seed, day, season);
  let intensity = 0;
  if (weather !== "clear" && weather !== "cloudy") {
    const a = 0.05 + hash(c.seed + 7, day) * 0.45, len = 0.2 + hash(c.seed + 13, day) * 0.45;
    const b = Math.min(1, a + len);
    intensity = smooth(a, a + 0.06, timeOfDay) * (1 - smooth(b - 0.06, b, timeOfDay));
    if (weather === "fog") intensity *= 1 - light * 0.6; // fog burns off in the day
  } else if (weather === "cloudy") intensity = 0.5;
  // temperature: the season, blended toward the next one, warmest mid-afternoon
  const next = ((season + 1) % 4) as Season;
  const baseC = SEASON_C[season] + (SEASON_C[next] - SEASON_C[season]) * smooth(0.5, 1, seasonProgress);
  const dayCurve = Math.cos(2 * Math.PI * (timeOfDay - 0.62));
  const cool = weather === "rain" || weather === "snow" || weather === "storm" ? 3 * intensity : 0;
  const kelvin = 273.15 + baseC + dayCurve * 5 - cool;
  return { day, timeOfDay, season, seasonProgress, yearFrac, year: Math.floor(day / (daysPerSeason * 4)), daylight, sunrise, sunset, light, weather, intensity, kelvin };
}

export function clockText(m: Moment) {
  const mins = Math.floor(m.timeOfDay * 24 * 60);
  const h = Math.floor(mins / 60), mm = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export const WEATHER_NAME: Record<Weather, string> = { clear: "Clear", cloudy: "Cloudy", rain: "Rain", storm: "Thunderstorm", snow: "Snow", fog: "Fog" };
