import {
  formatStatsCompactEuro,
  formatStatsCount,
  formatStatsPricePerSquareMeter,
} from "../formatters.js";
import { STATS_PANEL_TRANSITION_MS } from "../config.js";
import { getMedianArea, getStatsByFilter } from "../stats.js";

export function createStatsPanelController(dom, handlers) {
  let metricsTimeoutId = null;

  dom.statsPanelToggle.addEventListener("click", () => {
    const isCollapsed = dom.statsPanel.classList.toggle("stats-panel-collapsed");
    dom.statsPanelToggle.setAttribute("aria-expanded", String(!isCollapsed));
    dom.statsPanelToggle.setAttribute(
      "aria-label",
      isCollapsed ? "Expand stats panel" : "Collapse stats panel",
    );
  });

  dom.statsPanelFilter.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (!chip) return;
    handlers.onFilterChange(chip.dataset.filter);
  });

  function setMetricValue(id, value) {
    dom.statsMetricElements[id].textContent = value;
  }

  function render(state) {
    const statsContext = state.ui.currentStatsContext;
    if (!statsContext) {
      dom.statsPanel.classList.remove("stats-panel-visible");
      return;
    }

    dom.statsPanelName.textContent = statsContext.name;
    dom.statsPanelType.textContent = statsContext.type;

    const hasData = statsContext.stats?.all !== null;
    dom.filterChips.forEach((chip) => {
      const isActive = chip.dataset.filter === state.selection.bedroomFilter;
      chip.classList.toggle("active", isActive);
      chip.disabled = !hasData;
      chip.style.opacity = hasData ? "1" : "0.5";
      chip.style.pointerEvents = hasData ? "auto" : "none";
    });

    Object.values(dom.statsMetricElements).forEach((element) => {
      element.classList.add("updating");
    });

    clearTimeout(metricsTimeoutId);
    metricsTimeoutId = setTimeout(() => {
      const stats = getStatsByFilter(statsContext.stats, state.selection.bedroomFilter);

      if (!stats) {
        setMetricValue("stats-panel-median-area", "N/A");
        setMetricValue("stats-panel-median-price", "N/A");
        setMetricValue("stats-panel-median-price-sqm", "N/A");
        setMetricValue("stats-panel-price-range", "N/A");
        setMetricValue("stats-panel-properties", "N/A");
      } else {
        const medianArea = getMedianArea(stats);
        setMetricValue(
          "stats-panel-median-area",
          Number.isFinite(medianArea) ? `${medianArea} m²` : "—",
        );
        setMetricValue("stats-panel-median-price", formatStatsCompactEuro(stats.median_price));
        setMetricValue(
          "stats-panel-median-price-sqm",
          formatStatsPricePerSquareMeter(stats.median_price_sqm),
        );
        setMetricValue(
          "stats-panel-price-range",
          `${formatStatsCompactEuro(stats.percentile_25_price)} - ${formatStatsCompactEuro(stats.percentile_75_price)}`,
        );
        setMetricValue("stats-panel-properties", formatStatsCount(stats.properties_count));
      }

      Object.values(dom.statsMetricElements).forEach((element) => {
        element.classList.remove("updating");
      });
    }, STATS_PANEL_TRANSITION_MS);

    dom.statsPanel.classList.add("stats-panel-visible");
  }

  return { render };
}
