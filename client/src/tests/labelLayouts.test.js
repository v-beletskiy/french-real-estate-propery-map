import test from "node:test";
import assert from "node:assert/strict";

import { FRENCH_REGION_CODES } from "../config.js";
import {
  getDepartmentLabelLayout,
  getRegionLabelLayout,
} from "../labelLayouts.js";

test("getRegionLabelLayout returns configured overrides", () => {
  assert.deepEqual(getRegionLabelLayout({ code: FRENCH_REGION_CODES.ILE_DE_FRANCE }), {
    pixelOffset: [0, -35],
    textAnchor: "middle",
  });
});

test("getDepartmentLabelLayout falls back outside departments view", () => {
  assert.deepEqual(
    getDepartmentLabelLayout({
      label: { code: "75" },
      currentView: "regions",
      selectedRegionCode: FRENCH_REGION_CODES.ILE_DE_FRANCE,
    }),
    {
      pixelOffset: [0, -15],
      textAnchor: "middle",
    },
  );
});

test("getDepartmentLabelLayout returns selected region override", () => {
  assert.deepEqual(
    getDepartmentLabelLayout({
      label: { code: "75" },
      currentView: "departments",
      selectedRegionCode: FRENCH_REGION_CODES.ILE_DE_FRANCE,
    }),
    {
      pixelOffset: [-10, -130],
      textAnchor: "start",
    },
  );
});
