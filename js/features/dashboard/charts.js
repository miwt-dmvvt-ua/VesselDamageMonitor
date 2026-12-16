function destroyAllCharts() { Object.values(state.charts).forEach(c => { try { c.destroy(); } catch {} }); state.charts = {}; }
function renderAllCharts(items) {
  destroyAllCharts(); if (!window.Chart) return;
  if (window.ChartDataLabels) Chart.register(ChartDataLabels);
  const opts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 11, font: { size: 11 } } }, datalabels: { color: "#0f172a", font: { weight: "bold", size: 10 }, formatter: v => v > 0 ? v : "" } } };
  const years = [...new Set(items.map(x => x.year))].sort(), tM = state.chartTypes.timeline || "bar";
  if (document.getElementById("chartTimeline")) {
    state.charts.timeline = new Chart(document.getElementById("chartTimeline"), {
      type: tM === "line" ? "line" : "bar",
      data: { labels: years.map(y => y + " р."), datasets: [
        { label: "ТФ (вантажний)", data: years.map(y => items.filter(x => x.year===y && x.category==="ТФ").length), backgroundColor: "#0ea5e9", borderColor: "#0ea5e9" },
        { label: "ДФ / Інші / ГТС", data: years.map(y => items.filter(x => x.year===y && x.category!=="ТФ").length), backgroundColor: "#0f2744", borderColor: "#0f2744" },
      ]},
      options: { ...opts, scales: { x: { stacked: tM === "stacked" }, y: { stacked: tM === "stacked", beginAtZero: true } }, onClick: (_, els) => { if (els.length) applyQuickNavFilter({ year: String(years[els[0].index]) }); } }
    });
  }
  const pMap = new Map(); items.forEach(x => pMap.set(x.port, (pMap.get(x.port)||0)+1));
  const pSort = [...pMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 10), pM = state.chartTypes.ports || "bar";
  if (document.getElementById("chartPorts")) {
    state.charts.ports = new Chart(document.getElementById("chartPorts"), {
      type: pM === "doughnut" ? "doughnut" : "bar",
      data: { labels: pSort.map(x=>x[0]), datasets: [{ label: "Інцидентів", data: pSort.map(x=>x[1]), backgroundColor: CHART_PALETTE, borderRadius: pM==="doughnut"?0:6 }] },
      options: { ...opts, indexAxis: pM === "hbar" ? "y" : "x", onClick: (_, els) => { if (els.length) applyQuickNavFilter({ port: pSort[els[0].index][0] }); } }
    });
  }
  const wMap = new Map(); items.forEach(x => wMap.set(x.weapon, (wMap.get(x.weapon)||0)+1));
  const wSort = [...wMap.entries()].sort((a,b)=>b[1]-a[1]), wM = state.chartTypes.weapons || "doughnut";
  if (document.getElementById("chartWeapons")) {
    state.charts.weapons = new Chart(document.getElementById("chartWeapons"), {
      type: wM, data: { labels: wSort.map(x=>x[0]), datasets: [{ label: "Випадків", data: wSort.map(x=>x[1]), backgroundColor: CHART_PALETTE }] },
      options: { ...opts, onClick: (_, els) => { if (els.length) applyQuickNavFilter({ weapon: wSort[els[0].index][0] }); } }
    });
  }
  const cM = state.chartTypes.categories || "bar";
  if (document.getElementById("chartCategories")) {
    const m = new Map();
    if (cM === "flags") items.forEach(x => m.set(x.flag, (m.get(x.flag)||0)+1));
    else items.forEach(x => m.set(x.category, (m.get(x.category)||0)+1));
    const ent = [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 8);
    state.charts.categories = new Chart(document.getElementById("chartCategories"), {
      type: cM === "doughnut" ? "doughnut" : "bar",
      data: { labels: ent.map(x=>x[0]), datasets: [{ label: "Кількість", data: ent.map(x=>x[1]), backgroundColor: CHART_PALETTE, borderRadius: 6 }] }, options: opts
    });
  }
}
