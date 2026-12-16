function exportBackupJson() {
  downloadBlob(new Blob([JSON.stringify({ exportedAt:new Date().toISOString(), incidents:state.incidents, sheetMeta:state.sheetMeta }, null, 2)], { type:"application/json" }), `backup_${todayLocal()}.json`);
  showToast("JSON збережено");
}
async function importBackupJson(file) {
  if (!file) return;
  try {
    const d = JSON.parse(await file.text()); if (!Array.isArray(d.incidents)) throw new Error("Невірний формат");
    state.incidents = d.incidents.map(enrichIncident); if (d.sheetMeta) state.sheetMeta = d.sheetMeta;
    logAudit("Відновлення JSON", file.name, `${state.incidents.length} записів`); await persistCurrentDataset({ replaceAll: true, saveQa: true }); showToast("Відновлено з JSON");
  } catch (e) { showToast("Помилка JSON: " + e.message, "danger"); }
}
