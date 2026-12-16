Views.addTab("tabVessels", `
<div class="card p-3 mb-3 no-print">
  <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
    <div class="d-flex flex-wrap gap-2 align-items-center">
      <input type="search" id="vesSearch" class="form-control form-control-sm" style="width:240px" placeholder="Назва судна, IMO, прапор…" />
      <select id="vesRegionFilter" class="form-select form-select-sm" style="width:auto"></select>
      <div class="form-check form-check-inline mb-0 ms-2"><input class="form-check-input" type="checkbox" id="vesChkMulti"><label class="form-check-label small" for="vesChkMulti">Повторні (≥2)</label></div>
      <div class="form-check form-check-inline mb-0"><input class="form-check-input" type="checkbox" id="vesChkSunken"><label class="form-check-label small" for="vesChkSunken">Затонулі</label></div>
    </div>
    <span class="small fw-semibold text-muted" id="vesStatsLabel"></span>
  </div>
</div>
<div class="table-wrap"><table class="table table-hover table-sm mb-0"><thead><tr><th>Судно / IMO</th><th>Прапор</th><th>Категорія</th><th>Остання локація</th><th class="text-center">Атак</th><th>Постраждалі</th><th>Поточний стан</th><th class="no-print">Досьє</th></tr></thead><tbody id="vesTableBody"></tbody></table></div>
`);
