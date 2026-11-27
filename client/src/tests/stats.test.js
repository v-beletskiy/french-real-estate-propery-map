import test from "node:test";
import assert from "node:assert/strict";

import {
  collectFinitePrices,
  collectZipcodePrices,
  getFeaturePrice,
  getMedianArea,
  getStatsByFilter,
} from "../stats.js";

const stats = {
  all: {
    median_price: 300000,
    median_price_sqm: 5000,
    percentile_25_price: 220000,
    percentile_75_price: 430000,
    properties_count: 42,
  },
  rooms: {
    "1": { median_price: 120000, median_price_sqm: 6000 },
    "2": { median_price: 180000, median_price_sqm: 5000 },
    "5+": { median_price: 900000, median_price_sqm: 7500 },
  },
};

test("getStatsByFilter maps bedroom filters to room keys", () => {
  assert.equal(getStatsByFilter(stats, "all"), stats.all);
  assert.equal(getStatsByFilter(stats, "studio"), stats.rooms["1"]);
  assert.equal(getStatsByFilter(stats, "1"), stats.rooms["2"]);
  assert.equal(getStatsByFilter(stats, "4+"), stats.rooms["5+"]);
});

test("getMedianArea derives area from median price and sqm price", () => {
  assert.equal(getMedianArea(stats.all), 60);
});

test("getFeaturePrice prefers filtered stats and falls back to all stats", () => {
  assert.equal(getFeaturePrice({ stats }, "1"), 5000);
  assert.equal(getFeaturePrice({ stats }, "3"), 5000);
});

test("collectFinitePrices and collectZipcodePrices filter invalid values", () => {
  const features = [
    { properties: { stats: { all: { median_price_sqm: 1000 } } } },
    { properties: { stats: { all: { median_price_sqm: 2000 } } } },
    { properties: { stats: { all: null } } },
    { properties: { stats: { all: { median_price_sqm: Number.NaN } } } },
  ];

  assert.deepEqual(collectFinitePrices(features), [1000, 2000]);
  assert.deepEqual(collectZipcodePrices(features), [1000, 2000]);
});
