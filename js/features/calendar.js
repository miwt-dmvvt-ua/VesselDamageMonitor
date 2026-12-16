function renderCalendarTab() {
  const host = document.getElementById("calHost"); if (!host) return;
  const events = state.incidents.filter(x => x.hasExactDate).map(inc => ({
    id: inc.id, title: `${inc.vesselName} (${inc.port})`, start: inc.isoDate,
    backgroundColor: inc.status==="Затонуло / На ґрунті"||inc.casualties.killed>0 ? "#dc2626" : inc.weapon==="Ракета" ? "#d97706" : "#0284c7",
    borderColor: "transparent",
  }));
  if (window.FullCalendar) {
    if (!state.calendar) {
      state.calendar = new FullCalendar.Calendar(host, { initialView:"dayGridMonth", locale:"uk", firstDay:1, height:560, headerToolbar:{left:"prev,next today",center:"title",right:"dayGridMonth,listMonth"}, events, dateClick:(i)=>{state.calSelectedDay=i.dateStr; renderCalSide(i.dateStr);}, eventClick:(i)=>openIncidentModal(i.event.id) });
      state.calendar.render();
    } else { state.calendar.removeAllEvents(); state.calendar.addEventSource(events); }
  } else host.innerHTML = `<div class="alert alert-info small">Календар доступний онлайн; скористайтесь списком праворуч.</div>`;
  renderCalSide(state.calSelectedDay);
}
function renderCalSide(day) {
  const box = document.getElementById("calSideList"), t = document.getElementById("calSideTitle"); if (!box || !t) return;
  let items = state.incidents.filter(x => x.hasExactDate);
  if (day) { t.textContent = `Події за ${fmtDate(day)}`; items = items.filter(x => x.isoDate === day); }
  else { t.textContent = "Останні 20 подій"; items = [...items].sort((a,b)=>b.isoDate.localeCompare(a.isoDate)).slice(0,20); }
  box.innerHTML = items.map(inc => `<div class="cal-side-item" data-action="edit-inc" data-id="${esc(inc.id)}"><div class="d-flex justify-content-between small fw-semibold"><span>${esc(inc.vesselName)}</span><span>${fmtDate(inc.isoDate)}</span></div><div class="small text-muted">${esc(inc.port)} · ${esc(inc.weapon)}</div></div>`).join("") || `<div class="small text-muted">Немає подій</div>`;
}
function refreshCalendarSize() { if (state.calendar) setTimeout(() => state.calendar.updateSize(), 80); }
