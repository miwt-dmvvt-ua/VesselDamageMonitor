function loadSettings() {
  try {
    const r = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.settings) || "{}");
    state.mode = r.mode === "supabase" ? "supabase" : "local"; state.supabaseUrl = r.supabaseUrl || ""; state.supabaseKey = r.supabaseKey || ""; state.operator = r.operator || "";
    const cols = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.hiddenCols) || "null"); if (Array.isArray(cols)) state.hiddenCols = new Set(cols);
    const ct = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.chartTypes) || "null"); if (ct) Object.assign(state.chartTypes, ct);
  } catch {}
  state.client = (state.mode === "supabase" && state.supabaseUrl && state.supabaseKey && window.supabase) ? window.supabase.createClient(state.supabaseUrl, state.supabaseKey) : null;
  const b = document.getElementById("userBadge"); if (b) { b.textContent = state.operator; b.classList.toggle("d-none", !state.operator); }
}
function openSettingsModal() {
  document.getElementById("cfgMode").value = state.mode; document.getElementById("cfgUrl").value = state.supabaseUrl;
  document.getElementById("cfgKey").value = state.supabaseKey; document.getElementById("cfgOperator").value = state.operator;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("settingsModal")).show();
}
async function saveSettingsFromModal() {
  state.mode = document.getElementById("cfgMode").value; state.supabaseUrl = document.getElementById("cfgUrl").value.trim();
  state.supabaseKey = document.getElementById("cfgKey").value.trim(); state.operator = document.getElementById("cfgOperator").value.trim();
  localStorage.setItem(APP_CONFIG.storageKeys.settings, JSON.stringify({ mode: state.mode, supabaseUrl: state.supabaseUrl, supabaseKey: state.supabaseKey, operator: state.operator }));
  loadSettings(); bootstrap.Modal.getInstance(document.getElementById("settingsModal")).hide(); showToast("Налаштування збережено"); await loadAllData(true);
}
