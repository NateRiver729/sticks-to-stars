// Petroleum: what crude oil is made of and what a refinery gets from it.
// Each region's crude is a real benchmark grade, with approximate straight-run yields by boiling
// range: gas and LPG (below 30 °C), naphtha and kerosene, the light fuels (30–250 °C), gas oil
// or diesel (250–350 °C), and the residue (above 350 °C). API gravity and sulfur are from
// published assays, rounded (Speight, The Chemistry and Technology of Petroleum, 5th ed., 2014;
// producers' assay sheets). Specific gravity = 141.5 / (API + 131.5).
// Cracking: thermal (Burton, 1913) turns about a third of gas oil into gasoline; catalytic
// (Houdry, 1937; fluid catalytic cracking, 1942) about half or more (Gary & Handwerk, Petroleum
// Refining, 5th ed., 2007). Lower heating values: methane 50.0, gasoline 43.4, diesel 42.6, heavy
// fuel oil 40.4 MJ/kg (Engineering Toolbox / IEA).

export interface Cuts { gas: number; fuel: number; diesel: number; fueloil: number }
export interface Crude { id: string; name: string; api: number; sulfur: number; cuts: Cuts; note: string }
export const CRUDES: Record<string, Crude> = {
  wti: { id: "wti", name: "West Texas Intermediate", api: 39.6, sulfur: 0.24, cuts: { gas: 0.03, fuel: 0.45, diesel: 0.30, fueloil: 0.22 }, note: "Light and sweet: lots of gasoline, little sulfur." },
  brent: { id: "brent", name: "Brent (North Sea)", api: 38.3, sulfur: 0.37, cuts: { gas: 0.025, fuel: 0.40, diesel: 0.30, fueloil: 0.275 }, note: "The world's price benchmark." },
  arab: { id: "arab", name: "Arab Light", api: 33.4, sulfur: 1.8, cuts: { gas: 0.02, fuel: 0.35, diesel: 0.28, fueloil: 0.35 }, note: "Medium and sour: more residue, and sulfur to take out." },
  suez: { id: "suez", name: "Gulf of Suez blend", api: 30.4, sulfur: 1.6, cuts: { gas: 0.02, fuel: 0.31, diesel: 0.27, fueloil: 0.40 }, note: "Egypt's medium sour crude." },
  urals: { id: "urals", name: "Urals", api: 31.7, sulfur: 1.35, cuts: { gas: 0.02, fuel: 0.32, diesel: 0.28, fueloil: 0.38 }, note: "Medium sour, from western Siberia and the Volga." },
  minas: { id: "minas", name: "Minas (Sumatra)", api: 35.0, sulfur: 0.08, cuts: { gas: 0.01, fuel: 0.24, diesel: 0.30, fueloil: 0.45 }, note: "Waxy and almost sulfur-free: solid at room temperature." },
  albert: { id: "albert", name: "Lake Albert (Uganda)", api: 32.0, sulfur: 0.15, cuts: { gas: 0.01, fuel: 0.22, diesel: 0.29, fueloil: 0.48 }, note: "Very waxy: the pipeline to the coast has to be heated." },
  oriente: { id: "oriente", name: "Oriente (Ecuador)", api: 24.0, sulfur: 1.5, cuts: { gas: 0.01, fuel: 0.24, diesel: 0.24, fueloil: 0.51 }, note: "Heavy and sour, from the Amazon basin." },
  gippsland: { id: "gippsland", name: "Gippsland (Bass Strait)", api: 47.0, sulfur: 0.1, cuts: { gas: 0.05, fuel: 0.55, diesel: 0.27, fueloil: 0.13 }, note: "Very light: most of it is light fuel already." },
};
/** the crude found near each starting place */
export const LOCATION_CRUDE: Record<string, string> = { plains: "wti", thames: "brent", aegean: "arab", nile: "suez", taiga: "urals", kyoto: "minas", rift: "albert", amazon: "oriente", andes: "oriente", outback: "gippsland" };
export const REF_CRUDE = CRUDES.brent;
export function specificGravity(api: number) { return 141.5 / (api + 131.5); }
/** heating values, MJ/kg (lower) */
export const PETRO_MJ = { gas: 50.0, fuel: 43.4, diesel: 42.6, fueloil: 40.4 };
/** associated gas from an oil well: about 500 cubic feet per barrel, kg of gas per kg of oil */
export const GAS_OIL_RATIO = 0.075;
