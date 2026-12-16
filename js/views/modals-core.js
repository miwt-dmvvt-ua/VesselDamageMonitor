Views.addModal(`
<div class="modal fade" id="incidentModal" tabindex="-1"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-title" id="incModalTitle">Інцидент</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body">
    <input type="hidden" id="incId" />
    <div class="row g-2 mb-2">
      <div class="col-md-2"><label class="form-label small">№ з/п</label><input type="number" id="incSeq" class="form-control form-control-sm" /></div>
      <div class="col-md-2"><label class="form-label small">Рік</label><input type="number" id="incYear" class="form-control form-control-sm" /></div>
      <div class="col-md-4"><label class="form-label small">Місяць (мітка)</label><input type="text" id="incMonth" class="form-control form-control-sm" /></div>
      <div class="col-md-4"><label class="form-label small">Категорія</label><select id="incCategory" class="form-select form-select-sm"><option>ТФ</option><option>ДФ</option><option>Інші</option><option>ГТС / Буфер</option><option>Поза АМПУ</option></select></div>
    </div>
    <div class="mb-2"><label class="form-label small fw-semibold">Судно (назва, тип, IMO, прапор) *</label><textarea id="incVesselRaw" class="form-control form-control-sm" rows="2"></textarea></div>
    <div class="row g-2 mb-2">
      <div class="col-md-6"><label class="form-label small">Вантаж</label><textarea id="incCargoRaw" class="form-control form-control-sm" rows="2"></textarea></div>
      <div class="col-md-6"><label class="form-label small">Місцезнаходження (порт, причал)</label><textarea id="incLocationRaw" class="form-control form-control-sm" rows="2"></textarea></div>
    </div>
    <div class="mb-2"><label class="form-label small">Час, дата, причини та характер пошкоджень</label><textarea id="incDamageRaw" class="form-control form-control-sm" rows="3"></textarea></div>
    <div class="row g-2 mb-2">
      <div class="col-md-6"><label class="form-label small">Постраждалі</label><textarea id="incCasualtiesRaw" class="form-control form-control-sm" rows="2"></textarea></div>
      <div class="col-md-6"><label class="form-label small">Заходи щодо відновлення</label><textarea id="incMeasuresRaw" class="form-control form-control-sm" rows="2"></textarea></div>
    </div>
    <div><label class="form-label small">Поточний стан та місцезнаходження</label><textarea id="incStatusRaw" class="form-control form-control-sm" rows="2"></textarea></div>
  </div>
  <div class="modal-footer justify-content-between">
    <button type="button" class="btn btn-outline-danger btn-sm" id="incModalDeleteBtn">Видалити</button>
    <div class="d-flex gap-2"><button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Скасувати</button><button type="button" class="btn btn-primary btn-sm" id="incModalSaveBtn">Зберегти</button></div>
  </div>
</div></div></div>

<div class="modal fade" id="settingsModal" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-title">Налаштування підключення та Резервна копія</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body">
    <div class="mb-2"><label class="form-label small">ПІБ оператора (для журналу змін)</label><input type="text" id="cfgOperator" class="form-control form-control-sm" placeholder="Напр.: Іваненко О.І." /></div>
    <div class="mb-2"><label class="form-label small">Режим зберігання</label><select id="cfgMode" class="form-select form-select-sm"><option value="supabase">Хмарна БД Supabase (з офлайн-кешем)</option><option value="local">Лише локально (IndexedDB + Seed)</option></select></div>
    <div class="mb-2"><label class="form-label small">Supabase URL</label><input type="url" id="cfgUrl" class="form-control form-control-sm font-monospace" /></div>
    <div class="mb-2"><label class="form-label small">Supabase Publishable Key</label><input type="text" id="cfgKey" class="form-control form-control-sm font-monospace" /></div>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <button type="button" class="btn btn-sm btn-outline-info" id="btnTestSupabase"><i class="bi bi-plug me-1"></i>Перевірити з'єднання</button>
      <button type="button" class="btn btn-sm btn-outline-secondary" id="btnResetConnDefaults">Вшиті за замовчуванням</button>
      <button type="button" class="btn btn-sm btn-outline-success" id="btnPushToSupabase">Вивантажити базу в Supabase</button>
    </div>
    <hr />
    <div class="small fw-semibold text-muted mb-2">Резервна копія та відновлення</div>
    <div class="d-flex flex-wrap gap-2">
      <button type="button" class="btn btn-sm btn-outline-primary" id="btnExportJson">Скачати JSON</button>
      <label class="btn btn-sm btn-outline-secondary mb-0">Відновити JSON<input type="file" id="jsonBackupInput" accept=".json" class="d-none" /></label>
      <button type="button" class="btn btn-sm btn-outline-warning" id="btnResetSeed">Скинути до еталону</button>
    </div>
  </div>
  <div class="modal-footer"><button type="button" class="btn btn-primary btn-sm" id="btnSaveSettings">Зберегти</button></div>
</div></div></div>

<div class="modal fade" id="confirmModal" tabindex="-1"><div class="modal-dialog modal-sm modal-dialog-centered"><div class="modal-content">
  <div class="modal-header"><h6 class="modal-title" id="confirmModalTitle">Підтвердження</h6></div>
  <div class="modal-body small" id="confirmModalBody"></div>
  <div class="modal-footer"><button type="button" class="btn btn-sm btn-secondary" data-bs-dismiss="modal">Ні</button><button type="button" class="btn btn-sm btn-danger" id="confirmModalOk">Так</button></div>
</div></div></div>
`);
