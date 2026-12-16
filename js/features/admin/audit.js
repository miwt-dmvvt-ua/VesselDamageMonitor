function openAuditModal() {
  const tb = document.getElementById("auditModalBody");
  if (tb) tb.innerHTML = state.auditLog.slice(0,50).map(a => `<tr><td class="small">${esc(a.ts)}</td><td class="small">${esc(a.operator)}</td><td><span class="badge bg-light text-dark border">${esc(a.action)}</span></td><td class="small">${esc(a.summary)}</td></tr>`).join("") || `<tr><td colspan="4" class="text-center text-muted py-3">Порожньо</td></tr>`;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("auditModal")).show();
}
function exportAuditCsv() {
  const lines = ["Час;Оператор;Дія;Запис;Опис", ...state.auditLog.map(a => [a.ts,a.operator,a.action,a.recordId,a.summary].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";"))];
  downloadBlob(new Blob(["\uFEFF"+lines.join("\n")], { type:"text/csv;charset=utf-8;" }), `audit_${todayLocal()}.csv`);
}
async function clearAuditLog() {
  if (!(await confirmDialog("Журнал", "Очистити журнал?"))) return;
  state.auditLog = []; await CacheDB.set("auditLog", []); openAuditModal();
}
