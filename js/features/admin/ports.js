function openPortsModal() {
  const tb = document.getElementById("portsModalBody"); if (!tb) return;
  const map = new Map();
  state.incidents.forEach(inc => {
    if (!map.has(inc.port)) map.set(inc.port, { port:inc.port, region:inc.region, total:0, tf:0, sunk:0, k:0, i:0 });
    const p = map.get(inc.port); p.total++; if(inc.category==="ТФ") p.tf++; if(inc.status==="Затонуло / На ґрунті") p.sunk++; p.k+=inc.casualties.killed; p.i+=inc.casualties.injured;
  });
  tb.innerHTML = [...map.values()].sort((a,b)=>b.total-a.total).map(p => `<tr><td><a href="#" class="fw-semibold text-decoration-none" data-pj="${esc(p.port)}">${esc(p.port)}</a></td><td class="small text-muted">${esc(p.region)}</td><td class="text-center fw-bold">${p.total}</td><td class="text-center">${p.tf}</td><td class="text-center text-danger fw-semibold">${p.sunk}</td><td class="text-center small">${p.k}/${p.i}</td></tr>`).join("");
  tb.querySelectorAll("[data-pj]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); bootstrap.Modal.getInstance(document.getElementById("portsModal")).hide(); applyQuickNavFilter({ port: a.dataset.pj }); }));
  bootstrap.Modal.getOrCreateInstance(document.getElementById("portsModal")).show();
}
