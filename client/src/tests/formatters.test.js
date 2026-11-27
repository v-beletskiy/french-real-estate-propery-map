import test from "node:test";
import assert from "node:assert/strict";

import {
  formatCompactEuro,
  formatCount,
  formatLegendPriceRange,
  formatPricePerSquareMeter,
  formatStatsCompactEuro,
  formatStatsCount,
  formatStatsPricePerSquareMeter,
} from "../formatters.js";

test("formatCompactEuro returns dash for invalid values", () => {
  assert.equal(formatCompactEuro(Number.NaN), "—");
});

test("formatPricePerSquareMeter formats euro price per square meter", () => {
  assert.equal(formatPricePerSquareMeter(3210), "3 210 € / m²");
});

test("formatCount uses French grouping", () => {
  assert.equal(formatCount(1234567), "1 234 567");
});

test("formatLegendPriceRange rounds both thresholds", () => {
  assert.equal(formatLegendPriceRange(1040, 1989), "€1,050 - €2,000 / m²");
});

test("formatStatsCompactEuro uses euro prefix and compact US grouping", () => {
  assert.equal(formatStatsCompactEuro(167000), "€167K");
});

test("formatStatsPricePerSquareMeter uses euro prefix before grouped value", () => {
  assert.equal(formatStatsPricePerSquareMeter(2214), "€2,214 / m²");
});

test("formatStatsCount uses comma grouping", () => {
  assert.equal(formatStatsCount(59549), "59,549");
});
