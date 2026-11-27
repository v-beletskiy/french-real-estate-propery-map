function formatCurrency(value, options = {}) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    ...options,
  }).format(value);
}

function formatLegendCurrency(value) {
  return `€${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value)}`;
}

function formatUsdStyleNumber(value, options = {}) {
  return new Intl.NumberFormat("en-US", options).format(value);
}

export function formatCompactEuro(value) {
  if (!Number.isFinite(value)) return "—";

  return formatCurrency(value, {
    notation: "compact",
    maximumFractionDigits: value >= 1000000 ? 1 : 0,
  });
}

export function formatPricePerSquareMeter(value) {
  if (!Number.isFinite(value)) return "—";

  return `${formatCurrency(value, { maximumFractionDigits: 0 })} / m²`;
}

export function formatStatsCompactEuro(value) {
  if (!Number.isFinite(value)) return "—";

  return `€${formatUsdStyleNumber(value, {
    notation: "compact",
    maximumFractionDigits: value >= 1000000 ? 1 : 0,
  })}`;
}

export function formatStatsPricePerSquareMeter(value) {
  if (!Number.isFinite(value)) return "—";

  return `€${formatUsdStyleNumber(value, { maximumFractionDigits: 0 })} / m²`;
}

export function formatCount(value) {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatStatsCount(value) {
  if (!Number.isFinite(value)) return "—";

  return formatUsdStyleNumber(value, { maximumFractionDigits: 0 });
}

export function formatLegendPriceRange(minPrice, maxPrice) {
  const roundedMin = Math.round(minPrice / 50) * 50;
  const roundedMax = Math.round(maxPrice / 50) * 50;
  return `${formatLegendCurrency(roundedMin)} - ${formatLegendCurrency(roundedMax)} / m²`;
}
