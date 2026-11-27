import { getFeaturePrice } from "../../stats.js";
import { deck } from "../../vendorGlobals.js";
import {
  createCityLabelsLayer,
  createZipcodeHoverLabelsLayer,
  getRgbColorWithFocus,
} from "../layers.js";

export function getZipcodeViewLayers({ state, callbacks }) {
  const zipcodesLayer = new deck.GeoJsonLayer({
    id: "zipcodes-layer",
    data: state.data.zipcodes.geoJson,
    opacity: 0.9,
    filled: true,
    getFillColor: (feature) => {
      const hasData = feature.properties.stats?.all !== null;
      if (!hasData || !state.data.zipcodes.colorScale) {
        const alpha = Math.round(230 * state.ui.zipcodeLayerProgress);
        return [190, 190, 190, alpha];
      }
      const price = getFeaturePrice(feature.properties, state.selection.bedroomFilter);
      const color = state.data.zipcodes.colorScale(price);
      const alpha = Math.round(230 * state.ui.zipcodeLayerProgress);
      return getRgbColorWithFocus(color, alpha, false);
    },
    getLineColor: (feature) => {
      const hasData = feature.properties.stats?.all !== null;
      return hasData ? [255, 255, 255, 110] : [100, 100, 100, 180];
    },
    dashJustified: true,
    lineWidthMinPixels: 1,
    stroked: true,
    extruded: false,
    pickable: true,
    transitions: {
      getFillColor: 0,
    },
    updateTriggers: {
      getFillColor: [state.ui.zipcodeLayerProgress, state.selection.bedroomFilter],
    },
    onHover: (info) => callbacks.onZipcodeHover(info.object?.properties.code ?? null),
    onClick: (info) => {
      if (!info.object) return;
      callbacks.onZipcodeClick(info.object);
    },
  });

  return [
    zipcodesLayer,
    ...createCityLabelsLayer(state),
    createZipcodeHoverLabelsLayer(state),
  ];
}
