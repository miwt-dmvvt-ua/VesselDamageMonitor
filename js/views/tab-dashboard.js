Views.addTab("tabDashboard", `
<div class="card p-3 mb-3 no-print">
  <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
    <div class="d-flex flex-wrap gap-2 align-items-center">
      <select id="dashYearFilter" class="form-select form-select-sm" style="width:auto"></select>
      <select id="dashRegionFilter" class="form-select form-select-sm" style="width:auto"></select>
      <div class="form-check form-switch ms-2 mb-0"><input class="form-check-input" type="checkbox" id="dashChkCas"><label class="form-check-label small" for="dashChkCas">Лише з постраждалими</label></div>
      <div class="form-check form-switch ms-2 mb-0"><input class="form-check-input" type="checkbox" id="dashChkRep"><label class="form-check-label small" for="dashChkRep">Повторно уражені</label></div>
    </div>
    <div class="d-flex gap-2">
      <button type="button" class="btn btn-sm btn-success" data-nav-action="excel"><i class="bi bi-file-earmark-excel me-1"></i>Повний звіт (Excel)</button>
    </div>
  </div>
</div>

<div class="row g-3 mb-3">
  <div class="col-6 col-xl"><div class="card kpi-card p-3 border-top border-4 border-primary" data-kpi-jump="all"><div class="text-muted small">Усього інцидентів</div><h2 class="fw-bold mb-0 tabular-nums" id="kpiTotal">0</h2><div class="kpi-sub" id="kpiTotalSub"></div></div></div>
  <div class="col-6 col-xl"><div class="card kpi-card p-3 border-top border-4 border-success" data-kpi-jump="tf"><div class="text-muted small">Торговельний флот (ТФ)</div><h2 class="fw-bold mb-0 tabular-nums text-success" id="kpiTf">0</h2><div class="kpi-sub" id="kpiTfSub"></div></div></div>
  <div class="col-6 col-xl"><div class="card kpi-card p-3 border-top border-4 border-danger" data-kpi-jump="sunken"><div class="text-muted small">Затонулі / На ґрунті</div><h2 class="fw-bold mb-0 tabular-nums text-danger" id="kpiSunken">0</h2><div class="kpi-sub" id="kpiSunkenSub"></div></div></div>
  <div class="col-6 col-xl"><div class="card kpi-card p-3 border-top border-4 border-warning" data-kpi-jump="cas"><div class="text-muted small">Постраждалі (усього)</div><h2 class="fw-bold mb-0 tabular-nums text-warning" id="kpiCasualties">0</h2><div class="kpi-sub" id="kpiCasualtiesSub"></div></div></div>
  <div class="col-12 col-xl"><div class="card kpi-card p-3 border-top border-4 border-dark" data-kpi-jump="danube"><div class="text-muted small">Дунайський кластер</div><h2 class="fw-bold mb-0 tabular-nums" id="kpiDanube">0</h2><div class="kpi-sub" id="kpiDanubeSub"></div></div></div>
</div>

<div class="card p-3 mb-3"><div class="small fw-semibold text-muted mb-2">Розподіл за поточним станом суден (клік — перехід у реєстр):</div><div class="d-flex flex-wrap gap-2" id="statusPillsRow"></div></div>

<div class="row g-3 mb-3">
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Динаміка уражень (роки / місяці)</h6><div id="swTimeline"></div></div><div class="psm-chart-viewport"><canvas id="chartTimeline"></canvas></div></div></div>
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Топ-10 портів та акваторій</h6><div id="swPorts"></div></div><div class="psm-chart-viewport"><canvas id="chartPorts"></canvas></div></div></div>
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Засоби ураження та причини</h6><div id="swWeapons"></div></div><div class="psm-chart-viewport"><canvas id="chartWeapons"></canvas></div></div></div>
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Флот / Режим навігації (UKMTO) / Прапори</h6><div id="swCategories"></div></div><div class="psm-chart-viewport"><canvas id="chartCategories"></canvas></div></div></div>
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Профіль вантажів під ударом (UNCTAD)</h6><div id="swCargo"></div></div><div class="psm-chart-viewport"><canvas id="chartCargo"></canvas></div></div></div>
  <div class="col-lg-6"><div class="card p-3 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Класифікація тяжкості інцидентів (стандарт IMO)</h6><div id="swSeverity"></div></div><div class="psm-chart-viewport"><canvas id="chartSeverity"></canvas></div></div></div>
</div>

<div class="row g-3">
  <div class="col-lg-5"><div class="card p-3 h-100 d-flex flex-column justify-content-between">
    <div>
      <h6 class="fw-bold mb-3">Критичні наслідки та операційний профіль</h6>
      <div class="horizon-grid mb-3">
        <div class="horizon-tile border-start border-4 border-danger" data-kpi-jump="all"><div class="small text-muted">Пожежі на борту</div><div class="h5 fw-bold text-danger mb-0 tabular-nums" id="tileFires">0</div></div>
        <div class="horizon-tile border-start border-4 border-primary" data-kpi-jump="all"><div class="small text-muted">Водотічність</div><div class="h5 fw-bold text-primary mb-0 tabular-nums" id="tileFloods">0</div></div>
        <div class="horizon-tile border-start border-4 border-warning" data-kpi-jump="all"><div class="small text-muted">Розлив ПММ / олії</div><div class="h5 fw-bold text-warning mb-0 tabular-nums" id="tilePollutions">0</div></div>
        <div class="horizon-tile border-start border-4 border-dark" data-kpi-jump="all"><div class="small text-muted">Каховська ГЕС</div><div class="h5 fw-bold text-dark mb-0 tabular-nums" id="tileKakhovka">0</div></div>
      </div>
    </div>
    <div class="border-top pt-2">
      <div class="small fw-semibold text-muted mb-2">Обставини в момент ураження:</div>
      <div class="d-flex justify-content-between small py-1 border-bottom"><span>У русі (морський коридор / канал)</span><b class="tabular-nums" id="riskCorridor">0</b></div>
      <div class="d-flex justify-content-between small py-1 border-bottom"><span>На рейді / якірній стоянці</span><b class="tabular-nums" id="riskRoads">0</b></div>
      <div class="d-flex justify-content-between small py-1 border-bottom"><span>У довготривалому відстої / під арештом</span><b class="tabular-nums" id="riskLayup">0</b></div>
      <div class="d-flex justify-content-between small py-1"><span>Без екіпажу на борту</span><b class="tabular-nums" id="riskNoCrew">0</b></div>
    </div>
  </div></div>
  <div class="col-lg-7"><div class="card p-3 h-100"><h6 class="fw-bold mb-2">Багаторазово уражені судна (ТОП)</h6><div class="table-responsive"><table class="table table-sm mb-0"><thead><tr><th>Судно</th><th>Порт</th><th class="text-center">Атак</th><th>Поточний стан</th></tr></thead><tbody id="repeatVesselsTableBody"></tbody></table></div></div></div>
</div>
`);
