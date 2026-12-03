// The real chemistry behind each job. Every equation is checked for balance in tests.
export interface Process {
  id: string;
  name: string;
  /** balanced equation, formulas separated by " + " */
  equation: string;
  /** working temperature, °C */
  tempC: [number, number];
  /** jobs that do this */
  jobs: string[];
  facts: string;
  source: string;
}

export const PROCESSES: Process[] = [
  { id: "combustion", name: "Burning wood", equation: "C6H10O5 + 6 O2 -> 6 CO2 + 5 H2O", tempC: [600, 1100], jobs: ["thinker"], facts: "Cellulose (one unit shown) burns with oxygen into carbon dioxide and water vapour. A campfire runs at 600–900 °C.", source: "Wood Handbook (FPL-GTR-282), ch. 18" },
  { id: "photosynthesis", name: "Photosynthesis", equation: "6 CO2 + 6 H2O -> C6H12O6 + 6 O2", tempC: [5, 35], jobs: ["forager", "farmer", "woodcutter"], facts: "Plants build sugar from air and water using sunlight. Below about 5 °C most crops stop growing.", source: "Taiz & Zeiger, Plant Physiology (6th ed.)" },
  { id: "firing", name: "Firing clay", equation: "Al2Si2O5(OH)4 -> Al2Si2O7 + 2 H2O", tempC: [900, 1100], jobs: ["brickmaker"], facts: "Kaolinite loses its water at about 550 °C and becomes metakaolin. Above 900 °C the grains fuse into hard ceramic.", source: "Brick Industry Association, Technical Note 9" },
  { id: "bloomery", name: "Bloomery smelting", equation: "Fe2O3 + 3 CO -> 2 Fe + 3 CO2", tempC: [1100, 1250], jobs: ["smelter"], facts: "Charcoal burns to carbon monoxide, which pulls the oxygen out of iron ore. The iron never melts; it gathers as a spongy bloom.", source: "Pleiner, Iron in Archaeology: The European Bloomery Smelters (2000)" },
  { id: "charcoal", name: "Coke and carbon monoxide", equation: "2 C + O2 -> 2 CO", tempC: [900, 1600], jobs: ["smelter", "steelworker"], facts: "With too little air, carbon burns to carbon monoxide, the gas that does the work in every iron furnace.", source: "CRC Handbook of Chemistry and Physics" },
  { id: "steelmaking", name: "Steelmaking", equation: "Fe3O4 + 4 C -> 3 Fe + 4 CO", tempC: [1500, 1650], jobs: ["steelworker"], facts: "Carbon reduces the ore and some of it dissolves in the molten iron. Steel melts at about 1,450–1,520 °C depending on its carbon.", source: "ASM Handbook, Vol. 1" },
  { id: "distillation", name: "Cracking crude oil", equation: "C16H34 -> C8H18 + C8H16", tempC: [450, 550], jobs: ["refiner"], facts: "Big hydrocarbon molecules are split into smaller ones for fuel (octane) and plastics (octene and ethylene).", source: "Speight, The Chemistry and Technology of Petroleum" },
  { id: "polymerisation", name: "Making polyethylene", equation: "100 C2H4 -> C200H400", tempC: [80, 300], jobs: ["refiner"], facts: "Ethylene molecules link into long chains. Real chains are thousands of units long.", source: "PlasticsEurope" },
  { id: "silicon", name: "Refining silicon", equation: "SiO2 + 2 C -> Si + 2 CO", tempC: [1900, 2100], jobs: ["engineer"], facts: "Quartz is reduced with carbon in an electric arc furnace, then purified to 99.9999999% for chips.", source: "SEMI; Ullmann's Encyclopedia of Industrial Chemistry (Silicon)" },
  { id: "kerosene", name: "Burning rocket fuel", equation: "2 C12H26 + 37 O2 -> 24 CO2 + 26 H2O", tempC: [3300, 3600], jobs: ["rocketeer"], facts: "Kerosene (dodecane shown) and liquid oxygen burn at about 3,400 °C in a rocket engine.", source: "Sutton & Biblarz, Rocket Propulsion Elements (9th ed.)" },
  { id: "mre", name: "Oxygen from regolith", equation: "FeTiO3 + H2 -> Fe + TiO2 + H2O", tempC: [900, 1050], jobs: ["o2tech"], facts: "Hydrogen strips oxygen from ilmenite as water, which is split again to give oxygen. Tested with real Apollo samples.", source: "Allen et al., J. Geophys. Res. 101 (1996) 26085" },
  { id: "electrolysis", name: "Splitting water", equation: "2 H2O -> 2 H2 + O2", tempC: [20, 80], jobs: ["o2tech", "watertech"], facts: "An electric current splits water into hydrogen and oxygen. This is how the ISS makes most of its oxygen.", source: "NASA, ISS Oxygen Generation System" },
  { id: "lime_burning", name: "Burning lime", equation: "CaCO3 -> CaO + CO2", tempC: [850, 1000], jobs: ["limeburner"], facts: "Heat drives carbon dioxide out of calcite, leaving quicklime. A traditional kiln burned about as much wood as it made lime.", source: "Boynton, Chemistry and Technology of Lime and Limestone (1980)" },
  { id: "lime_setting", name: "Lime mortar setting", equation: "Ca(OH)2 + CO2 -> CaCO3 + H2O", tempC: [0, 40], jobs: ["builder"], facts: "Slaked lime in a wall slowly takes carbon dioxide back from the air and turns into calcite again. Thick Roman walls are still carbonating.", source: "Lawrence et al., Cement and Concrete Research 36 (2006)" },
  { id: "clinkering", name: "Making cement clinker", equation: "3 CaCO3 + SiO2 -> Ca3SiO5 + 3 CO2", tempC: [1400, 1500], jobs: ["limeburner"], facts: "Lime and silica from the clay fuse into alite, the mineral that gives concrete its early strength.", source: "Taylor, Cement Chemistry (2nd ed., 1997)" },
  { id: "charcoal_making", name: "Making charcoal", equation: "C6H10O5 -> 6 C + 5 H2O", tempC: [300, 500], jobs: ["collier"], facts: "Heated without enough air to burn, wood gives off its water and tars and leaves carbon behind (cellulose shown, idealised). Real clamps yield 20–25% of the wood's mass.", source: "FAO Forestry Paper 41 (1987); Antal & Grønli, Ind. Eng. Chem. Res. 42 (2003)" },
  { id: "copper_smelting", name: "Smelting copper", equation: "Cu2CO3(OH)2 + C -> 2 Cu + 2 CO2 + H2O", tempC: [1100, 1200], jobs: ["smelter"], facts: "Malachite gives off water and carbon dioxide, and charcoal takes the oxygen from the copper oxide left behind. Copper melts at 1,085 °C, so a charcoal furnace can run it out liquid.", source: "Craddock, Early Metal Mining and Production (1995)" },
  { id: "tin_smelting", name: "Smelting tin", equation: "SnO2 + 2 C -> Sn + 2 CO", tempC: [1000, 1150], jobs: ["smelter"], facts: "Cassiterite is reduced by carbon. Tin melts at 232 °C and pools at the bottom of the furnace.", source: "Penhallurick, Tin in Antiquity (1986)" },
  { id: "lead_roasting", name: "Roasting galena", equation: "2 PbS + 3 O2 -> 2 PbO + 2 SO2", tempC: [600, 800], jobs: ["smelter"], facts: "Heating lead sulphide in air burns off the sulphur as choking sulphur dioxide and leaves lead oxide.", source: "Tylecote, A History of Metallurgy (2nd ed., 1992)" },
  { id: "lead_reduction", name: "Reducing lead", equation: "PbO + C -> Pb + CO", tempC: [700, 900], jobs: ["smelter"], facts: "Lead oxide gives up its oxygen to carbon easily. Lead melts at 327 °C, so even a wood fire can smelt it.", source: "Tylecote, A History of Metallurgy (2nd ed., 1992)" },
];

export const PROCESS = Object.fromEntries(PROCESSES.map((p) => [p.id, p])) as Record<string, Process>;
