import { MATERIAL_ELEMENT_LIGHTING_CONFIG } from "../../config.js";
import { getFeaturePrice } from "../../stats.js";
import { deck } from "../../vendorGlobals.js";
import {
  createCityLabelsLayer,
  createDepartmentLabelsLayer,
  getRgbColorWithFocus,
} from "../layers.js";

export function getDepartmentViewLayers({ state, callbacks }) {
  const departmentsLayer = new deck.GeoJsonLayer({
    id: "departments-layer",
    data: state.data.departments.geoJson,
    opacity: 0.8,
    filled: true,
    getFillColor: (feature) => {
      const price = getFeaturePrice(feature.properties, state.selection.bedroomFilter);
      const color = state.data.departments.colorScale(price);
      const isSelected = state.selection.departmentCode === feature.properties.code;
      const isHovered = state.selection.hoveredDepartmentCode === feature.properties.code;
      const shouldDarken = state.selection.hoveredDepartmentCode && !isHovered;
      const baseAlpha = state.selection.departmentCode && !isSelected ? 60 : 255;
      const alpha = Math.round(baseAlpha * state.ui.departmentLayerProgress);
      return getRgbColorWithFocus(color, alpha, shouldDarken);
    },
    getLineColor: (feature) =>
      state.selection.hoveredDepartmentCode === feature.properties.code
        ? [255, 248, 220, 235]
        : [255, 255, 255, 150],
    lineWidthMinPixels: 2,
    stroked: true,
    extruded: true,
    material: MATERIAL_ELEMENT_LIGHTING_CONFIG,
    pickable: true,
    getElevation: (feature) => {
      const price = getFeaturePrice(feature.properties, state.selection.bedroomFilter);
      const normalElevationMultiplier = 3;
      const hoveredElevationMultiplier = 4;
      const multiplier =
        state.selection.hoveredDepartmentCode === feature.properties.code
          ? hoveredElevationMultiplier
          : normalElevationMultiplier;
      return price * multiplier * state.ui.departmentLayerProgress;
    },
    transitions: {
      getFillColor: 500,
      getLineColor: 200,
      getElevation: 250,
    },
    updateTriggers: {
      getFillColor: [
        state.ui.departmentLayerProgress,
        state.selection.hoveredDepartmentCode,
        state.selection.departmentCode,
        state.selection.bedroomFilter,
      ],
      getLineColor: [state.selection.hoveredDepartmentCode],
      getElevation: [
        state.ui.departmentLayerProgress,
        state.selection.hoveredDepartmentCode,
        state.selection.bedroomFilter,
      ],
    },
    onHover: (info) => callbacks.onDepartmentHover(info.object?.properties.code ?? null),
    onClick: (info) => {
      if (!info.object) return;
      callbacks.onDepartmentClick(info.object);
    },
  });

  return [
    departmentsLayer,
    ...createCityLabelsLayer(state),
    createDepartmentLabelsLayer(state),
  ];
}
