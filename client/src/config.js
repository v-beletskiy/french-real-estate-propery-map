export const INITIAL_VIEW_STATE = {
  latitude: 46.603354,
  longitude: 1.888334,
  zoom: 5.65,
  pitch: 35,
  bearing: 0,
};

export const FRANCE_MAX_BOUNDS = [
  [-10.5, 39.0],
  [13.5, 53.5],
];

export const DESKTOP_ONLY_MIN_WIDTH = 1024;

export const DATA_URLS = {
  tiles: new URL("../tiles.json", import.meta.url).toString(),
  regions: new URL("../regions.json", import.meta.url).toString(),
  departmentsBase: new URL("../departments", import.meta.url).toString(),
};

export const CHARACTER_SET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸàâäçéèêëîïôöùûüÿŒœÆæ-'’ ";

export const MATERIAL_ELEMENT_LIGHTING_CONFIG = {
  ambient: 0.35,
  diffuse: 0.32,
  shininess: 9,
  specularColor: [255, 240, 188],
};

export const MAP_COLOR_PALETTE = {
  light: "#f8f2c4",
  dark: "#ab6001",
  renderedWithLightingLight: "#E7E5B7",
  renderedWithLightingDark: "#CDA565",
};

export const MAJOR_CITIES = [
  { name: "Paris", position: [2.3522, 48.8566] },
  { name: "Lyon", position: [4.8357, 45.764] },
  { name: "Marseille", position: [5.3698, 43.2965] },
  { name: "Lille", position: [3.0573, 50.6292] },
  { name: "Strasbourg", position: [7.7521, 48.5734] },
  { name: "Nantes", position: [-1.5536, 47.2184] },
  { name: "Bordeaux", position: [-0.5792, 44.8378] },
  { name: "Toulouse", position: [1.4442, 43.6047] },
  { name: "Nice", position: [7.262, 43.7102] },
  { name: "Montpellier", position: [3.8767, 43.6108] },
  { name: "Rennes", position: [-1.6778, 48.1173] },
  { name: "Rouen", position: [1.0993, 49.4432] },
  { name: "Metz", position: [6.1844, 49.1193] },
  { name: "Nancy", position: [6.1844, 48.6921] },
  { name: "Amiens", position: [2.2951, 49.895] },
  { name: "Tours", position: [0.6848, 47.3941] },
  { name: "Dijon", position: [5.0415, 47.322] },
  { name: "Grenoble", position: [5.7245, 45.1885] },
  { name: "Cannes", position: [7.0174, 43.5528] },
  { name: "Limoges", position: [1.2578, 45.8336] },
  { name: "Brest", position: [-4.4861, 48.3904] },
  { name: "Orléans", position: [1.9093, 47.9029] },
  { name: "Reims", position: [4.0317, 49.2583] },
  { name: "Clermont-Ferrand", position: [3.087, 45.7772] },
  { name: "Perpignan", position: [2.8954, 42.6887] },
  { name: "Biarritz", position: [-1.5562, 43.4832] },
  { name: "Annecy", position: [6.1294, 45.8992] },
  { name: "Le Havre", position: [0.1079, 49.4944] },
  { name: "Le Mans", position: [0.1996, 48.0061] },
  { name: "Saint-Étienne", position: [4.3872, 45.4397] },
  { name: "Aix-en-Provence", position: [5.4474, 43.5297] },
  { name: "Nîmes", position: [4.3601, 43.8367] },
  { name: "Avignon", position: [4.8055, 43.9493] },
  { name: "Besançon", position: [6.0241, 47.2378] },
  { name: "Poitiers", position: [0.3404, 46.5802] },
  { name: "La Rochelle", position: [-1.1511, 46.1591] },
  { name: "Pau", position: [-0.3708, 43.2951] },
];

export const DEFAULT_LABEL_PIXEL_OFFSET = [0, -15];

export const FRENCH_REGION_CODES = {
  ILE_DE_FRANCE: "11",
  PAYS_DE_LA_LOIRE: "52",
  AUVERGNE_RHONE_ALPES: "84",
  BOURGOGNE_FRANCHE_COMTE: "27",
  NORMANDIE: "28",
  NOUVELLE_AQUITAINE: "75",
  OCCITANIE: "76",
};

export const STATS_PANEL_TRANSITION_MS = 180;
