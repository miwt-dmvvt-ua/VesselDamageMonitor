function renderVesselsTab() {
  const tbody = document.getElementById("vesTableBody"); if (!tbody) return;
  const vf = state.vesselFilters, q = (vf.search||"").trim().toLowerCase();
  const list = state.uniqueVessels.filter(v => (!vf.onlyMulti||v.hitCount>=2) && (!vf.onlySunken||v.lastStatus==="Затонуло / На ґрунті") && (vf.region==="all"||v.region===vf.region) && (!q||`${v.name} ${v.imo} ${v.flag} ${v.lastPort}`.toLowerCase().includes(q)));
  document.getElementById("vesStatsLabel").textContent = `Унікальних суден: ${list.length} (багаторазово уражених: ${state.uniqueVessels.filter(v=>v.hitCount>=2).length})`;
  tbody.innerHTML = list.slice(0,250).map(v => `<tr>
    <td><a href="#" class="fw-semibold text-decoration-none" data-action="open-vessel" data-key="${esc(v.key)}">${esc(v.name)}</a><div class="small text-muted">${v.imo?"IMO "+esc(v.imo):v.mmsi?"MMSI "+esc(v.mmsi):"—"}</div></td>
    <td>${flagBadgeHtml(v.flag)}</td>
    <td>${categoryBadgeHtml(v.category)}</td>
    <td>${esc(v.lastPort)}<div class="small text-muted">${esc(v.region)}</div></td>
    <td class="text-center"><span class="badge ${v.hitCount>=2?"bg-danger":"bg-secondary"} rounded-pill">${v.hitCount}</span></td>
    <td class="small">Заг: <b>${v.killedTotal}</b> · Пор: <b>${v.injuredTotal}</b></td>
    <td>${statusBadgeHtml(v.lastStatus)}</td>
    <td class="no-print"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-action="open-vessel" data-key="${esc(v.key)}">Таймлайн</button></td>
  </tr>`).join("") || `<tr><td colspan="8" class="text-center text-muted py-4">Не знайдено</td></tr>`;
}

function openVesselDossier(key) {
  const v = state.uniqueVessels.find(x => x.key === key); if (!v) return;
  document.getElementById("dossierTitle").innerHTML = `${flagSvgHtml(v.flag)} <span class="ms-1">${esc(v.name)}</span> <span class="text-muted small">(${v.imo?"IMO "+esc(v.imo):esc(v.flag)})</span>`;
  document.getElementById("dossierSummary").innerHTML = `Прапор: ${flagBadgeHtml(v.flag)} · Уражень: <b>${v.hitCount}</b> · ${categoryBadgeHtml(v.category)} · ${statusBadgeHtml(v.lastStatus)}`;
  document.getElementById("dossierTimeline").innerHTML = [...v.incidents].sort((a,b)=>(a.isoDate||"").localeCompare(b.isoDate||"")).map(inc => `<div class="timeline-item"><div class="d-flex justify-content-between"><strong>${inc.hasExactDate?fmtDate(inc.isoDate):inc.year+" р."} — ${esc(inc.port)} (№ ${inc.seq})</strong><button type="button" class="btn btn-sm btn-link p-0" data-action="edit-inc" data-id="${esc(inc.id)}">Редагувати</button></div><div class="small text-muted">${esc(inc.weapon)} · Заг:${inc.casualties.killed} / Пор:${inc.casualties.injured}</div><div class="small">${esc(inc.damageRaw)}</div></div>`).join("");
  bootstrap.Modal.getOrCreateInstance(document.getElementById("vesselDossierModal")).show();
}
