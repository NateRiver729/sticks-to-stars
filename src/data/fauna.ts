// v0.67–v0.68: the animals of each real starting place. `meat` scales what a hunter brings home, by the
// usable meat of the grazer against a red deer (~60 kg): a bison gives far more, a gazelle far less;
// hunters also take more small game where the big game is scarce, so the spread is softened.
export interface Fauna { grazer: string; grazerName: string; small: string; meat: number }
export const FAUNA: Record<string, Fauna> = {
  thames: { grazer: "deer", grazerName: "red deer", small: "hare", meat: 1 },
  aegean: { grazer: "goat", grazerName: "wild goat", small: "hare", meat: 1 },
  nile: { grazer: "gazelle", grazerName: "dorcas gazelle", small: "hare", meat: 0.8 },
  rift: { grazer: "zebra", grazerName: "zebra", small: "hare", meat: 1.15 },
  amazon: { grazer: "capybara", grazerName: "capybara", small: "agouti", meat: 0.9 },
  plains: { grazer: "bison", grazerName: "bison", small: "prairiedog", meat: 1.3 },
  kyoto: { grazer: "sika", grazerName: "sika deer", small: "hare", meat: 0.95 },
  andes: { grazer: "vicuna", grazerName: "vicuña", small: "viscacha", meat: 0.85 },
  outback: { grazer: "kangaroo", grazerName: "red kangaroo", small: "hare", meat: 1 },
  taiga: { grazer: "reindeer", grazerName: "reindeer", small: "snowhare", meat: 1.15 },
};
export const faunaOf = (loc?: string) => FAUNA[loc ?? ""] ?? FAUNA.thames;
