function getStatusAlertEl() {
  let el = document.getElementById("statusAlert");
  if (!el) {
    const tabs = document.getElementById("mainTabs");
    if (tabs && tabs.parentElement) {
      el = document.createElement("div");
      el.id = "statusAlert";
      el.className = "alert alert-warning d-none no-print";
      tabs.parentElement.insertBefore(el, tabs);
    }
  }
  return el;
}

function showStatusBanner(html, type = "warning") {
  const el = getStatusAlertEl();
  if (!el) return;
  el.className = `alert alert-${type} d-flex align-items-center justify-content-between flex-wrap gap-2 no-print`;
  el.innerHTML = html;
}

function hideStatusBanner() {
  const el = document.getElementById("statusAlert");
  if (el) el.className = "alert alert-warning d-none no-print";
}

function toDbRow(inc) {
  return {
    id: inc.id, sheet: inc.sheet || "Загальна", seq: Number(inc.seq) || 0, year: Number(inc.year) || 2026,
    month_label: inc.monthLabel || "", vessel_raw: inc.vesselRaw || "", cargo_raw: inc.cargoRaw || "",
    location_raw: inc.locationRaw || "", damage_raw: inc.damageRaw || "", casualties_raw: inc.casualtiesRaw || "",
    measures_raw: inc.measuresRaw || "", status_raw: inc.statusRaw || "",
    category_from_color: inc.categoryFromColor || inc.category || "", is_kakhovka: Boolean(inc.isKakhovka),
    status_fill: inc.statusFill || "", updated_at: new Date().toISOString(),
  };
}

function fromDbRow(d) {
  return {
    id: d.id, sheet: d.sheet || "Загальна", seq: d.seq, year: d.year, monthLabel: d.month_label || "",
    vesselRaw: d.vessel_raw || "", cargoRaw: d.cargo_raw || "", locationRaw: d.location_raw || "",
    damageRaw: d.damage_raw || "", casualtiesRaw: d.casualties_raw || "", measuresRaw: d.measures_raw || "",
    statusRaw: d.status_raw || "", categoryFromColor: d.category_from_color || "",
    isKakhovka: Boolean(d.is_kakhovka), statusFill: d.status_fill || "",
  };
}

