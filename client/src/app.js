import { DESKTOP_ONLY_MIN_WIDTH } from "./config.js";
import {
  buildDepartmentsGeoJson,
  buildRegionsGeoJson,
  buildZipcodesGeoJson,
  fetchDepartments,
  fetchRegions,
  fetchTiles,
  withMinimumDelay,
} from "./dataService.js";
import { getDomRefs } from "./dom.js";
import { computeLabelsData, createLightingEffect, createLinearViewScales, createZipcodeViewScales } from "./map/layers.js";
import {
  animateToFeature,
  createBaseMap,
  createDeckOverlay,
  flyToInitialView,
  setDeckLayers,
  waitForMapIdle,
} from "./map/map.js";
import { getLayersForCurrentView } from "./map/render.js";
import {
  beginRegionSelection,
  clearStatsContext,
  createInitialState,
  enterDepartmentsView,
  enterRegionsView,
  enterZipcodesView,
  resetBedroomFilter,
  returnToDepartmentsView,
  selectDepartment,
  selectZipcode,
  setStatsContext,
} from "./state.js";
import { collectFinitePrices, collectZipcodePrices } from "./stats.js";
import { bindBreadcrumb, renderBreadcrumb } from "./ui/breadcrumb.js";
import { renderErrorBanner } from "./ui/errorBanner.js";
import { bindLegendPanel, renderLegendPanel } from "./ui/legendPanel.js";
import { createStatsPanelController } from "./ui/statsPanel.js";

const state = createInitialState();
const dom = getDomRefs();

const statsPanelController = createStatsPanelController(dom, {
  onFilterChange: (filter) => {
    state.selection.bedroomFilter = filter;
    renderAll();
  },
});

bindLegendPanel(dom);
bindBreadcrumb(dom, {
  onBreadcrumbLevelOne: () => {
    if (state.selection.view === "zipcodes") {
      void goToDepartmentsView();
    }
  },
  onBreadcrumbHome: () => {
    if (state.selection.view !== "regions") {
      goToRegionsView();
    }
  },
});

const mapCallbacks = {
  onRegionHover: (regionCode) => {
    if (state.selection.hoveredRegionCode === regionCode) return;
    state.selection.hoveredRegionCode = regionCode;
    renderMapLayers();
  },
  onRegionClick: (feature) => {
    void handleRegionClick(feature);
  },
  onDepartmentHover: (departmentCode) => {
    if (state.selection.hoveredDepartmentCode === departmentCode) return;
    state.selection.hoveredDepartmentCode = departmentCode;
    renderMapLayers();
  },
  onDepartmentClick: (feature) => {
    void handleDepartmentClick(feature);
  },
  onZipcodeHover: (zipcodeCode) => {
    if (state.selection.hoveredZipcodeCode === zipcodeCode) return;
    state.selection.hoveredZipcodeCode = zipcodeCode;
    renderMapLayers();
  },
  onZipcodeClick: (feature) => {
    selectZipcode(state, feature);
    setStatsContext(state, {
      name: feature.properties.name,
      type: "Postal code",
      stats: feature.properties.stats,
    });
    renderUi();
  },
};

function isDesktopViewport() {
  return window.innerWidth >= DESKTOP_ONLY_MIN_WIDTH;
}

function hideAppLoader() {
  if (!dom.appLoader) return;
  dom.appLoader.classList.add("app-loader-hidden");

  setTimeout(() => {
    dom.appLoader?.remove();
  }, 350);
}

function tryHideAppLoader() {
  if (!state.map.isMapReady || !state.map.areRegionsReady) return;
  hideAppLoader();
}

function setAppError(message) {
  state.ui.appError = message;
  renderErrorBanner(dom, message);
}

function clearAppError() {
  if (!state.ui.appError) return;
  setAppError("");
}

function handleAppError(error, message) {
  console.error(message, error);
  setAppError(message);
  hideAppLoader();
}

function getCurrentLegendData() {
  if (state.selection.view === "zipcodes") {
    return {
      view: state.selection.view,
      prices: state.data.zipcodes.prices,
      legendColorScale: state.data.zipcodes.legendColorScale,
    };
  }

  if (state.selection.view === "departments") {
    return {
      view: state.selection.view,
      prices: state.data.departments.prices,
      legendColorScale: state.data.departments.legendColorScale,
    };
  }

  return {
    view: state.selection.view,
    prices: state.data.regions.prices,
    legendColorScale: state.data.regions.legendColorScale,
  };
}

function renderUi() {
  statsPanelController.render(state);
  renderLegendPanel(dom, getCurrentLegendData());
  renderBreadcrumb(dom, state);
  renderErrorBanner(dom, state.ui.appError);
}

function renderMapLayers() {
  if (!state.map.deckOverlay) return;
  const layers = getLayersForCurrentView(state, mapCallbacks);
  setDeckLayers(state.map.deckOverlay, layers);
}

function renderAll() {
  renderMapLayers();
  renderUi();
}

function findRegionFeature(regionCode = state.selection.regionCode) {
  return state.data.regions.geoJson?.features.find(
    (feature) => feature.properties.code === regionCode,
  );
}

function ensureDeckOverlay() {
  if (state.map.deckOverlay || !state.map.instance || !state.data.regions.geoJson) {
    return;
  }

  const deckOverlay = createDeckOverlay({
    layers: getLayersForCurrentView(state, mapCallbacks),
    effects: [createLightingEffect()],
  });

  state.map.deckOverlay = deckOverlay;
  state.map.instance.addControl(deckOverlay);
}

