import { formatLegendPriceRange } from "../formatters.js";
import { createLegendDisplayScale } from "../map/layers.js";

export function bindLegendPanel(dom) {
  dom.legendPanelToggle.addEventListener("click", () => {
    const isCollapsed = dom.legendPanel.classList.toggle("legend-panel-collapsed");
    dom.legendPanelToggle.setAttribute("aria-expanded", String(!isCollapsed));
    dom.legendPanelToggle.setAttribute(
      "aria-label",
      isCollapsed ? "Expand legend panel" : "Collapse legend panel",
    );
  });
}

export function renderLegendPanel(dom, { view, prices, legendColorScale }) {
  if (!prices?.length || !legendColorScale) {
    dom.legendPanel.classList.remove("legend-panel-visible");
    return;
  }

  const sortedPrices = [...prices].sort((first, second) => first - second);
  const minPrice = sortedPrices[0];
  const maxPrice = sortedPrices[sortedPrices.length - 1];
  const range = maxPrice - minPrice;
  const step = range / 5;
  const thresholds = [0, 1, 2, 3, 4, 5].map((index) => minPrice + index * step);
  const colorScale = createLegendDisplayScale({ view, legendColorScale });

  for (let index = 0; index < 5; index += 1) {
    dom.legendColorElements[index].style.backgroundColor = colorScale(index / 4);
    dom.legendPriceElements[index].textContent = formatLegendPriceRange(
      thresholds[index],
      thresholds[index + 1],
    );
  }

  dom.legendPanel.classList.add("legend-panel-visible");
}
