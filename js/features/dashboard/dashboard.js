function renderDashboard() {
  const df = state.dashFilters;
  const items = state.incidents.filter(x => (df.year==="all"||String(x.year)===String(df.year)) && (df.region==="all"||x.region===df.region) && (!df.onlyCasualties||x.casualties.killed+x.casualties.injured+x.casualties.missing>0) && (!df.onlyRepeat||x.isRepeatVessel));
  const uniq = buildUniqueVessels(items), tf = items.filter(x=>x.category==="ТФ").length, sunk = items.filter(x=>x.status==="Затонуло / На ґрунті").length;
  const k = items.reduce((s,x)=>s+x.casualties.killed,0), inj = items.reduce((s,x)=>s+x.casualties.injured,0), mis = items.reduce((s,x)=>s+x.casualties.missing,0);
  animateNumber(document.getElementById("kpiTotal"), items.length); animateNumber(document.getElementById("kpiTf"), tf);
  animateNumber(document.getElementById("kpiSunken"), sunk); animateNumber(document.getElementById("kpiCasualties"), k+inj+mis);
  animateNumber(document.getElementById("kpiDanube"), items.filter(x=>x.region==="Дунай").length);
  document.getElementById("kpiTotalSub").textContent = `Унікальних суден: ${uniq.length} (повторних: ${uniq.filter(v=>v.hitCount>=2).length})`;
  document.getElementById("kpiTfSub").textContent = items.length ? `${Math.round(tf/items.length*100)}% вибірки` : "0%";
  document.getElementById("kpiCasualtiesSub").textContent = `Загиблих: ${k} · Поранених: ${inj} · Зниклих: ${mis}`;

  const pr = document.getElementById("statusPillsRow");
  if (pr) {
    pr.innerHTML = VESSEL_STATUSES.map(st => `<button type="button" class="btn btn-sm status-pill-btn" data-dash-status="${esc(st)}">${esc(st)}: <b class="ms-1">${items.filter(x=>x.status===st).length}</b></button>`).join("");
    pr.querySelectorAll("[data-dash-status]").forEach(b => b.addEventListener("click", () => applyQuickNavFilter({ status: b.dataset.dashStatus })));
  }
  document.getElementById("tileFires").textContent = items.filter(x=>x.consequences.fire).length;
  document.getElementById("tileFloods").textContent = items.filter(x=>x.consequences.flooding).length;
  document.getElementById("tilePollutions").textContent = items.filter(x=>x.consequences.pollution).length;
  document.getElementById("tileKakhovka").textContent = items.filter(x=>x.weapon==="Підрив Каховської ГЕС").length;

  const repBody = document.getElementById("repeatVesselsTableBody");
  if (repBody) {
    const top = uniq.filter(v => v.hitCount >= 2).slice(0, 8);
    repBody.innerHTML = top.length ? top.map(v => `<tr><td><a href="#" class="fw-semibold text-decoration-none" data-action="open-vessel" data-key="${esc(v.key)}">${esc(v.name)}</a><div class="small text-muted">${esc(v.imo?"IMO "+v.imo:v.flag)}</div></td><td>${esc(v.lastPort)}</td><td class="text-center"><span class="badge bg-danger rounded-pill">${v.hitCount}</span></td><td>${statusBadgeHtml(v.lastStatus)}</td></tr>`).join("") : `<tr><td colspan="4" class="text-center text-muted py-3">Немає повторних уражень</td></tr>`;
  }
  const sw = (id, key, modes) => { const el = document.getElementById(id); if (el) el.innerHTML = renderChartSwitcher(key, modes); };
  sw("swTimeline", "timeline", [{type:"bar",label:"Стовпці"},{type:"stacked",label:"Стек"},{type:"line",label:"Лінія"}]);
  sw("swPorts", "ports", [{type:"bar",label:"Стовпці"},{type:"hbar",label:"Гориз."},{type:"doughnut",label:"Коло"}]);
  sw("swWeapons", "weapons", [{type:"doughnut",label:"Кільце"},{type:"bar",label:"Стовпці"},{type:"polarArea",label:"Полярна"}]);
  sw("swCategories", "categories", [{type:"bar",label:"Категорії"},{type:"doughnut",label:"Кільце"},{type:"flags",label:"Прапори"}]);
  bindChartSwitchers(); renderAllCharts(items);
}
