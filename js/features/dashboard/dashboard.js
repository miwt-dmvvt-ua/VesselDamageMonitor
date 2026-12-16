function renderDashboard() {
  const df = state.dashFilters;
  const items = state.incidents.filter(x => (df.year==="all"||String(x.year)===String(df.year)) && (df.region==="all"||x.region===df.region) && (!df.onlyCasualties||x.casualties.killed+x.casualties.injured+x.casualties.missing>0) && (!df.onlyRepeat||x.isRepeatVessel));
  const uniq = buildUniqueVessels(items);
  const tfList = items.filter(x => x.category === "ТФ");
  const tfResilient = tfList.filter(x => x.status === "Вийшло з порту / В експлуатації").length;
  const sunk = items.filter(x => x.status === "Затонуло / На ґрунті").length;
  const verySerious = items.filter(x => x.imoSeverity === "Very Serious (Критичний)").length;
  const k = items.reduce((s,x)=>s+x.casualties.killed,0), inj = items.reduce((s,x)=>s+x.casualties.injured,0), mis = items.reduce((s,x)=>s+x.casualties.missing,0);
  const danube = items.filter(x => x.region === "Дунай").length;

  animateNumber(document.getElementById("kpiTotal"), items.length);
  animateNumber(document.getElementById("kpiTf"), tfList.length);
  animateNumber(document.getElementById("kpiSunken"), sunk);
  animateNumber(document.getElementById("kpiCasualties"), k + inj + mis);
  animateNumber(document.getElementById("kpiDanube"), danube);

  document.getElementById("kpiTotalSub").textContent = `Унікальних суден: ${uniq.length} (повторних: ${uniq.filter(v=>v.hitCount>=2).length})`;
  document.getElementById("kpiTfSub").textContent = tfList.length ? `Вийшло в рейс: ${Math.round(tfResilient/tfList.length*100)}% (${tfResilient} з ${tfList.length})` : "0%";
  const sunkSub = document.getElementById("kpiSunkenSub");
  if (sunkSub) sunkSub.textContent = `IMO Very Serious: ${verySerious} інц.`;
  document.getElementById("kpiCasualtiesSub").textContent = `Загиблих: ${k} · Поранених: ${inj} · Зниклих: ${mis}`;
  const danSub = document.getElementById("kpiDanubeSub");
  if (danSub) danSub.textContent = items.length ? `${Math.round(danube/items.length*100)}% від вибірки` : "Ізмаїл · Рені · Бистре";

  const pr = document.getElementById("statusPillsRow");
  if (pr) {
    pr.innerHTML = VESSEL_STATUSES.map(st => `<button type="button" class="btn btn-sm status-pill-btn" data-dash-status="${esc(st)}">${esc(st)}: <b class="ms-1">${items.filter(x=>x.status===st).length}</b></button>`).join("");
    pr.querySelectorAll("[data-dash-status]").forEach(b => b.addEventListener("click", () => applyQuickNavFilter({ status: b.dataset.dashStatus })));
  }

  const pct = (n) => items.length ? `${n} (${Math.round(n / items.length * 100)}%)` : "0";
  document.getElementById("tileFires").textContent = pct(items.filter(x=>x.consequences.fire).length);
  document.getElementById("tileFloods").textContent = pct(items.filter(x=>x.consequences.flooding).length);
  document.getElementById("tilePollutions").textContent = pct(items.filter(x=>x.consequences.pollution).length);
  document.getElementById("tileKakhovka").textContent = items.filter(x=>x.weapon==="Підрив Каховської ГЕС").length;

  const setR = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setR("riskCorridor", items.filter(x => x.navMode === "У русі (коридор / канал)").length);
  setR("riskRoads", items.filter(x => x.navMode === "На рейді / Якірній стоянці").length);
  setR("riskLayup", items.filter(x => x.navMode === "У відстої / Під арештом").length);
  setR("riskNoCrew", items.filter(x => x.casualties.noCrew).length);

  const repBody = document.getElementById("repeatVesselsTableBody");
  if (repBody) {
    const top = uniq.filter(v => v.hitCount >= 2).slice(0, 8);
    repBody.innerHTML = top.length ? top.map(v => `<tr><td><a href="#" class="fw-semibold text-decoration-none" data-action="open-vessel" data-key="${esc(v.key)}">${esc(v.name)}</a><div class="small text-muted">${esc(v.imo?"IMO "+v.imo:v.flag)}</div></td><td>${esc(v.lastPort)}</td><td class="text-center"><span class="badge bg-danger rounded-pill">${v.hitCount}</span></td><td>${statusBadgeHtml(v.lastStatus)}</td></tr>`).join("") : `<tr><td colspan="4" class="text-center text-muted py-3">Немає повторних уражень</td></tr>`;
  }

  const sw = (id, key, modes) => { const el = document.getElementById(id); if (el) el.innerHTML = renderChartSwitcher(key, modes); };
  sw("swTimeline", "timeline", [{type:"bar",label:"Роки"},{type:"monthly",label:"Помісячно"},{type:"stacked",label:"Стек"},{type:"line",label:"Лінія"}]);
  sw("swPorts", "ports", [{type:"hbar",label:"Гориз."},{type:"bar",label:"Стовпці"},{type:"doughnut",label:"Коло"}]);
  sw("swWeapons", "weapons", [{type:"bar",label:"Стовпці"},{type:"hbar",label:"Гориз."},{type:"doughnut",label:"Кільце"}]);
  sw("swCategories", "categories", [{type:"bar",label:"Флот"},{type:"nav",label:"У русі/Порт"},{type:"flags",label:"Прапори"}]);
  sw("swCargo", "cargo", [{type:"hbar",label:"Гориз."},{type:"bar",label:"Стовпці"},{type:"doughnut",label:"Кільце"}]);
  sw("swSeverity", "severity", [{type:"hbar",label:"Гориз."},{type:"bar",label:"Стовпці"},{type:"doughnut",label:"Кільце"}]);
  bindChartSwitchers();
  renderAllCharts(items);
}
