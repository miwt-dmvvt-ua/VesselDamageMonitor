document.addEventListener("DOMContentLoaded", async () => {
  Views.mount();
  loadSettings();
  renderColumnsMenu();
  applyColumnVisibility();
  bindGlobalEvents();
  await loadAllData();
});

function bindGlobalEvents() {
  document.querySelectorAll("[data-nav-action]").forEach((b) => b.addEventListener("click", () => {
    const act = b.dataset.navAction;
    if (act === "ports") openPortsModal();
    else if (act === "audit") openAuditModal();
    else if (act === "config") openSettingsModal();
    else if (act === "excel") exportFullWorkbook();
    else if (act === "pdf") exportPdfReport();
    else if (act === "print") { document.getElementById("printDateLabel").textContent = fmtDate(todayLocal()); window.print(); }
    else if (act === "refresh") loadAllData(true);
  }));

  document.body.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    e.preventDefault();
    if (el.dataset.action === "edit-inc") openIncidentModal(el.dataset.id);
    else if (el.dataset.action === "open-vessel") openVesselDossier(el.dataset.key);
  });

  document.querySelectorAll("[data-kpi-jump]").forEach((c) => c.addEventListener("click", () => {
    const j = c.dataset.kpiJump;
    if (j === "tf") applyQuickNavFilter({ category: "ТФ" });
    else if (j === "sunken") applyQuickNavFilter({ onlySunken: true });
    else if (j === "cas") applyQuickNavFilter({ onlyCasualties: true });
    else if (j === "danube") applyQuickNavFilter({ region: "Дунай" });
    else applyQuickNavFilter({});
  }));

  const onDash = () => {
    state.dashFilters.year = document.getElementById("dashYearFilter").value;
    state.dashFilters.region = document.getElementById("dashRegionFilter").value;
    state.dashFilters.onlyCasualties = document.getElementById("dashChkCas").checked;
    state.dashFilters.onlyRepeat = document.getElementById("dashChkRep").checked;
    renderDashboard();
  };
  ["dashYearFilter","dashRegionFilter","dashChkCas","dashChkRep"].forEach(id => document.getElementById(id)?.addEventListener("change", onDash));

  const onReg = () => {
    state.filters.search = document.getElementById("regSearch").value;
    state.filters.year = document.getElementById("regYearFilter").value;
    state.filters.region = document.getElementById("regRegionFilter").value;
    state.filters.port = document.getElementById("regPortFilter").value;
    state.filters.category = document.getElementById("regCategoryFilter").value;
    state.filters.weapon = document.getElementById("regWeaponFilter").value;
    state.filters.status = document.getElementById("regStatusFilter").value;
    state.filters.sort = document.getElementById("regSortSelect").value;
    state.filters.onlyCasualties = document.getElementById("regChkCasualties").checked;
    state.filters.onlySunken = document.getElementById("regChkSunken").checked;
    state.filters.onlyRepeat = document.getElementById("regChkRepeat").checked;
    state.filters.page = 1;
    renderRegistryTable();
  };
  document.getElementById("regSearch")?.addEventListener("input", debounce(onReg, 160));
  ["regYearFilter","regRegionFilter","regPortFilter","regCategoryFilter","regWeaponFilter","regStatusFilter","regSortSelect","regChkCasualties","regChkSunken","regChkRepeat"].forEach(id => document.getElementById(id)?.addEventListener("change", onReg));

  document.getElementById("regResetBtn")?.addEventListener("click", () => resetAllFilters(false));
  document.getElementById("regAddBtn")?.addEventListener("click", () => openIncidentModal(null));
  document.getElementById("regExportFilteredBtn")?.addEventListener("click", exportFilteredExcel);
  document.getElementById("regPrevPage")?.addEventListener("click", () => { state.filters.page--; renderRegistryTable(); });
  document.getElementById("regNextPage")?.addEventListener("click", () => { state.filters.page++; renderRegistryTable(); });
  document.querySelectorAll("[data-bulk-status]").forEach(b => b.addEventListener("click", () => bulkUpdateStatus(b.dataset.bulkStatus)));
  document.getElementById("regBulkDeleteBtn")?.addEventListener("click", bulkDeleteSelected);

  const onVes = () => {
    state.vesselFilters.search = document.getElementById("vesSearch").value;
    state.vesselFilters.region = document.getElementById("vesRegionFilter").value;
    state.vesselFilters.onlyMulti = document.getElementById("vesChkMulti").checked;
    state.vesselFilters.onlySunken = document.getElementById("vesChkSunken").checked;
    renderVesselsTab();
  };
  document.getElementById("vesSearch")?.addEventListener("input", debounce(onVes, 160));
  ["vesRegionFilter","vesChkMulti","vesChkSunken"].forEach(id => document.getElementById(id)?.addEventListener("change", onVes));

  document.getElementById("incModalSaveBtn")?.addEventListener("click", saveIncidentFromModal);
  document.getElementById("incModalDeleteBtn")?.addEventListener("click", deleteIncidentFromModal);
  document.getElementById("btnSaveSettings")?.addEventListener("click", saveSettingsFromModal);
  document.getElementById("btnResetConnDefaults")?.addEventListener("click", resetDefaultConnection);
  document.getElementById("btnTestSupabase")?.addEventListener("click", testSupabaseConnection);
  document.getElementById("btnPushToSupabase")?.addEventListener("click", pushAllToSupabase);
  document.getElementById("btnExportJson")?.addEventListener("click", exportBackupJson);
  document.getElementById("jsonBackupInput")?.addEventListener("change", (e) => importBackupJson(e.target.files[0]));
  document.getElementById("btnResetSeed")?.addEventListener("click", async () => { if (await confirmDialog("Скидання", "Повернути еталонні дані?")) await resetToSeedData(); });
  document.getElementById("btnAuditCsv")?.addEventListener("click", exportAuditCsv);
  document.getElementById("btnAuditClear")?.addEventListener("click", clearAuditLog);

  const dz = document.getElementById("xlsxDropzone"), fi = document.getElementById("xlsxFileInput");
  if (dz && fi) {
    dz.addEventListener("click", () => fi.click());
    fi.addEventListener("change", () => { if (fi.files[0]) handleXlsxUpload(fi.files[0]); fi.value = ""; });
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("drag-over"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("drag-over"));
    dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("drag-over"); if (e.dataTransfer.files[0]) handleXlsxUpload(e.dataTransfer.files[0]); });
  }

  document.querySelector('#mainTabs button[data-bs-target="#tabCalendar"]')?.addEventListener("shown.bs.tab", () => { renderCalendarTab(); refreshCalendarSize(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)) {
      const r = document.getElementById("regSearch"); if (r && document.getElementById("tabRegistry").classList.contains("active")) { e.preventDefault(); r.focus(); }
    }
  });
}
