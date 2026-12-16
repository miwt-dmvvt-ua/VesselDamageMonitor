function renderChartSwitcher(key, modes) {
  const cur = state.chartTypes[key] || modes[0].type;
  return `<div class="psm-chart-switcher no-print">` + modes.map(m => `<button type="button" class="psm-chart-switcher__btn ${cur===m.type?"is-active":""}" data-chart-key="${esc(key)}" data-chart-mode="${esc(m.type)}">${esc(m.label)}</button>`).join("") + `</div>`;
}
function bindChartSwitchers() {
  document.querySelectorAll("[data-chart-mode]").forEach(b => b.addEventListener("click", () => {
    state.chartTypes[b.dataset.chartKey] = b.dataset.chartMode;
    localStorage.setItem(APP_CONFIG.storageKeys.chartTypes, JSON.stringify(state.chartTypes));
    renderDashboard();
  }));
}
