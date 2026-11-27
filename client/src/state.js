export function createInitialState() {
  return {
    viewport: {
      isDesktop: false,
      hasBootstrappedApp: false,
    },
    map: {
      tiles: null,
      instance: null,
      deckOverlay: null,
      isMapReady: false,
      areRegionsReady: false,
    },
    data: {
      regions: {
        raw: null,
        geoJson: null,
        labels: [],
        prices: [],
        colorScale: null,
        legendColorScale: null,
      },
      departments: {
        raw: null,
        geoJson: null,
        labels: [],
        prices: [],
        colorScale: null,
        legendColorScale: null,
      },
      zipcodes: {
        geoJson: null,
        labels: [],
        prices: [],
        colorScale: null,
        legendColorScale: null,
      },
    },
    selection: {
      view: "regions",
      regionCode: null,
      regionName: null,
      departmentCode: null,
      departmentName: null,
      zipcodeCode: null,
      zipcodeName: null,
      hoveredRegionCode: null,
      hoveredDepartmentCode: null,
      hoveredZipcodeCode: null,
      bedroomFilter: "all",
    },
    ui: {
      currentStatsData: null,
      currentStatsContext: null,
      isLoadingDepartments: false,
      isLoadingZipcodes: false,
      departmentLayerProgress: 1,
      zipcodeLayerProgress: 1,
      appError: "",
    },
  };
}

export function setStatsContext(state, context) {
  state.ui.currentStatsContext = context;
  state.ui.currentStatsData = context?.stats ?? null;
}

export function clearStatsContext(state) {
  state.ui.currentStatsContext = null;
  state.ui.currentStatsData = null;
}

export function resetBedroomFilter(state) {
  state.selection.bedroomFilter = "all";
}

export function enterRegionsView(state) {
  resetBedroomFilter(state);
  state.selection.view = "regions";
  state.selection.regionCode = null;
  state.selection.regionName = null;
  state.selection.departmentCode = null;
  state.selection.departmentName = null;
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
  state.selection.hoveredRegionCode = null;
  state.selection.hoveredDepartmentCode = null;
  state.selection.hoveredZipcodeCode = null;
  clearStatsContext(state);
  state.ui.isLoadingDepartments = false;
  state.ui.isLoadingZipcodes = false;
  state.ui.departmentLayerProgress = 1;
  state.ui.zipcodeLayerProgress = 1;
}

export function beginRegionSelection(state, feature) {
  state.selection.regionCode = feature.properties.code;
  state.selection.regionName = feature.properties.name;
  state.selection.departmentCode = null;
  state.selection.departmentName = null;
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
  state.selection.hoveredDepartmentCode = null;
  state.selection.hoveredZipcodeCode = null;
}

export function enterDepartmentsView(state, feature) {
  state.selection.view = "departments";
  state.selection.regionCode = feature.properties.code;
  state.selection.regionName = feature.properties.name;
  state.selection.departmentCode = null;
  state.selection.departmentName = null;
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
  state.selection.hoveredDepartmentCode = null;
  state.selection.hoveredZipcodeCode = null;
  state.ui.departmentLayerProgress = 0;
  state.ui.zipcodeLayerProgress = 1;
}

export function selectDepartment(state, feature) {
  state.selection.departmentCode = feature.properties.code;
  state.selection.departmentName = feature.properties.name;
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
}

export function enterZipcodesView(state) {
  state.selection.view = "zipcodes";
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
  state.selection.hoveredZipcodeCode = null;
  state.ui.zipcodeLayerProgress = 0;
}

export function selectZipcode(state, feature) {
  state.selection.zipcodeCode = feature.properties.code;
  state.selection.zipcodeName = feature.properties.name;
}

export function returnToDepartmentsView(state) {
  resetBedroomFilter(state);
  state.selection.view = "departments";
  state.selection.departmentCode = null;
  state.selection.departmentName = null;
  state.selection.zipcodeCode = null;
  state.selection.zipcodeName = null;
  state.selection.hoveredDepartmentCode = null;
  state.selection.hoveredZipcodeCode = null;
  state.ui.zipcodeLayerProgress = 1;
}
