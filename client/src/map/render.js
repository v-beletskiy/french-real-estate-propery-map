import { getDepartmentViewLayers } from "./views/departments.js";
import { getRegionViewLayers } from "./views/regions.js";
import { getZipcodeViewLayers } from "./views/zipcodes.js";

export function getLayersForCurrentView(state, callbacks) {
  if (state.selection.view === "departments") {
    return getDepartmentViewLayers({ state, callbacks });
  }

  if (state.selection.view === "zipcodes") {
    return getZipcodeViewLayers({ state, callbacks });
  }

  return getRegionViewLayers({ state, callbacks });
}