async function loadAllData(force = false) {
  showLoading("Завантаження даних…");
  hideStatusBanner();
  try {
    let payload = !force ? await CacheDB.get("dataset").catch(() => null) : null;
    const cachedQa = await CacheDB.get("qaSnapshot").catch(() => null);
    const seed = window.SEED_DATA || { incidents: [], sheetMeta: {}, sheetSnapshots: {} };

    if (state.mode === "supabase" && state.client) {
      try {
        const { data, error } = await state.client
          .from("vessel_incidents")
          .select("*")
          .order("year", { ascending: true })
          .order("seq", { ascending: true });
        if (error) throw error;

        let remoteQa = null;
        try {
          const { data: metaRow, error: metaErr } = await state.client
            .from("app_meta")
            .select("value")
            .eq("key", "qa_snapshot")
            .maybeSingle();
          if (!metaErr && metaRow?.value) remoteQa = metaRow.value;
        } catch {}

        const qaSource = remoteQa || cachedQa || { sheetMeta: seed.sheetMeta || {}, sheetSnapshots: seed.sheetSnapshots || {} };
        state.qaSourceLabel = remoteQa ? "Хмара Supabase (app_meta)" : (cachedQa ? "Локальний кеш (IndexedDB)" : "Еталонний зріз (seed-data.js)");

        if (data && data.length > 0) {
          payload = {
            incidents: data.map(fromDbRow),
            sheetMeta: qaSource.sheetMeta || {},
            sheetSnapshots: qaSource.sheetSnapshots || {},
          };
          const { data: logs } = await state.client.from("audit_log").select("*").order("id", { ascending: false }).limit(60);
          if (logs) {
            state.auditLog = logs.map((l) => ({
              ts: new Date(l.created_at).toLocaleString("uk-UA"),
              operator: l.operator_name || "Оператор",
              action: l.action, recordId: l.record_id || "", summary: l.summary || "",
            }));
          }
        } else {
          const initial = payload?.incidents?.length ? payload : seed;
          if (initial.incidents && initial.incidents.length > 0) {
            showLoading(`Первинне підключення записів до Supabase (${initial.incidents.length})…`);
            state.incidents = initial.incidents.map(enrichIncident);
            state.sheetMeta = qaSource.sheetMeta || {};
            state.sheetSnapshots = qaSource.sheetSnapshots || {};
            await syncRowsToSupabase({ replaceAll: true, saveQa: true, throwOnError: true });
            payload = { ...initial, sheetMeta: state.sheetMeta, sheetSnapshots: state.sheetSnapshots };
            logAudit("Ініціалізація", "ALL", `Автоматично завантажено ${initial.incidents.length} записів у Supabase`);
            showToast(`Усі записи (${initial.incidents.length}) автоматично завантажено в Supabase`);
          }
        }
      } catch (e) {
        console.warn("Помилка Supabase, перехід на кеш:", e);
        showStatusBanner(
          `<span><i class="bi bi-wifi-off me-2"></i>Немає зв'язку з Supabase (${esc(e.message || "помилка запиту")}). Працює локальний кеш IndexedDB.</span>`,
          "warning"
        );
      }
    }

    if (!payload?.incidents?.length) {
      const qaSource = cachedQa || { sheetMeta: seed.sheetMeta || {}, sheetSnapshots: seed.sheetSnapshots || {} };
      state.qaSourceLabel = cachedQa ? "Локальний кеш (IndexedDB)" : "Еталонний зріз (seed-data.js)";
      payload = { ...seed, sheetMeta: qaSource.sheetMeta || {}, sheetSnapshots: qaSource.sheetSnapshots || {} };
    }
    if (!state.auditLog.length) state.auditLog = (await CacheDB.get("auditLog").catch(() => [])) || [];

    applyDatasetToState(payload);
    await CacheDB.set("dataset", payload).catch(() => {});
    state.lastSync = new Date();
    updateSyncLabel();
    applyAllDataToUi();
  } finally {
    hideLoading();
  }
}

function applyDatasetToState(payload) {
  state.incidents = (payload.incidents || []).map(enrichIncident);
  state.sheetMeta = payload.sheetMeta || {};
  state.sheetSnapshots = payload.sheetSnapshots || {};
  state.uniqueVessels = buildUniqueVessels(state.incidents);
  const mk = new Set(state.uniqueVessels.filter((v) => v.hitCount >= 2).map((v) => v.key));
  state.incidents.forEach((x) => { x.isRepeatVessel = mk.has(x.vesselKey); });
  state.qaIssues = runQaAudit(state.incidents, state.sheetMeta, state.sheetSnapshots);
}

async function syncRowsToSupabase(opts = {}) {
  if (state.mode !== "supabase" || !state.client) return;
  const { changed = [], deletedIds = [], replaceAll = false, saveQa = false, throwOnError = false } = opts;
  try {
    if (replaceAll) {
      const { data: existing, error: selErr } = await state.client.from("vessel_incidents").select("id");
      if (selErr) throw selErr;
      const keep = new Set(state.incidents.map((x) => x.id));
      const toDel = (existing || []).map((x) => x.id).filter((id) => !keep.has(id));
      for (let i = 0; i < toDel.length; i += 100) {
        const { error } = await state.client.from("vessel_incidents").delete().in("id", toDel.slice(i, i + 100));
        if (error) throw error;
      }
      const mapped = state.incidents.map(toDbRow);
      for (let i = 0; i < mapped.length; i += 100) {
        const { error } = await state.client.from("vessel_incidents").upsert(mapped.slice(i, i + 100), { onConflict: "id" });
        if (error) throw error;
      }
    } else {
      if (deletedIds.length) {
        for (let i = 0; i < deletedIds.length; i += 100) {
          const { error } = await state.client.from("vessel_incidents").delete().in("id", deletedIds.slice(i, i + 100));
          if (error) throw error;
        }
      }
      if (changed.length) {
        const mapped = changed.map(toDbRow);
        for (let i = 0; i < mapped.length; i += 100) {
          const { error } = await state.client.from("vessel_incidents").upsert(mapped.slice(i, i + 100), { onConflict: "id" });
          if (error) throw error;
        }
      }
    }

    if (saveQa) {
      const { error: qaErr } = await state.client.from("app_meta").upsert({
        key: "qa_snapshot",
        value: { sheetMeta: state.sheetMeta, sheetSnapshots: state.sheetSnapshots },
        updated_at: new Date().toISOString(),
      }, { onConflict: "key" });
      if (qaErr) {
        showToast("Судна збережено, але для збереження звірки створіть таблицю app_meta у Supabase", "warning");
      }
    }
  } catch (e) {
    if (throwOnError) throw e;
    showToast("Збережено локально, але помилка синхронізації Supabase: " + (e.message || e), "warning");
  }
}

