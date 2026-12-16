Views.addModal(`
<div class="modal fade" id="vesselDossierModal" tabindex="-1"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-title" id="dossierTitle">Досьє судна</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body"><div class="mb-3" id="dossierSummary"></div><div id="dossierTimeline"></div></div>
</div></div></div>

<div class="modal fade" id="portsModal" tabindex="-1"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-title">Зведення за портами та акваторіями</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body"><table class="table table-sm mb-0"><thead><tr><th>Порт / Локація</th><th>Регіон</th><th class="text-center">Інцидентів</th><th class="text-center">ТФ</th><th class="text-center">Затонуло</th><th class="text-center">Заг/Пор</th></tr></thead><tbody id="portsModalBody"></tbody></table></div>
</div></div></div>

<div class="modal fade" id="auditModal" tabindex="-1"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-title">Журнал дій оператора</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body"><table class="table table-sm mb-0"><thead><tr><th>Час</th><th>Оператор</th><th>Дія</th><th>Опис</th></tr></thead><tbody id="auditModalBody"></tbody></table></div>
  <div class="modal-footer"><button type="button" class="btn btn-sm btn-outline-primary" id="btnAuditCsv">Експорт CSV</button><button type="button" class="btn btn-sm btn-outline-danger" id="btnAuditClear">Очистити</button></div>
</div></div></div>
`);
