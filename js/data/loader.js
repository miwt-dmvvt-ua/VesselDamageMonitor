async function loadAllData(force = false) {
  showLoading("Завантаження даних…");
  try {
    let payload = !force ? await CacheDB.get("dataset").catch(() => null) : null;
    if (state.mode === "supabase" && state.client) {
      const { data, error } = await state.client.from("vessel_incidents").select("*").order("year").order("seq");
      if (!error && data?.length) payload = { incidents: data.map(d => ({ id:d.id, seq:d.seq, year:d.year, monthLabel:d.month_label||"", vesselRaw:d.vessel_raw, cargoRaw:d.cargo_raw||"", locationRaw:d.location_raw||"", damageRaw:d.damage_raw||"", casualtiesRaw:d.casualties_raw||"", measuresRaw:d.measures_raw||"", statusRaw:d.status_raw||"", categoryFromColor:d.category_from_color||"", isKakhovka:Boolean(d.is_kakhovka), sheet:"Supabase" })), sheetMeta: (window.SEED_DATA||{}).sheetMeta||{}, sheetSnapshots: (window.SEED_DATA||{}).sheetSnapshots||{} };
    }
    if (!payload?.incidents?.length) payload = window.SEED_DATA || { incidents: [], sheetMeta: {}, sheetSnapshots: {} };
    state.auditLog = (await CacheDB.get("auditLog").catch(() => [])) || [];
    applyDatasetToState(payload);
    await CacheDB.set("dataset", payload).catch(() => {});
    state.lastSync = new Date(); updateSyncLabel(); applyAllDataToUi();
  } finally { hideLoading(); }
}
function applyDatasetToState(payload) {
  state.incidents = (payload.incidents || []).map(enrichIncident);
  state.sheetMeta = payload.sheetMeta || {};
  state.sheetSnapshots = payload.sheetSnapshots || {};
  state.uniqueVessels = buildUniqueVessels(state.incidents);
  const mk = new Set(state.uniqueVessels.filter(v => v.hitCount >= 2).map(v => v.key));
  state.incidents.forEach(x => { x.isRepeatVessel = mk.has(x.vesselKey); });
  state.qaIssues = runQaAudit(state.incidents, state.sheetMeta, state.sheetSnapshots);
}
async function persistCurrentDataset() {
  const payload = { generatedAt: new Date().toISOString(), incidents: state.incidents, sheetMeta: state.sheetMeta, sheetSnapshots: state.sheetSnapshots };
  await CacheDB.set("dataset", payload); applyDatasetToState(payload); state.lastSync = new Date(); updateSyncLabel(); applyAllDataToUi();
}
async function resetToSeedData() {
  const seed = window.SEED_DATA || { incidents: [], sheetMeta: {}, sheetSnapshots: {} };
  await CacheDB.set("dataset", seed); applyDatasetToState(seed); logAudit("Скидання", "ALL", "Відновлено еталонні дані"); applyAllDataToUi(); showToast("Відновлено з еталонного зрізу");
}
function logAudit(action, recordId, summary) {
  state.auditLog.unshift({ ts: new Date().toLocaleString("uk-UA"), operator: state.operator || "Оператор", action, recordId: String(recordId), summary: String(summary).slice(0,140) });
  if (state.auditLog.length > 200) state.auditLog.length = 200;
  CacheDB.set("auditLog", state.auditLog).catch(() => {});
}
function updateSyncLabel() { const el = document.getElementById("lastSyncBadge"); if (el && state.lastSync) el.textContent = "Оновлено: " + state.lastSync.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }); }
function applyAllDataToUi() { populateFilterDropdowns(); renderDashboard(); renderRegistryTable(); renderVesselsTab(); renderQaTab(); if (state.calendar) renderCalendarTab(); }
