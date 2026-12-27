import { Protocol } from "pmtiles";
import { FRANCE_MAX_BOUNDS, INITIAL_VIEW_STATE } from "../config.js";
import { deck, maplibregl } from "../vendorGlobals.js";

const pmtilesProtocol = new Protocol();
maplibregl.addProtocol("pmtiles", pmtilesProtocol.tile);

export function createBaseMap({ container, tiles }) {
  return new maplibregl.Map({
    container,
    style: tiles,
    center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
    zoom: INITIAL_VIEW_STATE.zoom,
    minZoom: INITIAL_VIEW_STATE.zoom,
    maxBounds: FRANCE_MAX_BOUNDS,
    pitch: INITIAL_VIEW_STATE.pitch,
    minPitch: INITIAL_VIEW_STATE.pitch,
    maxPitch: INITIAL_VIEW_STATE.pitch,
    bearing: 0,
    dragRotate: false,
  });
}

export function waitForMapIdle(map) {
  return new Promise((resolve) => {
    map.once("idle", resolve);
  });
}

export function createDeckOverlay({ layers, effects }) {
  return new deck.MapLibreOverlay({
    layers,
    effects,
  });
}

export function setDeckLayers(deckOverlay, layers) {
  deckOverlay.setProps({ layers });
}

export function flyToInitialView(map) {
  map.flyTo({
    center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
    zoom: INITIAL_VIEW_STATE.zoom,
    pitch: INITIAL_VIEW_STATE.pitch,
    duration: 1200,
    essential: true,
  });
}

export function animateToFeature(map, feature) {
  const geometry = feature.geometry;
  let coordinates = [];

  if (geometry.type === "Polygon") {
    coordinates = geometry.coordinates[0].flat();
  } else if (geometry.type === "MultiPolygon") {
    coordinates = geometry.coordinates.flat(2).flat();
  } else {
    return Promise.resolve();
  }

  const longitudes = coordinates.filter((_, index) => index % 2 === 0);
  const latitudes = coordinates.filter((_, index) => index % 2 === 1);

  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);

  const duration = 1000;

  return new Promise((resolve) => {
    let isResolved = false;
    const resolveOnce = () => {
      if (isResolved) return;
      isResolved = true;
      resolve();
    };

    map.once("moveend", resolveOnce);
    map.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      {
        padding: 40,
        duration,
        pitch: INITIAL_VIEW_STATE.pitch,
        essential: true,
      },
    );

    setTimeout(resolveOnce, duration + 120);
  });
}
