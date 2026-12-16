function destroyAllCharts() {
  Object.values(state.charts).forEach((c) => { try { c.destroy(); } catch {} });
  state.charts = {};
}

function makeChartOpts(kind, extra = {}) {
  const isHoriz = kind === "hbar";
  const isDoughnut = kind === "doughnut";
  const isStacked = kind === "stacked";

  const dl = isDoughnut
    ? {
        color: (ctx) => {
          const bg = Array.isArray(ctx.dataset.backgroundColor)
            ? ctx.dataset.backgroundColor[ctx.dataIndex]
            : ctx.dataset.backgroundColor;
          return contrastTextColor(bg);
        },
        font: { weight: "700", size: 12 },
        formatter: (v, ctx) => {
          const sum = (ctx.dataset.data || []).reduce((a, b) => a + b, 0) || 1;
          return v / sum >= 0.04 ? v : "";
        },
      }
    : isStacked
      ? {
          anchor: "center",
          align: "center",
          color: (ctx) => contrastTextColor(ctx.dataset.backgroundColor),
          font: { weight: "700", size: 11 },
          formatter: (v) => (v > 0 ? v : ""),
        }
      : {
          anchor: "end",
          align: isHoriz ? "right" : "top",
          offset: 3,
          clamp: false,
          color: "#0f172a",
          font: { weight: "700", size: 11.5 },
          formatter: (v) => (v > 0 ? v : ""),
        };

  const base = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: isDoughnut ? 6 : 22,
        right: isHoriz ? 44 : 12,
        bottom: 4,
        left: 4,
      },
    },
    plugins: {
      legend: {
        display: extra.showLegend !== undefined ? extra.showLegend : (isDoughnut || isStacked || kind === "grouped"),
        position: "bottom",
        labels: { boxWidth: 11, font: { size: 11 } },
      },
      datalabels: dl,
    },
  };

  if (!isDoughnut) {
    base.indexAxis = isHoriz ? "y" : "x";
    base.scales = isHoriz
      ? {
          x: { beginAtZero: true, grace: "14%", grid: { color: "rgba(148,163,184,0.2)" } },
          y: { grid: { display: false }, ticks: { font: { size: 11 } } },
        }
      : {
          x: { stacked: isStacked, grid: { display: false }, ticks: { font: { size: 11 } } },
          y: { stacked: isStacked, beginAtZero: true, grace: "14%", grid: { color: "rgba(148,163,184,0.2)" } },
        };
  }
  if (extra.onClick) base.onClick = extra.onClick;
  return base;
}

