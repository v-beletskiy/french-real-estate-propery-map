export function getDomRefs(documentRef = document) {
  const statsMetricIds = [
    "stats-panel-median-area",
    "stats-panel-median-price",
    "stats-panel-median-price-sqm",
    "stats-panel-price-range",
    "stats-panel-properties",
  ];

  return {
    body: documentRef.body,
    appLoader: documentRef.getElementById("app-loader"),
    appError: documentRef.getElementById("app-error"),
    map: documentRef.getElementById("map"),
    statsPanel: documentRef.getElementById("stats-panel"),
    statsPanelToggle: documentRef.getElementById("stats-panel-toggle"),
    statsPanelName: documentRef.getElementById("stats-panel-name"),
    statsPanelType: documentRef.getElementById("stats-panel-type"),
    statsPanelFilter: documentRef.getElementById("stats-panel-filter"),
    statsMetricElements: Object.fromEntries(
      statsMetricIds.map((id) => [id, documentRef.getElementById(id)]),
    ),
    legendPanel: documentRef.getElementById("legend-panel"),
    legendPanelToggle: documentRef.getElementById("legend-panel-toggle"),
    legendColorElements: Array.from({ length: 5 }, (_, index) =>
      documentRef.getElementById(`legend-color-${index}`),
    ),
    legendPriceElements: Array.from({ length: 5 }, (_, index) =>
      documentRef.getElementById(`legend-price-${index}`),
    ),
    breadcrumbHome: documentRef.getElementById("breadcrumb-home"),
    breadcrumbSep1: documentRef.getElementById("breadcrumb-sep-1"),
    breadcrumbItem1: documentRef.getElementById("breadcrumb-item-1"),
    breadcrumbSep2: documentRef.getElementById("breadcrumb-sep-2"),
    breadcrumbItem2: documentRef.getElementById("breadcrumb-item-2"),
    breadcrumbSep3: documentRef.getElementById("breadcrumb-sep-3"),
    breadcrumbItem3: documentRef.getElementById("breadcrumb-item-3"),
    filterChips: Array.from(documentRef.querySelectorAll(".filter-chip")),
  };
}
