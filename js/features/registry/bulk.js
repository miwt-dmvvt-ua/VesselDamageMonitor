function updateBulkBar() {
  const bar = document.getElementById("regBulkBar"), cnt = document.getElementById("regBulkCount");
  if (bar && cnt) { cnt.textContent = state.selectedIds.size; bar.classList.toggle("d-none", !state.selectedIds.size); }
}
async function bulkUpdateStatus(st) {
  let n = 0; state.incidents.forEach(x => { if (state.selectedIds.has(x.id)) { x.statusRaw = st; n++; } });
  logAudit("Масова зміна", `${n} шт.`, st); state.selectedIds.clear(); await persistCurrentDataset(); showToast(`Оновлено: ${n}`);
}
async function bulkDeleteSelected() {
  if (!state.selectedIds.size || !(await confirmDialog("Видалення", `Видалити ${state.selectedIds.size} записів?`))) return;
  const n = state.selectedIds.size; state.incidents = state.incidents.filter(x => !state.selectedIds.has(x.id)); state.selectedIds.clear();
  logAudit("Масове видалення", `${n} шт.`, "Видалено"); await persistCurrentDataset(); showToast(`Видалено: ${n}`, "warning");
}
