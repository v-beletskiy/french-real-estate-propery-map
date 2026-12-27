import {
  CHARACTER_SET,
  DEFAULT_LABEL_PIXEL_OFFSET,
  FRENCH_REGION_CODES,
  MAJOR_CITIES,
  MAP_COLOR_PALETTE,
  MATERIAL_ELEMENT_LIGHTING_CONFIG,
} from "../config.js";
import { getDepartmentLabelLayout, getRegionLabelLayout } from "../labelLayouts.js";
import { getFeaturePrice } from "../stats.js";
import { deck, d3, turf } from "../vendorGlobals.js";

export { MATERIAL_ELEMENT_LIGHTING_CONFIG };

// Draw labels over extruded polygons without changing the map's depth buffer.
const LABEL_PARAMETERS = {
  depthCompare: "always",
  depthWriteEnabled: false,
};

export function shouldHideCityLabels(state) {
  return (
    state.selection.regionCode === FRENCH_REGION_CODES.ILE_DE_FRANCE &&
    state.selection.view === "departments"
  );
}

export function computeLabelsData(geoJson) {
  return geoJson.features
    .map((feature) => {
      const center = turf.centerOfMass(feature);
      const coordinates = center?.geometry?.coordinates;

      if (!coordinates || coordinates.length < 2) return null;

      return {
        code: feature.properties.code,
        name: feature.properties.name,
        position: coordinates,
      };
    })
    .filter(Boolean);
}

export function getRgbColorWithFocus(color, alpha, shouldDarken) {
  const rgb = color.match(/\d+/g);
  if (!rgb) return [0, 0, 0, alpha];

  const darkenMultiplier = shouldDarken ? 0.3 : 1;
  return [
    ...rgb.map((value) => Math.round(Number(value) * darkenMultiplier)),
    alpha,
  ];
}

export function createLinearViewScales(prices) {
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const colorInterpolator = d3.interpolateRgbBasis([
    MAP_COLOR_PALETTE.light,
    MAP_COLOR_PALETTE.dark,
  ]);

  return {
    colorScale: d3
      .scaleLinear()
      .domain([minPrice, maxPrice])
      .interpolate(() => colorInterpolator)
      .clamp(true),
    legendColorScale: d3
      .scaleLinear()
      .domain([0, 0.25, 0.5, 0.75, 1])
      .range([0, 0.25, 0.5, 0.75, 1].map(colorInterpolator)),
  };
}

export function createZipcodeViewScales(prices) {
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const colorInterpolator = d3.interpolateRgbBasis([
    MAP_COLOR_PALETTE.light,
    MAP_COLOR_PALETTE.dark,
  ]);

  return {
    colorScale: d3.scaleSequential(colorInterpolator).domain([minPrice, maxPrice]).clamp(true),
    legendColorScale: d3
      .scaleLinear()
      .domain([0, 0.25, 0.5, 0.75, 1])
      .range([0, 0.25, 0.5, 0.75, 1].map(colorInterpolator)),
  };
}

export function createLegendDisplayScale({ view, legendColorScale }) {
  if (!legendColorScale) return null;
  if (view === "zipcodes") return legendColorScale;

  const measuredLight = MAP_COLOR_PALETTE.renderedWithLightingLight;
  const measuredDark = MAP_COLOR_PALETTE.renderedWithLightingDark;
  const measuredMiddle = d3.interpolateRgb(measuredLight, measuredDark)(0.5);

  return d3
    .scaleLinear()
    .domain([0, 0.25, 0.5, 0.75, 1])
    .range([
      measuredLight,
      d3.interpolateRgb(measuredLight, measuredMiddle)(0.5),
      measuredMiddle,
      d3.interpolateRgb(measuredMiddle, measuredDark)(0.5),
      measuredDark,
    ]);
}

export function createLightingEffect() {
  return new deck.LightingEffect({
    topLight: new deck.DirectionalLight({
      color: [255, 255, 255],
      intensity: 0.5,
      direction: [0, -1, -1],
    }),
    bottomLight: new deck.DirectionalLight({
      color: [255, 255, 255],
      intensity: 1.9,
      direction: [-1, 1, -1],
    }),
  });
}

