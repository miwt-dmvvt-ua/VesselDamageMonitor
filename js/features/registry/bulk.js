function updateBulkBar() {
  const bar = document.getElementById("regBulkBar"), cnt = document.getElementById("regBulkCount");
  if (bar && cnt) { cnt.textContent = state.selectedIds.size; bar.classList.toggle("d-none", !state.selectedIds.size); }
}

async function bulkUpdateStatus(st) {
  const changed = [];
  state.incidents.forEach(x => { if (state.selectedIds.has(x.id)) { x.statusRaw = st; changed.push(x); } });
  logAudit("Масова зміна", `${changed.length} шт.`, st);
  state.selectedIds.clear();
  await persistCurrentDataset({ changed });
  showToast(`Оновлено: ${changed.length}`);
}

async function bulkDeleteSelected() {
  if (!state.selectedIds.size || !(await confirmDialog("Видалення", `Видалити ${state.selectedIds.size} записів?`))) return;
  const deletedIds = [...state.selectedIds];
  state.incidents = state.incidents.filter(x => !state.selectedIds.has(x.id));
  state.selectedIds.clear();
  logAudit("Масове видалення", `${deletedIds.length} шт.`, "Видалено");
  await persistCurrentDataset({ deletedIds });
  showToast(`Видалено: ${deletedIds.length}`, "warning");
}