function renderAllCharts(items) {
  destroyAllCharts();
  if (!window.Chart) return;
  if (window.ChartDataLabels) Chart.register(ChartDataLabels);

  const total = items.length || 1;

  // 1. Динаміка (роки / помісячно)
  const years = [...new Set(items.map((x) => x.year))].sort();
  const tM = state.chartTypes.timeline || "bar";
  const el1 = document.getElementById("chartTimeline");
  if (el1) {
    if (tM === "monthly") {
      const mMap = new Map();
      items.filter((x) => x.hasExactDate).forEach((x) => {
        const ym = x.isoDate.slice(0, 7);
        mMap.set(ym, (mMap.get(ym) || 0) + 1);
      });
      const keys = [...mMap.keys()].sort().slice(-18);
      state.charts.timeline = new Chart(el1, {
        type: "line",
        data: {
          labels: keys.map((k) => `${k.slice(5, 7)}.${k.slice(2, 4)}`),
          datasets: [{ label: "Інцидентів за місяць", data: keys.map((k) => mMap.get(k)), borderColor: "#0ea5e9", backgroundColor: "rgba(14,165,233,0.16)", fill: true, tension: 0.32, pointRadius: 4 }],
        },
        options: makeChartOpts("bar", { showLegend: false }),
      });
    } else {
      const kind = tM === "stacked" ? "stacked" : "grouped";
      state.charts.timeline = new Chart(el1, {
        type: tM === "line" ? "line" : "bar",
        data: {
          labels: years.map((y) => y + " р."),
          datasets: [
            { label: "ТФ (вантажний)", data: years.map((y) => items.filter((x) => x.year === y && x.category === "ТФ").length), backgroundColor: "#0ea5e9", borderColor: "#0ea5e9", borderRadius: 4 },
            { label: "ДФ / Інші / ГТС", data: years.map((y) => items.filter((x) => x.year === y && x.category !== "ТФ").length), backgroundColor: "#1e3a5f", borderColor: "#1e3a5f", borderRadius: 4 },
          ],
        },
        options: makeChartOpts(kind, {
          showLegend: true,
          onClick: (_, els) => { if (els.length) applyQuickNavFilter({ year: String(years[els[0].index]) }); },
        }),
      });
    }
  }

  // 2. Топ-10 портів та акваторій (горизонтальні за замовчуванням)
  const pMap = new Map();
  items.forEach((x) => pMap.set(x.port, (pMap.get(x.port) || 0) + 1));
  const pSort = [...pMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const pM = state.chartTypes.ports || "hbar";
  const el2 = document.getElementById("chartPorts");
  if (el2) {
    state.charts.ports = new Chart(el2, {
      type: pM === "doughnut" ? "doughnut" : "bar",
      data: {
        labels: pSort.map((x) => x[0]),
        datasets: [{ label: "Інцидентів", data: pSort.map((x) => x[1]), backgroundColor: CHART_PALETTE, borderRadius: pM === "doughnut" ? 0 : 5 }],
      },
      options: makeChartOpts(pM, {
        showLegend: pM === "doughnut",
        onClick: (_, els) => { if (els.length) applyQuickNavFilter({ port: pSort[els[0].index][0] }); },
      }),
    });
  }

  // 3. Засоби ураження та причини (стовпці за замовчуванням)
  const wMap = new Map();
  items.forEach((x) => wMap.set(x.weapon, (wMap.get(x.weapon) || 0) + 1));
  const wSort = [...wMap.entries()].sort((a, b) => b[1] - a[1]);
  const wM = state.chartTypes.weapons || "bar";
  const el3 = document.getElementById("chartWeapons");
  if (el3) {
    state.charts.weapons = new Chart(el3, {
      type: wM === "doughnut" ? "doughnut" : "bar",
      data: {
        labels: wSort.map((x) => x[0]),
        datasets: [{ label: "Інцидентів", data: wSort.map((x) => x[1]), backgroundColor: CHART_PALETTE, borderRadius: wM === "doughnut" ? 0 : 5 }],
      },
      options: makeChartOpts(wM, {
        showLegend: wM === "doughnut",
        onClick: (_, els) => { if (els.length) applyQuickNavFilter({ weapon: wSort[els[0].index][0] }); },
      }),
    });
  }

  // 4. Флот / Режим навігації (UKMTO) / Прапори
  const cM = state.chartTypes.categories || "bar";
  const el4 = document.getElementById("chartCategories");
  if (el4) {
    const m = new Map();
    if (cM === "flags") items.forEach((x) => m.set(x.flag, (m.get(x.flag) || 0) + 1));
    else if (cM === "nav") items.forEach((x) => m.set(x.navMode, (m.get(x.navMode) || 0) + 1));
    else items.forEach((x) => m.set(x.category, (m.get(x.category) || 0) + 1));
    const ent = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    state.charts.categories = new Chart(el4, {
      type: "bar",
      data: {
        labels: ent.map((x) => x[0]),
        datasets: [{ label: "Кількість", data: ent.map((x) => x[1]), backgroundColor: CHART_PALETTE, borderRadius: 5 }],
      },
      options: makeChartOpts(cM === "nav" ? "hbar" : "bar", { showLegend: false }),
    });
  }

  // 5. Профіль вантажів під ударом (UNCTAD)
  const cgM = state.chartTypes.cargo || "hbar";
  const el5 = document.getElementById("chartCargo");
  if (el5) {
    const cg = new Map();
    items.forEach((x) => cg.set(x.cargoGroup, (cg.get(x.cargoGroup) || 0) + 1));
    const cEnt = [...cg.entries()].sort((a, b) => b[1] - a[1]);
    state.charts.cargo = new Chart(el5, {
      type: cgM === "doughnut" ? "doughnut" : "bar",
      data: {
        labels: cEnt.map((x) => x[0]),
        datasets: [{ label: "Інцидентів", data: cEnt.map((x) => x[1]), backgroundColor: ["#10b981", "#64748b", "#0ea5e9", "#f59e0b", "#6366f1", "#ef4444", "#14b8a6"], borderRadius: cgM === "doughnut" ? 0 : 5 }],
      },
      options: makeChartOpts(cgM, { showLegend: cgM === "doughnut" }),
    });
  }

  // 6. Класифікація тяжкості за стандартом IMO
  const svM = state.chartTypes.severity || "hbar";
  const el6 = document.getElementById("chartSeverity");
  if (el6) {
    const order = ["Very Serious (Критичний)", "Serious (Серйозний)", "Less Serious (Незначний)"];
    const counts = order.map((k) => items.filter((x) => x.imoSeverity === k).length);
    const o6 = makeChartOpts(svM, { showLegend: svM === "doughnut" });
    if (svM !== "doughnut") {
      o6.plugins.datalabels.formatter = (v) => `${v} (${Math.round((v / total) * 100)}%)`;
      if (svM === "hbar") o6.layout.padding.right = 76;
    }
    state.charts.severity = new Chart(el6, {
      type: svM === "doughnut" ? "doughnut" : "bar",
      data: {
        labels: order,
        datasets: [{ label: "Інцидентів", data: counts, backgroundColor: ["#dc2626", "#f59e0b", "#0ea5e9"], borderRadius: svM === "doughnut" ? 0 : 5 }],
      },
      options: o6,
    });
  }
}
