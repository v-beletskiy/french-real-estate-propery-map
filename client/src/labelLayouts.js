import { DEFAULT_LABEL_PIXEL_OFFSET, FRENCH_REGION_CODES } from "./config.js";

export const REGION_LABEL_LAYOUTS = {
  [FRENCH_REGION_CODES.ILE_DE_FRANCE]: {
    pixelOffset: [0, -35],
    textAnchor: "middle",
  },
  [FRENCH_REGION_CODES.AUVERGNE_RHONE_ALPES]: {
    pixelOffset: [0, 0],
    textAnchor: "middle",
  },
  [FRENCH_REGION_CODES.BOURGOGNE_FRANCHE_COMTE]: {
    pixelOffset: [0, 20],
    textAnchor: "middle",
  },
  [FRENCH_REGION_CODES.NORMANDIE]: {
    pixelOffset: [0, -5],
    textAnchor: "middle",
  },
};

export const DEPARTMENT_LABEL_LAYOUTS = {
  [FRENCH_REGION_CODES.ILE_DE_FRANCE]: {
    75: { pixelOffset: [-10, -130], textAnchor: "start" },
    77: { pixelOffset: [0, -50], textAnchor: "start" },
    78: { pixelOffset: [-15, -50], textAnchor: "end" },
    91: { pixelOffset: [-10, -60], textAnchor: "middle" },
    92: { pixelOffset: [-5, -70], textAnchor: "end" },
    93: { pixelOffset: [20, -80], textAnchor: "start" },
    94: { pixelOffset: [-40, -70], textAnchor: "start" },
    95: { pixelOffset: [-40, -70], textAnchor: "end" },
  },
  [FRENCH_REGION_CODES.AUVERGNE_RHONE_ALPES]: {
    63: { pixelOffset: [0, 10], textAnchor: "middle" },
  },
  [FRENCH_REGION_CODES.OCCITANIE]: {
    66: { pixelOffset: [0, 0], textAnchor: "middle" },
  },
  [FRENCH_REGION_CODES.NOUVELLE_AQUITAINE]: {
    33: { pixelOffset: [0, -30], textAnchor: "middle" },
    64: { pixelOffset: [-10, 20], textAnchor: "middle" },
    86: { pixelOffset: [0, -25], textAnchor: "middle" },
  },
  [FRENCH_REGION_CODES.PAYS_DE_LA_LOIRE]: {
    72: { pixelOffset: [0, -35], textAnchor: "middle" },
  },
};

export function getRegionLabelLayout(label) {
  return (
    REGION_LABEL_LAYOUTS[label.code] || {
      pixelOffset: DEFAULT_LABEL_PIXEL_OFFSET,
      textAnchor: "middle",
    }
  );
}

export function getDepartmentLabelLayout({ label, currentView, selectedRegionCode }) {
  const regionDepartmentLayouts = DEPARTMENT_LABEL_LAYOUTS[selectedRegionCode];

  if (currentView !== "departments" || !regionDepartmentLayouts) {
    return {
      pixelOffset: DEFAULT_LABEL_PIXEL_OFFSET,
      textAnchor: "middle",
    };
  }

  return (
    regionDepartmentLayouts[label.code] || {
      pixelOffset: DEFAULT_LABEL_PIXEL_OFFSET,
      textAnchor: "middle",
    }
  );
}