async function persistCurrentDataset(syncOpts = {}) {
  const payload = {
    generatedAt: new Date().toISOString(),
    incidents: state.incidents,
    sheetMeta: state.sheetMeta,
    sheetSnapshots: state.sheetSnapshots,
  };
  await CacheDB.set("dataset", payload);
  if (syncOpts.saveQa) {
    await CacheDB.set("qaSnapshot", { sheetMeta: state.sheetMeta, sheetSnapshots: state.sheetSnapshots }).catch(() => {});
  }
  await syncRowsToSupabase(syncOpts);
  applyDatasetToState(payload);
  state.lastSync = new Date();
  updateSyncLabel();
  applyAllDataToUi();
}

async function pushAllToSupabase() {
  if (!state.client) return showToast("Спочатку увімкніть режим Supabase у Налаштуваннях", "warning");
  if (!state.incidents.length) return showToast("Немає записів для вивантаження", "warning");
  showLoading("Вивантаження бази в Supabase…");
  try {
    await syncRowsToSupabase({ replaceAll: true, saveQa: true, throwOnError: true });
    hideStatusBanner();
    logAudit("Синхронізація", "ALL", `Вивантажено ${state.incidents.length} записів у Supabase`);
    showToast(`Успішно вивантажено ${state.incidents.length} записів у Supabase`);
  } catch (e) {
    showToast("Помилка Supabase: " + (e.message || e), "danger");
  } finally {
    hideLoading();
  }
}

async function resetToSeedData() {
  const seed = window.SEED_DATA || { incidents: [], sheetMeta: {}, sheetSnapshots: {} };
  await CacheDB.set("dataset", seed);
  await CacheDB.set("qaSnapshot", { sheetMeta: seed.sheetMeta || {}, sheetSnapshots: seed.sheetSnapshots || {} }).catch(() => {});
  state.qaSourceLabel = "Еталонний зріз (seed-data.js)";
  applyDatasetToState(seed);
  if (state.mode === "supabase" && state.client) await syncRowsToSupabase({ replaceAll: true, saveQa: true });
  logAudit("Скидання", "ALL", "Відновлено еталонні дані");
  applyAllDataToUi();
  showToast("Відновлено з еталонного зрізу");
}

function logAudit(action, recordId, summary) {
  const entry = {
    ts: new Date().toLocaleString("uk-UA"),
    operator: state.operator || "Оператор",
    action, recordId: String(recordId), summary: String(summary).slice(0, 140),
  };
  state.auditLog.unshift(entry);
  if (state.auditLog.length > 200) state.auditLog.length = 200;
  CacheDB.set("auditLog", state.auditLog).catch(() => {});
  if (state.mode === "supabase" && state.client) {
    state.client.from("audit_log").insert({
      operator_name: entry.operator, action: entry.action, record_id: entry.recordId, summary: entry.summary,
    }).then(() => {}, () => {});
  }
}

function updateSyncLabel() {
  const el = document.getElementById("lastSyncBadge");
  if (el && state.lastSync) el.textContent = "Оновлено: " + state.lastSync.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
  const navB = document.getElementById("navDatasetBadge");
  if (navB) navB.textContent = `${state.mode === "supabase" ? "Supabase" : "Локально"} · ${state.incidents.length} інц.`;
}

function applyAllDataToUi() {
  updateSyncLabel();
  populateFilterDropdowns();
  renderDashboard();
  renderRegistryTable();
  renderVesselsTab();
  renderQaTab();
  if (state.calendar) renderCalendarTab();
}
