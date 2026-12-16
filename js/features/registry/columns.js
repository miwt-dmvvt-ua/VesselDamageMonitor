function renderColumnsMenu() {
  const w = document.getElementById("regColsMenu"); if (!w) return;
  w.innerHTML = REG_COLS.map(c => `<label class="dropdown-item d-flex align-items-center gap-2 small"><input type="checkbox" class="form-check-input m-0" ${!state.hiddenCols.has(c.key)?"checked":""} ${c.required?"disabled":""} data-col-toggle="${esc(c.key)}"><span>${esc(c.label)}</span></label>`).join("");
  w.querySelectorAll("[data-col-toggle]").forEach(cb => cb.addEventListener("change", () => {
    if (cb.checked) state.hiddenCols.delete(cb.dataset.colToggle); else state.hiddenCols.add(cb.dataset.colToggle);
    localStorage.setItem(APP_CONFIG.storageKeys.hiddenCols, JSON.stringify([...state.hiddenCols])); applyColumnVisibility();
  }));
}
function applyColumnVisibility() { const el = document.getElementById("regColsCss"); if (el) el.textContent = [...state.hiddenCols].map(k => `.col-${k}{display:none!important;}`).join("\n"); }
