import { DATA_URLS } from "./config.js";

export async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`);
  }
  return response.json();
}

export async function withMinimumDelay(promise, ms = 500) {
  const [result] = await Promise.all([
    promise,
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]);
  return result;
}

export async function fetchTiles() {
  const style = await fetchJson(DATA_URLS.tiles);
  const baseUrl = new URL(import.meta.env.BASE_URL, document.baseURI);
  const source = style.sources.protomaps;

  source.url = `pmtiles://${new URL(source.url, baseUrl)}`;
  style.sprite = new URL(style.sprite, baseUrl).href;
  // MapLibre substitutes the glyph URL placeholders when it requests a font range.
  style.glyphs = `${baseUrl}${style.glyphs}`;

  return style;
}

export async function fetchRegions() {
  return fetchJson(DATA_URLS.regions);
}

export async function fetchDepartments(regionCode) {
  const url = new URL(`../departments/${regionCode}.json`, import.meta.url);
  return fetchJson(url);
}

export function buildRegionsGeoJson(data) {
  return {
    type: "FeatureCollection",
    features: data.regions.map((region) => ({
      type: "Feature",
      properties: {
        code: region.code,
        name: region.name,
        stats: region.stats,
      },
      geometry: region.geometry,
    })),
  };
}

export function buildDepartmentsGeoJson(data) {
  return {
    type: "FeatureCollection",
    features: data.departments.map((department) => ({
      type: "Feature",
      properties: {
        code: department.code,
        name: department.name,
        stats: department.stats,
        zipcodes: department.zipcodes,
      },
      geometry: department.geometry,
    })),
  };
}

export function buildZipcodesGeoJson(zipcodes) {
  return {
    type: "FeatureCollection",
    features: zipcodes.map((zipcode) => ({
      type: "Feature",
      properties: {
        code: zipcode.code,
        name: zipcode.name,
        stats: zipcode.stats,
      },
      geometry: zipcode.geometry,
    })),
  };
}
