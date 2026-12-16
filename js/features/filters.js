function populateFilterDropdowns() {
  const years = [...new Set(state.incidents.map(x => x.year))].sort((a,b) => b - a);
  const ports = [...new Set(state.incidents.map(x => x.port))].sort((a,b) => a.localeCompare(b, "uk"));
  const setOpts = (id, arr, all) => {
    const el = document.getElementById(id); if (!el) return; const p = el.value;
    el.innerHTML = `<option value="all">${esc(all)}</option>` + arr.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
    if ([...el.options].some(o => o.value === p)) el.value = p;
  };
  setOpts("dashYearFilter", years, "Усі роки"); setOpts("dashRegionFilter", REGIONS, "Усі регіони");
  setOpts("regYearFilter", years, "Усі роки"); setOpts("regRegionFilter", REGIONS, "Усі регіони");
  setOpts("regPortFilter", ports, "Усі порти"); setOpts("regCategoryFilter", FLEET_CATEGORIES, "Усі категорії");
  setOpts("regWeaponFilter", [...new Set([...ATTACK_TYPES, ...state.incidents.map(x => x.weapon)])], "Усі засоби");
  setOpts("regStatusFilter", VESSEL_STATUSES, "Усі стани"); setOpts("vesRegionFilter", REGIONS, "Усі регіони");
}
function getFilteredIncidents(cf) {
  const f = cf || state.filters, q = (f.search || "").trim().toLowerCase();
  return state.incidents.filter(inc => {
    if (f.year !== "all" && String(inc.year) !== String(f.year)) return false;
    if (f.region !== "all" && inc.region !== f.region) return false;
    if (f.port !== "all" && inc.port !== f.port) return false;
    if (f.category !== "all" && inc.category !== f.category) return false;
    if (f.weapon !== "all" && inc.weapon !== f.weapon) return false;
    if (f.status !== "all" && inc.status !== f.status) return false;
    if (f.onlyCasualties && inc.casualties.killed + inc.casualties.injured + inc.casualties.missing === 0) return false;
    if (f.onlySunken && inc.status !== "Затонуло / На ґрунті") return false;
    if (f.onlyRepeat && !inc.isRepeatVessel) return false;
    if (q && !`${inc.vesselRaw} ${inc.locationRaw} ${inc.damageRaw} ${inc.cargoRaw} ${inc.statusRaw} ${inc.flag} ${inc.imo}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => f.sort === "chrono_asc" ? ((a.isoDate||"").localeCompare(b.isoDate||"")||a.seq-b.seq) : f.sort === "severity_desc" ? b.severityScore - a.severityScore : ((b.isoDate||"").localeCompare(a.isoDate||"")||b.seq-a.seq));
}
function applyQuickNavFilter(patch) {
  resetAllFilters(true); Object.assign(state.filters, patch); syncFilterInputsFromState();
  const b = document.querySelector('#mainTabs button[data-bs-target="#tabRegistry"]'); if (b) bootstrap.Tab.getOrCreateInstance(b).show();
  renderRegistryTable();
}
function resetAllFilters(silent = false) {
  state.filters = { search:"", year:"all", region:"all", port:"all", category:"all", weapon:"all", status:"all", onlyCasualties:false, onlySunken:false, onlyRepeat:false, sort:"chrono_desc", page:1, pageSize:50 };
  syncFilterInputsFromState(); if (!silent) renderRegistryTable();
}
function syncFilterInputsFromState() {
  const f = state.filters;
  [["regSearch",f.search],["regYearFilter",f.year],["regRegionFilter",f.region],["regPortFilter",f.port],["regCategoryFilter",f.category],["regWeaponFilter",f.weapon],["regStatusFilter",f.status],["regSortSelect",f.sort]].forEach(([id,v]) => { const el = document.getElementById(id); if (el) el.value = v; });
  [["regChkCasualties",f.onlyCasualties],["regChkSunken",f.onlySunken],["regChkRepeat",f.onlyRepeat]].forEach(([id,v]) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); });
}
