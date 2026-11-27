import { MATERIAL_ELEMENT_LIGHTING_CONFIG } from "../../config.js";
import { getFeaturePrice } from "../../stats.js";
import { deck } from "../../vendorGlobals.js";
import {
  createCityLabelsLayer,
  createRegionLabelsLayer,
  getRgbColorWithFocus,
} from "../layers.js";

export function getRegionViewLayers({ state, callbacks }) {
  const regionsLayer = new deck.GeoJsonLayer({
    id: "regions-layer",
    data: state.data.regions.geoJson,
    opacity: 0.8,
    filled: true,
    getFillColor: (feature) => {
      const price = getFeaturePrice(feature.properties, state.selection.bedroomFilter);
      const color = state.data.regions.colorScale(price);
      const isSelected = state.selection.regionCode === feature.properties.code;
      const isHovered = state.selection.hoveredRegionCode === feature.properties.code;
      const shouldDarken = state.selection.hoveredRegionCode && !isHovered;
      let alpha = 255;

      if (state.selection.regionCode) {
        alpha = isSelected ? 255 : 60;
      }

      return getRgbColorWithFocus(color, alpha, shouldDarken);
    },
    getLineColor: (feature) =>
      state.selection.hoveredRegionCode === feature.properties.code
        ? [255, 248, 220, 235]
        : [255, 255, 255, 150],
    lineWidthMinPixels: 2,
    stroked: true,
    extruded: true,
    material: MATERIAL_ELEMENT_LIGHTING_CONFIG,
    pickable: true,
    getElevation: (feature) => {
      const price = getFeaturePrice(feature.properties, state.selection.bedroomFilter);
      const normalElevationMultiplier = 12;
      const hoveredElevationMultiplier = 16;
      const multiplier =
        state.selection.hoveredRegionCode === feature.properties.code
          ? hoveredElevationMultiplier
          : normalElevationMultiplier;
      return price * multiplier;
    },
    transitions: {
      getFillColor: 500,
      getLineColor: 200,
      getElevation: 250,
    },
    updateTriggers: {
      getFillColor: [
        state.selection.regionCode,
        state.selection.hoveredRegionCode,
        state.selection.bedroomFilter,
      ],
      getLineColor: [state.selection.hoveredRegionCode],
      getElevation: [state.selection.hoveredRegionCode, state.selection.bedroomFilter],
    },
    onHover: (info) => callbacks.onRegionHover(info.object?.properties.code ?? null),
    onClick: (info) => {
      if (!info.object) return;
      callbacks.onRegionClick(info.object);
    },
  });

  return [
    regionsLayer,
    ...createCityLabelsLayer(state),
    createRegionLabelsLayer(state),
  ];
}