async function loadRegionsView() {
  const data = await fetchRegions();
  const geoJson = buildRegionsGeoJson(data);
  const prices = collectFinitePrices(geoJson.features);
  const { colorScale, legendColorScale } = createLinearViewScales(prices);

  state.data.regions = {
    raw: data,
    geoJson,
    labels: computeLabelsData(geoJson),
    prices,
    colorScale,
    legendColorScale,
  };

  ensureDeckOverlay();
  state.map.areRegionsReady = true;
  renderAll();
  tryHideAppLoader();
}

async function bootstrapApp() {
  state.viewport.hasBootstrappedApp = true;
  clearAppError();

  try {
    const tiles = await fetchTiles();
    state.map.tiles = tiles;
    state.map.instance = createBaseMap({ container: dom.map, tiles });

    waitForMapIdle(state.map.instance)
      .then(() => {
        state.map.isMapReady = true;
        tryHideAppLoader();
      })
      .catch((error) => {
        handleAppError(error, "Map failed to finish loading.");
      });

    await loadRegionsView();
  } catch (error) {
    handleAppError(error, "Failed to load the map application.");
  }
}

async function handleRegionClick(feature) {
  if (state.ui.isLoadingDepartments) return;

  const regionCode = feature.properties.code;
  if (state.selection.view === "departments" && state.selection.regionCode === regionCode) {
    return;
  }

  clearAppError();
  resetBedroomFilter(state);
  beginRegionSelection(state, feature);
  clearStatsContext(state);
  state.ui.isLoadingDepartments = true;
  renderAll();

  try {
    const data = await withMinimumDelay(fetchDepartments(regionCode), 500);
    const geoJson = buildDepartmentsGeoJson(data);
    const prices = collectFinitePrices(geoJson.features);
    const { colorScale, legendColorScale } = createLinearViewScales(prices);

    state.data.departments = {
      raw: data,
      geoJson,
      labels: computeLabelsData(geoJson),
      prices,
      colorScale,
      legendColorScale,
    };

    enterDepartmentsView(state, feature);
    renderAll();

    const regionZoomPromise = animateToFeature(state.map.instance, feature);

    requestAnimationFrame(() => {
      state.ui.departmentLayerProgress = 1;
      renderMapLayers();
    });

    await regionZoomPromise;
    setStatsContext(state, {
      name: feature.properties.name,
      type: "Region",
      stats: feature.properties.stats,
    });
    renderUi();
  } catch (error) {
    handleAppError(error, "Failed to load department data.");
  } finally {
    state.ui.isLoadingDepartments = false;
  }
}

async function handleDepartmentClick(feature) {
  if (state.ui.isLoadingZipcodes) return;
  if (state.selection.departmentCode === feature.properties.code) return;

  clearAppError();
  resetBedroomFilter(state);
  selectDepartment(state, feature);
  setStatsContext(state, {
    name: feature.properties.name,
    type: "Department",
    stats: feature.properties.stats,
  });
  state.ui.isLoadingZipcodes = true;
  renderAll();

  try {
    const zipcodesGeoJson = await withMinimumDelay(
      Promise.resolve(buildZipcodesGeoJson(feature.properties.zipcodes || [])),
      500,
    );
    const prices = collectZipcodePrices(zipcodesGeoJson.features);
    const zipcodeScales = prices.length ? createZipcodeViewScales(prices) : {
      colorScale: null,
      legendColorScale: null,
    };

    enterZipcodesView(state);
    state.data.zipcodes = {
      geoJson: zipcodesGeoJson,
      labels: computeLabelsData(zipcodesGeoJson),
      prices,
      colorScale: zipcodeScales.colorScale,
      legendColorScale: zipcodeScales.legendColorScale,
    };

    renderAll();
    const animationPromise = animateToFeature(state.map.instance, feature);

    requestAnimationFrame(() => {
      state.ui.zipcodeLayerProgress = 1;
      renderMapLayers();
    });

    await animationPromise;
  } catch (error) {
    handleAppError(error, "Failed to load postal code data.");
  } finally {
    state.ui.isLoadingZipcodes = false;
  }
}

function goToRegionsView() {
  enterRegionsView(state);
  renderAll();
  if (state.map.instance) {
    flyToInitialView(state.map.instance);
  }
}

async function goToDepartmentsView() {
  const regionFeature = findRegionFeature();
  returnToDepartmentsView(state);

  if (regionFeature) {
    setStatsContext(state, {
      name: regionFeature.properties.name,
      type: "Region",
      stats: regionFeature.properties.stats,
    });
  }

  renderAll();

  if (regionFeature && state.map.instance) {
    await animateToFeature(state.map.instance, regionFeature);
  }
}

function updateViewportMode() {
  state.viewport.isDesktop = isDesktopViewport();
  dom.body.classList.toggle("mobile-disabled", !state.viewport.isDesktop);

  if (!state.viewport.isDesktop) {
    return;
  }

  if (!state.viewport.hasBootstrappedApp) {
    void bootstrapApp();
    return;
  }

  state.map.instance?.resize();
}

if (window.location.protocol !== "file:") {
  window.addEventListener("resize", updateViewportMode);
  updateViewportMode();
}
