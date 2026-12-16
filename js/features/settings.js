function loadSettings() {
  try {
    const r = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.settings) || "{}");
    state.mode = r.mode || APP_CONFIG.defaultMode || "supabase";
    state.supabaseUrl = r.supabaseUrl !== undefined ? r.supabaseUrl : SUPABASE_DEFAULT_URL;
    state.supabaseKey = r.supabaseKey !== undefined ? r.supabaseKey : SUPABASE_DEFAULT_KEY;
    state.operator = r.operator || "";
    const cols = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.hiddenCols) || "null");
    if (Array.isArray(cols)) state.hiddenCols = new Set(cols);
    const ct = JSON.parse(localStorage.getItem(APP_CONFIG.storageKeys.chartTypes) || "null");
    if (ct) Object.assign(state.chartTypes, ct);
  } catch {
    state.mode = APP_CONFIG.defaultMode;
    state.supabaseUrl = SUPABASE_DEFAULT_URL;
    state.supabaseKey = SUPABASE_DEFAULT_KEY;
  }
  initSupabaseClient();
  updateOperatorBadge();
}

function initSupabaseClient() {
  if (state.mode === "supabase" && state.supabaseUrl && state.supabaseKey && window.supabase) {
    try {
      state.client = window.supabase.createClient(state.supabaseUrl, state.supabaseKey);
    } catch {
      state.client = null;
    }
  } else {
    state.client = null;
  }
}

function updateOperatorBadge() {
  const b = document.getElementById("userBadge");
  if (!b) return;
  b.textContent = state.operator || (state.mode === "supabase" ? "Supabase" : "Локально");
  b.classList.remove("d-none");
}

function openSettingsModal() {
  document.getElementById("cfgMode").value = state.mode;
  document.getElementById("cfgUrl").value = state.supabaseUrl;
  document.getElementById("cfgKey").value = state.supabaseKey;
  document.getElementById("cfgOperator").value = state.operator;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("settingsModal")).show();
}

function resetDefaultConnection() {
  document.getElementById("cfgMode").value = "supabase";
  document.getElementById("cfgUrl").value = SUPABASE_DEFAULT_URL;
  document.getElementById("cfgKey").value = SUPABASE_DEFAULT_KEY;
  showToast("Підставлено вшиті URL та ключ. Натисніть «Зберегти».", "info");
}

async function testSupabaseConnection() {
  const url = document.getElementById("cfgUrl").value.trim();
  const key = document.getElementById("cfgKey").value.trim();
  if (!url || !key || !window.supabase) return showToast("Вкажіть URL та ключ", "danger");
  try {
    const tmp = window.supabase.createClient(url, key);
    const { count, error } = await tmp.from("vessel_incidents").select("id", { count: "exact", head: true });
    if (error) throw error;
    showToast(`З'єднання успішне! Записів у Supabase: ${count ?? 0}`);
  } catch (e) {
    showToast("Помилка Supabase: " + (e.message || e), "danger");
  }
}

async function saveSettingsFromModal() {
  state.mode = document.getElementById("cfgMode").value;
  state.supabaseUrl = document.getElementById("cfgUrl").value.trim();
  state.supabaseKey = document.getElementById("cfgKey").value.trim();
  state.operator = document.getElementById("cfgOperator").value.trim();

  localStorage.setItem(APP_CONFIG.storageKeys.settings, JSON.stringify({
    mode: state.mode,
    supabaseUrl: state.supabaseUrl,
    supabaseKey: state.supabaseKey,
    operator: state.operator,
  }));

  initSupabaseClient();
  updateOperatorBadge();
  bootstrap.Modal.getInstance(document.getElementById("settingsModal")).hide();
  showToast("Налаштування збережено");
  await loadAllData(true);
}