export function createLabelsLayer({
  id,
  data,
  selectedCode,
  progress = 1,
  transitionDuration = 500,
  getPixelOffset = () => DEFAULT_LABEL_PIXEL_OFFSET,
  getTextAnchor = () => "middle",
}) {
  return new deck.TextLayer({
    id,
    data,
    getPosition: (datum) => datum.position,
    characterSet: CHARACTER_SET,
    getText: (datum) => datum.name,
    getSize: 20000,
    sizeUnits: "meters",
    sizeMinPixels: 7,
    sizeMaxPixels: 13,
    getColor: (datum) => {
      const baseAlpha = !selectedCode || selectedCode === datum.code ? 225 : 70;
      return [45, 31, 16, Math.round(baseAlpha * progress)];
    },
    background: true,
    getBackgroundColor: (datum) => {
      const baseAlpha = !selectedCode || selectedCode === datum.code ? 200 : 34;
      return [255, 248, 232, Math.round(baseAlpha * progress)];
    },
    backgroundPadding: [10, 5],
    backgroundBorderRadius: 6,
    getTextAnchor,
    getAlignmentBaseline: "center",
    getPixelOffset,
    fontFamily:
      '"Century Gothic", "Futura", "Avenir Next", "Segoe UI", sans-serif',
    fontWeight: 700,
    fontSettings: {
      sdf: true,
    },
    outlineWidth: 0,
    outlineColor: [66, 45, 24, 135],
    billboard: true,
    pickable: false,
    parameters: LABEL_PARAMETERS,
    transitions: {
      getColor: transitionDuration,
      getBackgroundColor: transitionDuration,
    },
    updateTriggers: {
      getColor: [selectedCode, progress],
      getBackgroundColor: [selectedCode, progress],
      getPixelOffset: [selectedCode, progress],
      getTextAnchor: [selectedCode, progress],
    },
  });
}

export function createCityLabelsLayer(state, progress = 1) {
  if (shouldHideCityLabels(state)) {
    return [];
  }

  const circleSizePx = 8;
  const gapPx = 5;

  const circleLayer = new deck.ScatterplotLayer({
    id: "city-circle-layer",
    data: MAJOR_CITIES,
    getPosition: (datum) => datum.position,
    getRadius: circleSizePx / 2,
    radiusUnits: "pixels",
    opacity: 0.25,
    getFillColor: [253, 251, 225, Math.round(255 * progress)],
    getLineColor: [69, 54, 37, Math.round(255 * progress)],
    lineWidthMinPixels: 2,
    stroked: true,
    filled: true,
    getPixelOffset: [-(circleSizePx / 3 + gapPx), 0],
    parameters: LABEL_PARAMETERS,
  });

  const textLayer = new deck.TextLayer({
    id: "city-text-layer",
    data: MAJOR_CITIES,
    getPosition: (datum) => datum.position,
    getText: (datum) => datum.name,
    characterSet: CHARACTER_SET,
    getSize: 20000,
    sizeUnits: "meters",
    sizeMinPixels: 12,
    sizeMaxPixels: 12,
    opacity: 0.25,
    getColor: [69, 54, 37, Math.round(255 * progress)],
    outlineWidth: 4,
    outlineColor: [255, 255, 255, 255],
    fontSettings: {
      sdf: true,
    },
    fontFamily:
      '"Century Gothic", "Futura", "Avenir Next", "Segoe UI", sans-serif',
    fontWeight: 600,
    billboard: true,
    pickable: false,
    getTextAnchor: "start",
    getPixelOffset: [0, 0],
    parameters: LABEL_PARAMETERS,
  });

  return [circleLayer, textLayer];
}

export function createRegionLabelsLayer(state) {
  return createLabelsLayer({
    id: "region-labels-layer",
    data: state.data.regions.labels,
    selectedCode: state.selection.regionCode,
    getPixelOffset: (datum) => getRegionLabelLayout(datum).pixelOffset,
    getTextAnchor: (datum) => getRegionLabelLayout(datum).textAnchor,
  });
}

export function createDepartmentLabelsLayer(state) {
  return createLabelsLayer({
    id: "department-labels-layer",
    data: state.data.departments.labels,
    selectedCode: state.selection.departmentCode,
    progress: state.ui.departmentLayerProgress,
    getPixelOffset: (datum) =>
      getDepartmentLabelLayout({
        label: datum,
        currentView: state.selection.view,
        selectedRegionCode: state.selection.regionCode,
      }).pixelOffset,
    getTextAnchor: (datum) =>
      getDepartmentLabelLayout({
        label: datum,
        currentView: state.selection.view,
        selectedRegionCode: state.selection.regionCode,
      }).textAnchor,
  });
}

export function createZipcodeHoverLabelsLayer(state) {
  return createLabelsLayer({
    id: "zipcode-hover-labels-layer",
    data: state.data.zipcodes.labels.filter(
      (label) => label.code === state.selection.hoveredZipcodeCode,
    ),
    selectedCode: state.selection.hoveredZipcodeCode,
    progress: 1,
    transitionDuration: 0,
  });
}

export function getRegionFillColor(state, feature) {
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
}
