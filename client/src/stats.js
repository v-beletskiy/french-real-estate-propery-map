export const ROOM_FILTER_MAP = {
  all: "all",
  studio: "1",
  "1": "2",
  "2": "3",
  "3": "4",
  "4+": "5+",
};

export function getStatsByFilter(stats, filter) {
  if (!stats) return null;
  if (filter === "all") return stats.all;
  const roomKey = ROOM_FILTER_MAP[filter] || filter;
  return stats.rooms?.[roomKey] ?? null;
}

export function getMedianArea(stats) {
  if (!stats) return null;
  const medianAreaValue =
    stats.median_price_sqm > 0
      ? Math.round(stats.median_price / stats.median_price_sqm)
      : null;
  return Number.isFinite(medianAreaValue) ? medianAreaValue : null;
}

export function getFeaturePrice(properties, filter) {
  const filteredStats = getStatsByFilter(properties.stats, filter);
  return filteredStats?.median_price_sqm || properties.stats?.all?.median_price_sqm;
}

export function collectFinitePrices(features) {
  return features
    .map((feature) => feature?.properties?.stats?.all?.median_price_sqm)
    .filter(Number.isFinite);
}

export function collectZipcodePrices(features) {
  return features
    .filter((feature) => feature?.properties?.stats?.all !== null)
    .map((feature) => feature.properties.stats.all.median_price_sqm)
    .filter(Number.isFinite);
}
