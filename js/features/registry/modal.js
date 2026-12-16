function openIncidentModal(id = null) {
  const inc = id ? state.incidents.find(x => x.id === id) : null;
  const curY = new Date().getFullYear();
  const targetY = inc ? inc.year : curY;
  document.getElementById("incId").value = inc ? inc.id : "";
  document.getElementById("incYear").value = targetY;
  document.getElementById("incSeq").value = inc ? inc.seq : (Math.max(0, ...state.incidents.filter(x=>x.year===targetY).map(x=>x.seq)) + 1);
  document.getElementById("incMonth").value = inc ? (inc.monthLabel || "") : "";
  document.getElementById("incCategory").value = inc ? inc.category : "ТФ";
  document.getElementById("incVesselRaw").value = inc ? inc.vesselRaw : "";
  document.getElementById("incCargoRaw").value = inc ? inc.cargoRaw : "";
  document.getElementById("incLocationRaw").value = inc ? inc.locationRaw : "";
  document.getElementById("incDamageRaw").value = inc ? inc.damageRaw : "";
  document.getElementById("incCasualtiesRaw").value = inc ? inc.casualtiesRaw : "";
  document.getElementById("incMeasuresRaw").value = inc ? inc.measuresRaw : "";
  document.getElementById("incStatusRaw").value = inc ? inc.statusRaw : "";
  const titleEl = document.getElementById("incModalTitle");
  titleEl.innerHTML = inc
    ? `${flagSvgHtml(inc.flag)} <span class="ms-1">Інцидент № ${inc.seq} (${inc.year}) — ${esc(inc.vesselName)}</span>`
    : "Новий інцидент";
  document.getElementById("incModalDeleteBtn").classList.toggle("d-none", !inc);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("incidentModal")).show();
}

async function saveIncidentFromModal() {
  const id = document.getElementById("incId").value.trim();
  const v = document.getElementById("incVesselRaw").value.trim();
  if (!v) return showToast("Вкажіть дані судна", "danger");
  const yr = parseInt(document.getElementById("incYear").value, 10) || new Date().getFullYear();
  const p = {
    id: id || uid(), sheet: "Загальна", seq: parseInt(document.getElementById("incSeq").value, 10) || 1,
    year: yr, monthLabel: document.getElementById("incMonth").value.trim(),
    categoryFromColor: document.getElementById("incCategory").value, vesselRaw: v,
    cargoRaw: document.getElementById("incCargoRaw").value.trim(), locationRaw: document.getElementById("incLocationRaw").value.trim(),
    damageRaw: document.getElementById("incDamageRaw").value.trim(), casualtiesRaw: document.getElementById("incCasualtiesRaw").value.trim(),
    measuresRaw: document.getElementById("incMeasuresRaw").value.trim(), statusRaw: document.getElementById("incStatusRaw").value.trim(),
  };
  if (id) {
    const i = state.incidents.findIndex(x => x.id === id);
    if (i >= 0) state.incidents[i] = { ...state.incidents[i], ...p };
    logAudit("Редагування", p.id, v.slice(0, 70));
  } else {
    state.incidents.push(p);
    logAudit("Додавання", p.id, v.slice(0, 70));
  }
  bootstrap.Modal.getInstance(document.getElementById("incidentModal")).hide();
  await persistCurrentDataset({ changed: [p] });
  showToast("Збережено");
}

async function deleteIncidentFromModal() {
  const id = document.getElementById("incId").value.trim();
  if (!id || !(await confirmDialog("Видалення", "Видалити цей запис?"))) return;
  state.incidents = state.incidents.filter(x => x.id !== id);
  logAudit("Видалення", id, "Видалено");
  bootstrap.Modal.getInstance(document.getElementById("incidentModal")).hide();
  await persistCurrentDataset({ deletedIds: [id] });
  showToast("Видалено", "warning");
}
