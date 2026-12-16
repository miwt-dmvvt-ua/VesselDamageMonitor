function destroyAllCharts() { Object.values(state.charts).forEach(c => { try { c.destroy(); } catch {} }); state.charts = {}; }

function renderAllCharts(items) {
  destroyAllCharts(); if (!window.Chart) return;
  if (window.ChartDataLabels) Chart.register(ChartDataLabels);
  const opts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: "bottom", labels: { boxWidth: 11, font: { size: 11 } } }, datalabels: { color: "#0f172a", font: { weight: "bold", size: 10 }, formatter: v => v > 0 ? v : "" } }
  };

  // 1. Динаміка (Роки або Помісячно)
  const years = [...new Set(items.map(x => x.year))].sort(), tM = state.chartTypes.timeline || "bar";
  if (document.getElementById("chartTimeline")) {
    if (tM === "monthly") {
      const mMap = new Map();
      items.filter(x => x.hasExactDate).forEach(x => { const ym = x.isoDate.slice(0, 7); mMap.set(ym, (mMap.get(ym)||0)+1); });
      const keys = [...mMap.keys()].sort().slice(-18);
      state.charts.timeline = new Chart(document.getElementById("chartTimeline"), {
        type: "line",
        data: { labels: keys.map(k => `${k.slice(5,7)}.${k.slice(2,4)}`), datasets: [{ label: "Інцидентів за місяць", data: keys.map(k => mMap.get(k)), borderColor: "#0ea5e9", backgroundColor: "rgba(14,165,233,0.15)", fill: true, tension: 0.32 }] },
        options: { ...opts, scales: { y: { beginAtZero: true } } }
      });
    } else {
      state.charts.timeline = new Chart(document.getElementById("chartTimeline"), {
        type: tM === "line" ? "line" : "bar",
        data: { labels: years.map(y => y + " р."), datasets: [
          { label: "ТФ (вантажний)", data: years.map(y => items.filter(x => x.year===y && x.category==="ТФ").length), backgroundColor: "#0ea5e9", borderColor: "#0ea5e9" },
          { label: "ДФ / Інші / ГТС", data: years.map(y => items.filter(x => x.year===y && x.category!=="ТФ").length), backgroundColor: "#0f2744", borderColor: "#0f2744" },
        ]},
        options: { ...opts, scales: { x: { stacked: tM === "stacked" }, y: { stacked: tM === "stacked", beginAtZero: true } }, onClick: (_, els) => { if (els.length) applyQuickNavFilter({ year: String(years[els[0].index]) }); } }
      });
    }
  }

  // 2. Порти та акваторії
  const pMap = new Map(); items.forEach(x => pMap.set(x.port, (pMap.get(x.port)||0)+1));
  const pSort = [...pMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 10), pM = state.chartTypes.ports || "bar";
  if (document.getElementById("chartPorts")) {
    state.charts.ports = new Chart(document.getElementById("chartPorts"), {
      type: pM === "doughnut" ? "doughnut" : "bar",
      data: { labels: pSort.map(x=>x[0]), datasets: [{ label: "Інцидентів", data: pSort.map(x=>x[1]), backgroundColor: CHART_PALETTE, borderRadius: pM==="doughnut"?0:6 }] },
      options: { ...opts, indexAxis: pM === "hbar" ? "y" : "x", onClick: (_, els) => { if (els.length) applyQuickNavFilter({ port: pSort[els[0].index][0] }); } }
    });
  }

  // 3. Засоби ураження
  const wMap = new Map(); items.forEach(x => wMap.set(x.weapon, (wMap.get(x.weapon)||0)+1));
  const wSort = [...wMap.entries()].sort((a,b)=>b[1]-a[1]), wM = state.chartTypes.weapons || "doughnut";
  if (document.getElementById("chartWeapons")) {
    state.charts.weapons = new Chart(document.getElementById("chartWeapons"), {
      type: wM, data: { labels: wSort.map(x=>x[0]), datasets: [{ label: "Випадків", data: wSort.map(x=>x[1]), backgroundColor: CHART_PALETTE }] },
      options: { ...opts, onClick: (_, els) => { if (els.length) applyQuickNavFilter({ weapon: wSort[els[0].index][0] }); } }
    });
  }

  // 4. Категорії / Прапори / Режим навігації (UKMTO)
  const cM = state.chartTypes.categories || "bar";
  if (document.getElementById("chartCategories")) {
    const m = new Map();
    if (cM === "flags") items.forEach(x => m.set(x.flag, (m.get(x.flag)||0)+1));
    else if (cM === "nav") items.forEach(x => m.set(x.navMode, (m.get(x.navMode)||0)+1));
    else items.forEach(x => m.set(x.category, (m.get(x.category)||0)+1));
    const ent = [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 8);
    state.charts.categories = new Chart(document.getElementById("chartCategories"), {
      type: cM === "doughnut" ? "doughnut" : "bar",
      data: { labels: ent.map(x=>x[0]), datasets: [{ label: "Кількість", data: ent.map(x=>x[1]), backgroundColor: CHART_PALETTE, borderRadius: 6 }] }, options: opts
    });
  }

  // 5. Профіль вантажів (UNCTAD)
  if (document.getElementById("chartCargo")) {
    const cg = new Map(); items.forEach(x => cg.set(x.cargoGroup, (cg.get(x.cargoGroup)||0)+1));
    const cEnt = [...cg.entries()].sort((a,b)=>b[1]-a[1]);
    state.charts.cargo = new Chart(document.getElementById("chartCargo"), {
      type: "bar",
      data: { labels: cEnt.map(x=>x[0]), datasets: [{ label: "Інцидентів", data: cEnt.map(x=>x[1]), backgroundColor: ["#10b981","#f59e0b","#6366f1","#0ea5e9","#ef4444","#94a3b8","#cbd5e1"], borderRadius: 6 }] },
      options: { ...opts, indexAxis: "y" }
    });
  }

  // 6. Класифікація тяжкості за IMO
  if (document.getElementById("chartSeverity")) {
    const order = ["Very Serious (Критичний)", "Serious (Серйозний)", "Less Serious (Незначний)"];
    const counts = order.map(k => items.filter(x => x.imoSeverity === k).length);
    state.charts.severity = new Chart(document.getElementById("chartSeverity"), {
      type: "doughnut",
      data: { labels: order, datasets: [{ data: counts, backgroundColor: ["#dc2626", "#f59e0b", "#0ea5e9"] }] },
      options: opts
    });
  }
}
