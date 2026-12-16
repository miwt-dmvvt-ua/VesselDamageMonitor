Views.addTab("tabQa", `
<div class="row g-3">
  <div class="col-lg-5">
    <div class="card p-3 mb-3">
      <h6 class="fw-bold mb-2"><i class="bi bi-file-earmark-arrow-up me-1"></i>Імпорт оновленого .xlsx у браузері</h6>
      <p class="small text-muted">Перетягніть робочу книгу Excel (5 аркушів), щоб оновити реєстр і перерахувати звірку.</p>
      <div class="dropzone-box" id="xlsxDropzone"><i class="bi bi-cloud-upload fs-2 text-primary"></i><div class="fw-semibold mt-1">Натисніть або перетягніть .xlsx файл</div><input type="file" id="xlsxFileInput" accept=".xlsx" class="d-none" /></div>
    </div>
    <div class="card p-3">
      <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
        <h6 class="fw-bold mb-0">Звірка підсумків по аркушах</h6>
        <button type="button" class="btn btn-sm btn-outline-primary" id="btnSyncQaFromDb"><i class="bi bi-arrow-repeat me-1"></i>Синхронізувати з БД</button>
      </div>
      <div class="small text-muted mb-2" id="qaSourceBadge"></div>
      <div class="table-responsive"><table class="table table-sm mb-0"><thead><tr><th>Аркуш</th><th>Зріз</th><th>Заявлено</th><th>Рядків</th><th>ТФ</th><th>Статус</th></tr></thead><tbody id="qaReconBody"></tbody></table></div>
    </div>
  </div>
  <div class="col-lg-7"><div class="card p-3"><h6 class="fw-bold mb-2">Виявлені зауваження до якості даних (QA)</h6><div id="qaIssuesList" style="max-height:560px;overflow:auto;"></div></div></div>
</div>
`);
