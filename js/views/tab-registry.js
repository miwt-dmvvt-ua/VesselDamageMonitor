Views.addTab("tabRegistry", `
<div class="card p-3 mb-3 no-print">
  <div class="row g-2 align-items-center">
    <div class="col-md-3"><input type="search" id="regSearch" class="form-control form-control-sm" placeholder="Пошук: назва, IMO, порт, прапор… (/)" /></div>
    <div class="col-auto"><select id="regYearFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regRegionFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regPortFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regCategoryFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regWeaponFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regStatusFilter" class="form-select form-select-sm"></select></div>
    <div class="col-auto"><select id="regSortSelect" class="form-select form-select-sm"><option value="chrono_desc">Новіші зверху</option><option value="chrono_asc">Старіші зверху</option><option value="severity_desc">За критичністю</option></select></div>
  </div>
  <div class="d-flex flex-wrap gap-3 align-items-center justify-content-between mt-2 pt-2 border-top">
    <div class="d-flex flex-wrap gap-3 align-items-center">
      <div class="form-check form-check-inline mb-0"><input class="form-check-input" type="checkbox" id="regChkCasualties"><label class="form-check-label small" for="regChkCasualties">З постраждалими</label></div>
      <div class="form-check form-check-inline mb-0"><input class="form-check-input" type="checkbox" id="regChkSunken"><label class="form-check-label small" for="regChkSunken">Лише затонулі</label></div>
      <div class="form-check form-check-inline mb-0"><input class="form-check-input" type="checkbox" id="regChkRepeat"><label class="form-check-label small" for="regChkRepeat">Повторні</label></div>
      <span class="badge bg-light text-dark border" id="regCountBadge">0</span>
    </div>
    <div class="d-flex gap-2">
      <div class="dropdown"><button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="outside">Колонки</button><div class="dropdown-menu dropdown-menu-end" id="regColsMenu"></div></div>
      <button type="button" class="btn btn-sm btn-outline-secondary" id="regResetBtn">Скинути</button>
      <button type="button" class="btn btn-sm btn-outline-success" id="regExportFilteredBtn"><i class="bi bi-download me-1"></i>Вибірка XLSX</button>
      <button type="button" class="btn btn-sm btn-primary" id="regAddBtn"><i class="bi bi-plus-lg me-1"></i>Додати</button>
    </div>
  </div>
  <div id="regBulkBar" class="alert alert-primary d-none d-flex align-items-center justify-content-between py-2 mt-2 mb-0">
    <span class="small fw-semibold">Обрано: <b id="regBulkCount">0</b></span>
    <div class="d-flex gap-2">
      <button type="button" class="btn btn-sm btn-outline-primary" data-bulk-status="Вийшло з порту / В експлуатації">Позначити «Вийшло з порту»</button>
      <button type="button" class="btn btn-sm btn-outline-danger" id="regBulkDeleteBtn">Видалити обрані</button>
    </div>
  </div>
</div>
<div class="table-wrap"><table class="table table-hover table-sm mb-0"><thead><tr>
  <th class="no-print"><input type="checkbox" class="form-check-input" id="regSelectAll"></th>
  <th class="col-seq">№</th><th class="col-date">Дата</th><th class="col-vessel">Судно</th><th class="col-category">Кат.</th>
  <th class="col-port">Порт / Місце</th><th class="col-region">Регіон</th><th class="col-weapon">Причина / Характер</th>
  <th class="col-casualties">Постраждалі</th><th class="col-consequences">Наслідки</th><th class="col-status">Стан</th>
  <th class="col-cargo">Вантаж</th><th class="col-measures">Заходи</th><th class="no-print">Дії</th>
</tr></thead><tbody id="regTableBody"></tbody></table></div>
<div class="d-flex justify-content-between align-items-center mt-2 no-print">
  <span class="small text-muted" id="regPaginationInfo"></span>
  <div class="btn-group btn-group-sm"><button class="btn btn-outline-secondary" id="regPrevPage">Назад</button><button class="btn btn-outline-secondary" id="regNextPage">Вперед</button></div>
</div>
`);
